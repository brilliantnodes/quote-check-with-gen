"""Send check(quote, person, url) cases to a deployed Quote Check, once each, and record every result.
args: contract tag (key file stem), contract address, cases.json, out.json"""
import sys, json, time
sys.path.insert(0, "/home/user/quote-check/tools")
import studio as S
tag, addr, cases_f, out_f = sys.argv[1:5]
S.load_account(tag, "owner")
cases = json.load(open(cases_f))
sent = []
for c in cases:
    try:
        t = S.send_tx("owner", addr, "check", [c["quote"], c["person"], c["url"]])
        sent.append((c, t, None))
    except Exception as e:
        sent.append((c, None, str(e)[:300]))
    time.sleep(1)
out = []
for c, t, err in sent:
    row = {**c, "tx": t, "send_error": err}
    if t:
        try:
            r = S.wait_result("owner", t, seconds=1500)
            row.update({"status": r["status"], "execution": r["execution"], "result": r["result"], "votes": r["votes"], "rounds": r["rounds"]})
            if isinstance(r["result"], str) and r["result"].startswith("QC-"):
                row["record"] = json.loads(S.view(addr, "get_check", [r["result"]]))
        except Exception as e:
            row["wait_error"] = str(e)[:300]
    rec = row.get("record") or {}
    S.log(f"{c.get('id')}: want {c.get('want')} got {rec.get('verdict') or row.get('result') or err} {rec.get('code','')} [{row.get('status')}]")
    out.append(row)
json.dump(out, open(out_f, "w"), indent=1, default=str)
