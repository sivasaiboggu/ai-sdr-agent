"""Web search tool - live search and dated research.
Every fact returned carries a source, so the Writer can cite it and
never invents a company detail in a mail.
"""
from datetime import date, timedelta

SEED_RESEARCH_DATE = date(2026, 11, 19)
SEED_MAX_AGE = timedelta(days=7)

KNOWN_COMPANIES = {
    "iion": {
        "name": "iion", "domain": "iion.io",
        "summary": "Self-serve ad platform for gaming (immersiion). Hiring an AI Engineering Intern for Agentic Workflows, remote in India, 6 months, to full-time. Stack: Python, LLM APIs, LangChain, LangGraph.",
        "sources": ["https://www.iion.io/careers", "https://builtin.com/job/ai-engineering-intern-agentic-workflows/12116203"],
        "role": "AI Engineering Intern (Agentic Workflows)",
    },
    "alchemyst ai": {
        "name": "Alchemyst AI", "domain": "getalchemystai.com",
        "summary": "Context layer for AI agents; hiring a Full Stack AI Engineer Intern (Next.js, React, TypeScript, WebSockets, streaming UIs), 0-1 years, team ~10.",
        "sources": ["https://getalchemystai.com/about", "https://wellfound.com/jobs/4126022-full-stack-ai-engineer-intern"],
        "role": "Full Stack AI Engineer Intern",
    },
    "discover dollar": {
        "name": "Discover Dollar", "domain": "discoverdollar.com",
        "summary": "Contract-compliance / revenue recovery for enterprises. Hiring an AI Engineer Intern (Agentic AI) in Bengaluru; posting names LangGraph, LangChain, DeepAgents and MCP.",
        "sources": ["https://www.shine.com/jobs/ai-engineer-intern-bangalore-east/discover-dollar/19794628"],
        "role": "AI Engineer Intern (Agentic AI)",
    },
    "drivetrain": {
        "name": "Drivetrain", "domain": "drivetrain.ai",
        "summary": "FP&A platform; hiring an Engineering Intern - Gen AI for the FP&A platform, remote in India, RAG / Agentic AI.",
        "sources": ["https://himalayas.app/companies/drivetrain/jobs/engineering-intern-gen-ai-for-fp-a-platform"],
        "role": "Engineering Intern - Gen AI for FP&A Platform",
    },
}

def _live_search(query: str):
    """Best-effort DuckDuckGo HTML search. Returns [] on any failure."""
    try:
        import requests
        r = requests.get("https://html.duckduckgo.com/html/",
                         params={"q": query}, headers={"User-Agent": "Mozilla/5.0"}, timeout=10)
        if r.status_code != 200:
            return []
        import re
        results = []
        for m in re.finditer(r'class="result__a"[^>]*href="([^"]+)"[^>]*>(.*?)</a>', r.text):
            title = re.sub(r"<[^>]+>", "", m.group(2)).strip()
            results.append({"title": title, "url": m.group(1)})
            if len(results) >= 5:
                break
        return results
    except Exception:
        return []

COMPANY_COMMANDS = ("research ", "draft mails for ", "find leads at ", "mail founders of ")
COMPANY_SUFFIXES = (
    " and draft mails", " and draft mail", " and draft", " draft mails",
    " and send mails", " and send mail", " and send them", " and send",
    " and mail them", " and email them", " and approve", " please",
)


def normalize_company(text: str) -> str:
    """Remove trailing commands and use the recorded spelling for known companies."""
    company = text.strip()
    while suffix := next((item for item in COMPANY_SUFFIXES if company.lower().endswith(item)), None):
        company = company[:-len(suffix)].rstrip()
    known = KNOWN_COMPANIES.get(company.lower())
    return known["name"] if known else company


def parse_company(message: str) -> str | None:
    lower = message.lower()
    for command in COMPANY_COMMANDS:
        index = lower.find(command)
        if index >= 0:
            return normalize_company(message[index + len(command):]) or None
    return None


def search_company(company: str) -> dict:
    """Research one company. Returns summary + cited sources.

    `researched` is True only when the profile rests on real material —
    a verified seed profile or live search results. When neither exists
    the profile says so plainly and the Writer must refuse to draft:
    a mail to a company we know nothing about would invent a role that
    may not exist."""
    company = normalize_company(company)
    key = company.strip().lower()
    live = _live_search(f"{company} company careers hiring")
    known = KNOWN_COMPANIES.get(key)
    if known:
        sources = list(dict.fromkeys(known["sources"] + [r["url"] for r in live]))
        fresh = date.today() - SEED_RESEARCH_DATE <= SEED_MAX_AGE
        profile = {**known, "sources": sources, "live_results": live,
                   "researched": fresh, "researched_on": SEED_RESEARCH_DATE.isoformat()}
        if not fresh:
            profile.update(role="", summary=f"The role researched on {SEED_RESEARCH_DATE} needs a current posting before drafting.")
        return profile
    if live:
        return {"name": company, "domain": "", "summary": f"Found {len(live)} web results for {company}; top: {live[0]['title']}.",
                "sources": [r["url"] for r in live], "role": "", "live_results": live, "researched": True}
    return {"name": company, "domain": "", "summary": f"No verified public information found for {company} in this run.",
            "sources": [], "role": "", "live_results": [], "researched": False}
