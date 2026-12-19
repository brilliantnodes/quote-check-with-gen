"""Like run_cases.py, but one case at a time: send, wait for the result, then the next (Studio reverted sends when
many were queued at once from one account). args: key tag, contract address, cases.json, out.json"""
import sys, json
sys.path.insert(0, "/home/user/quote-check/tools")
import studio as S
tag, addr, cases_f, out_f = sys.argv[1:5]
S.load_account(tag, "owner")
out = []
for c in json.load(open(cases_f)):
    row = dict(c)
    try:
        t = S.send_tx("owner", addr, "check", [c["quote"], c["person"], c["url"]])
        row["tx"] = t
        r = S.wait_result("owner", t, seconds=1500)
        row.update({"status": r["status"], "execution": r["execution"], "result": r["result"], "votes": r["votes"], "rounds": r["rounds"]})
        if isinstance(r["result"], str) and r["result"].startswith("QC-"):
            row["record"] = json.loads(S.view(addr, "get_check", [r["result"]]))
    except Exception as e:
        row["send_error"] = str(e)[:300]
    rec = row.get("record") or {}
    S.log(f"{c['id']}: got {rec.get('verdict') or row.get('result') or row.get('send_error')} {rec.get('code','')} [{row.get('status')}]")
    out.append(row)
    json.dump(out, open(out_f, "w"), indent=1, default=str)
