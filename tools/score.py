"""Score a run against each case's acceptable verdicts. args: run.json"""
import sys, json
from collections import Counter
rows = json.load(open(sys.argv[1]))
wrong, cnt, unclear_true, noagree, rot = [], Counter(), [], [], []
for r in rows:
    rec = r.get("record") or {}
    got = rec.get("verdict") or ("REFUSED" if r.get("execution") in ("ERROR", "FINISHED_WITH_ERROR") or (isinstance(r.get("result"), str) and not str(r.get("result")).startswith("QC-") and r.get("status") == "ACCEPTED") else None)
    if got is None:
        got = "NO_RECORD:" + str(r.get("status") or r.get("send_error"))[:60]; noagree.append(r["id"])
    cnt[got] += 1
    if got not in r["acceptable"] and not got.startswith("NO_RECORD"):
        wrong.append((r["id"], got, r["acceptable"], r["quote"][:60], r["person"]))
    if r["acceptable"][0] == "YES" and got == "UNCLEAR":
        unclear_true.append(r["id"])
    rr = (r.get("rounds") or {}).get("rotation_count")
    if rr: rot.append((r["id"], rr))
    votes = [v for v in (r.get("votes") or {}).values() if v != "idle"]
    if votes and any(v != "agree" for v in votes): rot.append((r["id"], "votes " + ",".join(votes)))
print(f"cases {len(rows)}  verdicts {dict(cnt)}")
print("WRONG:", wrong if wrong else "none")
print("UNCLEAR on true quotes:", unclear_true)
print("no record:", noagree, " rotations/dissent:", rot)
