from concurrent.futures import ThreadPoolExecutor
from contextlib import contextmanager
from datetime import date, timedelta
from threading import Event

from fastapi.testclient import TestClient
import pytest

from backend.app import api, memory
from backend.app.agents import sender, writer
from backend.app.config import settings
from backend.app.tools import search
from backend.app.tools.apollo import lead_score
from tests.test_gmail import GOOD


@pytest.fixture
def real_sender(monkeypatch):
    monkeypatch.setattr(settings, "gmail_send_enabled", True)
    calls = []

    def send(to, subject, body, *, attachments):
        calls.append((to, attachments))
        return "<message>"

    monkeypatch.setattr(sender.gmail_mod, "send_mail", send)
    return calls


def test_approval_checks_normalized_company(monkeypatch):
    with memory.connect() as conn:
        memory.save_mail(conn, "iion", GOOD["name"], GOOD["to"], "", "", "sent")
    monkeypatch.setattr(api, "run_campaign", lambda *args, **kwargs: pytest.fail("Campaign ran"))
    response = TestClient(api.app).post("/approve", json={"company": "iion and draft mails"})
    assert response.status_code == 409


def test_approval_fails_closed_on_guard_read_error(monkeypatch):
    class BrokenConnection:
        def execute(self, *_):
            raise RuntimeError("Database disconnected")

        def close(self):
            pass

    monkeypatch.setattr(memory, "connect", BrokenConnection)
    monkeypatch.setattr(api, "run_campaign", lambda *args, **kwargs: pytest.fail("Campaign ran"))
    response = TestClient(api.app).post("/approve", json={"company": "iion"})
    assert response.status_code == 502


def test_gap_uses_last_real_send_across_connections(monkeypatch, real_sender):
    monkeypatch.setattr(settings, "send_gap_seconds", 300)
    clock = [1000.0]
    sleeps = []

    def sleep(seconds):
        sleeps.append(seconds)
        clock[0] += seconds

    monkeypatch.setattr(sender.time, "time", lambda: clock[0])
    monkeypatch.setattr(sender.time, "sleep", sleep)
    assert sender.send_drafts({"company": "iion", "drafts": [GOOD]}, False)["sent"][0]["status"] == "sent"
    clock[0] += 30
    second = {**GOOD, "to": "sanjaya@example.com", "body": GOOD["body"].replace("iion and immersiion", "McDonald AI")}
    state = {"company": "McDonald AI", "drafts": [second]}
    assert sender.send_drafts(state, True)["sent"][0]["status"] == "draft (dry-run)"
    assert not sleeps
    assert sender.send_drafts(state, False)["sent"][0]["status"] == "sent"
    assert sleeps == [270]
    assert [to for to, _ in real_sender] == [GOOD["to"], second["to"]]


def test_concurrent_sender_calls_only_deliver_once(monkeypatch, real_sender):
    entered = Event()
    release = Event()
    second_started = Event()
    send = sender.gmail_mod.send_mail
    send_lock = memory.mail_send_lock

    def pause_send(*args, **kwargs):
        entered.set()
        assert release.wait(5)
        return send(*args, **kwargs)

    @contextmanager
    def observe_lock(conn):
        if entered.is_set():
            second_started.set()
        with send_lock(conn):
            yield

    monkeypatch.setattr(memory, "mail_send_lock", observe_lock)
    monkeypatch.setattr(sender.gmail_mod, "send_mail", pause_send)
    state = {"company": "iion", "drafts": [GOOD]}
    with ThreadPoolExecutor(max_workers=2) as pool:
        first = pool.submit(sender.send_drafts, state, False)
        try:
            assert entered.wait(5)
            second = pool.submit(sender.send_drafts, state, False)
            assert second_started.wait(5)
        finally:
            release.set()
        assert first.result()["sent"][0]["status"] == "sent"
        assert second.result()["sent"][0]["status"] == "already sent (duplicate blocked)"
    assert len(real_sender) == 1


@pytest.mark.parametrize("path", ["", "missing.pdf"])
def test_missing_resume_fails_before_gmail(monkeypatch, real_sender, path):
    monkeypatch.setenv("RESUME_PATH", path)
    draft = {**GOOD, "body": GOOD["body"] + "\nResume attached."}
    result = sender.send_drafts({"company": "iion", "drafts": [draft]}, False)
    assert result["sent"][0]["status"].startswith("failed: Set RESUME_PATH")
    assert not real_sender


