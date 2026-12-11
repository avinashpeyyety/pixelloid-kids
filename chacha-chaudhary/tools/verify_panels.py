#!/usr/bin/env python3
"""
Automated visual continuity & character-drift gate for Chacha Chaudhary comic panels.

Usage:
  GEMINI_API_KEY=... python3 tools/verify_panels.py ep01
  GEMINI_API_KEY=... python3 tools/verify_panels.py ep01 panel-02.jpg panel-05.jpg

Exits 0 only if every checked panel PASSES all character & style invariants in cast-locks.json.
"""
import base64
import json
import os
import sys
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
LOCKS = json.loads((ROOT / "cast-locks.json").read_text())


def b64(path: Path) -> str:
    return base64.b64encode(path.read_bytes()).decode()


def audit_panel(ep_name: str, panel_path: Path, expected_chars: list[str], ref_paths: list[Path], api_key: str) -> dict:
    char_rules = []
    for cid in expected_chars:
        c = LOCKS["characters"][cid]
        char_rules.append(
            f"- {c['name']}:\n"
            f"    MUST HAVE: {'; '.join(c['must_have'])}\n"
            f"    MUST NOT HAVE: {'; '.join(c['must_not_have'])}"
        )
    style_rules = "; ".join(LOCKS["style"]["rules"])

    prompt = (
        "You are a comic-book continuity supervisor auditing ONLY the TARGET PANEL TO AUDIT against the concrete rules below.\n\n"
        f"STYLE RULES: {style_rules}\n\n"
        "CHARACTER LOCKS EXPECTED IN TARGET PANEL:\n"
        + ("\n".join(char_rules) if char_rules else "(None — no main cast characters are required in this scene; audit ONLY STYLE RULES.)")
        + "\n\nIMPORTANT: Only fail a panel for concrete, objective violations of MUST HAVE or MUST NOT HAVE items above "
        "(e.g. Sabu missing his black mustache, Sabu missing his belt/wristbands/black trunks, Chatur having a beard or wrong shirt, "
        "Chacha wearing wrong clothes, outer black border frame, or baked-in text/speech bubbles). "
        "Do NOT fail for normal pose/expression changes (angry vs smiling) or comic visual gags like Jupiter's volcano in the sky.\n"
        'Return ONLY valid JSON: {"pass": true|false, "issues": ["short specific violation", ...]}'
    )

    parts = []
    ref_idx = 0
    for rp in ref_paths:
        if rp.resolve() != panel_path.resolve() and rp.exists():
            ref_idx += 1
            ref_chars = LOCKS["episodes"][ep_name]["panels"].get(rp.name, [])
            ref_names = ", ".join(LOCKS["characters"][c]["name"] for c in ref_chars)
            parts.append({"text": f"REFERENCE IMAGE {ref_idx} ({rp.name} — shows ONLY: {ref_names}):"})
            parts.append({"inline_data": {"mime_type": "image/jpeg", "data": b64(rp)}})
    parts.append({"text": f"TARGET PANEL TO AUDIT ({panel_path.name}):"})
    parts.append({"inline_data": {"mime_type": "image/jpeg", "data": b64(panel_path)}})
    parts.append({"text": prompt})

    model = os.environ.get("CHACHA_QA_MODEL", "gemini-3.1-flash-lite")
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={api_key}"
    payload = {
        "contents": [{"parts": parts}],
        "generationConfig": {"responseMimeType": "application/json", "temperature": 0.0},
    }
    req = urllib.request.Request(url, data=json.dumps(payload).encode(), headers={"Content-Type": "application/json"}, method="POST")
    with urllib.request.urlopen(req, timeout=60) as r:
        resp = json.loads(r.read().decode())
    text = resp["candidates"][0]["content"]["parts"][0]["text"]
    return json.loads(text)


def main() -> int:
    api_key = os.environ.get("GEMINI_API_KEY", "").strip()
    if not api_key:
        print("FAIL: GEMINI_API_KEY not set", file=sys.stderr)
        return 2
    ep = sys.argv[1] if len(sys.argv) > 1 else "ep01"
    only = set(sys.argv[2:]) if len(sys.argv) > 2 else None
    ep_cfg = LOCKS["episodes"][ep]
    refs = [ROOT / p for p in ep_cfg["master_refs"]]

    failed = 0
    for fname, chars in ep_cfg["panels"].items():
        if only and fname not in only:
            continue
        p = ROOT / "assets" / ep / fname
        if not p.exists():
            print(f"FAIL {fname}: file missing")
            failed += 1
            continue
        res = audit_panel(ep, p, chars, refs, api_key)
        ok = bool(res.get("pass"))
        issues = res.get("issues") or []
        status = "PASS" if ok else "FAIL"
        print(f"{status} {fname}" + ("" if ok else " -> " + " | ".join(issues)))
        if not ok:
            failed += 1

    print(f"\nSummary: {'ALL PASS' if failed == 0 else f'{failed} FAILED'}")
    return 0 if failed == 0 else 1


if __name__ == "__main__":
    raise SystemExit(main())
