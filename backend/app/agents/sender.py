"""Sender Agent - Gmail, 5-minute gap, PDF resume attached.
Dry-run by default (GMAIL_SEND_ENABLED=false): drafts are logged, nothing
is sent. With GMAIL_SEND_ENABLED=true the backend sends the mail itself
over Gmail SMTP (see backend/app/gmail.py) - that needs a Gmail app
password in .env (GMAIL_APP_PASSWORD). A failed send is logged as
"failed: ..." and the batch continues with the next draft; it never
crashes the run and never claims a mail went out when it did not.
"""
import os
import time
from backend.app.config import settings
from backend.app import gmail as gmail_mod
from backend.app.quality import check_draft
from backend.app import memory as mem
from backend.app.boards import DO_NOT_MAIL

def gap_seconds() -> int:
    return settings.send_gap_seconds

def _resume_attachment() -> list[str]:
    path = settings.resume_path
    if not path or not os.path.isfile(path):
        raise FileNotFoundError("Set RESUME_PATH to an existing resume PDF before sending.")
    return [path]


def send_drafts(state: dict, dry_run: bool | None = None) -> dict:
    """Apply the final quality checks and deliver approved drafts in order."""
    if dry_run is None:
        dry = not settings.gmail_send_enabled
    else:
        dry = dry_run or not settings.gmail_send_enabled
    conn = mem.connect()
    sent = []
    profile = state.get("profile") or {"name": state["company"]}
    blocked_addresses = {entry["email"].lower() for entry in DO_NOT_MAIL}

    def record(draft, status, message_id=None):
        if draft.get("approval_id"):
            mem.finish_draft(conn, draft["approval_id"], status, message_id)
        else:
            mem.save_mail(conn, state["company"], draft.get("name", ""), draft.get("to", ""),
                          draft.get("subject", ""), draft.get("body", ""), status, message_id)
        sent.append({**draft, "status": status, "message_id": message_id})

    try:
        blocked_addresses.update(mem.bounced_addresses(conn))
        for i, d in enumerate(state.get("drafts") or []):
            issues = check_draft(d, person=d, profile=profile)
            if (d.get("to") or "").strip().lower() in blocked_addresses:
                issues.append("address is on the do-not-mail list")
            if issues:
                record(d, "blocked: " + "; ".join(issues))
                continue
            if dry:
                record(d, "draft (dry-run)", f"dry-run-{state['company']}-{i}")
                continue

            identity = (state["company"].strip().lower(), d["to"].strip().lower())
            with mem.mail_send_lock(conn):
                already = conn.execute(
                    "SELECT 1 FROM mails WHERE lower(company) = ? AND lower(email) = ? AND status = 'sent'",
                    identity,
                ).fetchone()
                if already:
                    record(d, "already sent (duplicate blocked)")
                    continue
                claim = conn.execute(
                    "INSERT INTO mail_delivery_claims(company, email) VALUES (?, ?) ON CONFLICT DO NOTHING",
                    identity,
                )
                conn.commit()
                if not claim.rowcount:
                    record(d, "failed: another delivery is in progress or needs review")
                    continue

                mid = None
                try:
                    attachments = _resume_attachment()
                    last_sent_at = conn.execute(
                        "SELECT MAX(sent_at) FROM mails WHERE status = 'sent'"
                    ).fetchone()[0]
                    conn.commit()
                    if last_sent_at is not None:
                        wait = gap_seconds() - max(0, time.time() - last_sent_at)
                        if wait > 0:
                            time.sleep(wait)
                    mid = gmail_mod.send_mail(d["to"], d["subject"], d["body"], attachments=attachments)
                    status = "sent"
                except Exception as exc:
                    status = f"failed: {exc}"
                # Keep the durable claim if recording fails after SMTP accepts the message.
                record(d, status, mid)
                conn.execute("DELETE FROM mail_delivery_claims WHERE company = ? AND email = ?", identity)
                conn.commit()
    finally:
        conn.close()
    return {**state, "sent": sent}