def test_sender_checks_person_and_researched_role(real_sender):
    profile = {"name": "Northstar Robotics", "role": "Engineering Intern"}
    body = GOOD["body"].replace("iion and immersiion", profile["role"])
    approved = {**GOOD, "body": body}
    no_greeting = {**approved, "body": body.removeprefix("Hi Sanjaya,\n\n")}
    no_hook = {**approved, "body": body.replace(profile["role"], "your work")}
    state = {"company": profile["name"], "profile": profile, "drafts": [no_greeting, no_hook, approved]}
    results = sender.send_drafts(state, False)["sent"]
    assert "does not greet Sanjaya" in results[0]["status"]
    assert "hook is missing" in results[1]["status"]
    assert results[2]["status"] == "sent"
    assert len(real_sender) == 1


def test_approval_loads_researched_role_from_memory(real_sender):
    company = "Northstar Robotics"
    role = "Engineering Intern"
    body = GOOD["body"].replace("iion and immersiion", role)
    with memory.connect() as conn:
        memory.save_company(conn, company, role=role)
        [draft] = memory.save_drafts(conn, company, [{**GOOD, "body": body}])

    response = TestClient(api.app).post("/approve", json={"company": company, "draft_ids": [draft["id"]]})
    assert response.status_code == 200
    assert response.json()["sent"][0]["status"] == "sent"
    assert len(real_sender) == 1


def test_stale_seed_cannot_draft_from_search_snippets(monkeypatch):
    class StaleDate(date):
        @classmethod
        def today(cls):
            return search.SEED_RESEARCH_DATE + search.SEED_MAX_AGE + timedelta(days=1)

    monkeypatch.setattr(search, "date", StaleDate)
    monkeypatch.setattr(search, "_live_search", lambda _: [
        {"title": search.KNOWN_COMPANIES["iion"]["role"], "url": search.KNOWN_COMPANIES["iion"]["sources"][1]}
    ])
    profile = search.search_company("iion")
    assert profile["researched_on"] == "2026-11-19"
    assert profile["researched"] is False
    assert not profile["role"]
    with pytest.raises(ValueError, match="needs a current posting"):
        writer.draft_mail("iion", {"name": GOOD["name"], "email": GOOD["to"], "title": "Founder"}, profile)


def test_writer_uses_profile_and_skips_unsupported_claims(monkeypatch):
    monkeypatch.setattr(writer, "_gemini_draft", lambda _: None)
    profile = {"name": "iion", "role": "Engineering Intern"}
    person = {"name": GOOD["name"], "email": GOOD["to"], "title": "Founder"}
    body = writer.draft_mail("iion", person, profile)["body"]
    assert writer.USER_PROFILE["education"] in body
    assert writer.USER_PROFILE["projects"]["AuditMind"] in body
    assert "Aug 2026-present" in body
    assert "internship-to-full-time" not in body
    assert "Resume attached" not in body


def test_company_parser_preserves_casing_and_internal_words():
    assert search.normalize_company("McDonald AI and send please") == "McDonald AI"
    assert search.parse_company("Research Please and Send Labs and draft mails") == "Please and Send Labs"
    assert search.normalize_company("iion Labs") == "iion Labs"
    assert search.parse_company("Research Research Labs and draft mails") == "Research Labs"
    assert search.parse_company("Find leads at ALCHEMYST AI and draft mail") == "Alchemyst AI"


def test_campaigns_pagination_reaches_older_records():
    with memory.connect() as conn:
        ids = [memory.save_mail(conn, "iion", GOOD["name"], GOOD["to"], str(i), "", "sent") for i in range(55)]
    client = TestClient(api.app)
    first = client.get("/campaigns", params={"limit": 50}).json()["mails"]
    second = client.get("/api/campaigns", params={"limit": 50, "offset": 50}).json()["mails"]
    assert [mail["id"] for mail in first + second] == ids[::-1]
    assert len(client.get("/campaigns").json()["mails"]) == 55
    assert client.get("/campaigns", params={"limit": 0}).status_code == 422


@pytest.mark.parametrize(("title", "score"), [
    ("VP of People", 75),
    ("Vice President of People", 75),
    ("Chief People Officer", 80),
    ("Chief Product Officer", 90),
    ("People Operations Manager", 80),
])
def test_people_lead_score_tiers(title, score):
    assert lead_score(title) == score
