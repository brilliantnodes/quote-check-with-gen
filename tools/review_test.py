"""Reviewer path on the live contract: owner (not reviewer) refused; reviewer refused on a non-UNCLEAR check;
reviewer answers an UNCLEAR check. args: key tag, contract, unclear_id, other_id, answer, note"""
import sys, json
sys.path.insert(0, "/home/user/quote-check/tools")
import studio as S
tag, addr, unclear_id, other_id, answer, note = sys.argv[1:7]
S.load_account(tag, "owner"); S.load_account(tag, "reviewer")
out = []
for who, cid, ans in (("owner", unclear_id, answer), ("reviewer", other_id, answer), ("reviewer", unclear_id, answer)):
    t = S.send_tx(who, addr, "review", [cid, ans, note])
    r = S.wait_result(who, t, seconds=900)
    row = {"who": who, "check": cid, "tx": t, "status": r["status"], "execution": r["execution"], "result": r["result"]}
    S.log(json.dumps(row)[:300]); out.append(row)
out.append({"record_after": json.loads(S.view(addr, "get_check", [unclear_id]))})
print(json.dumps(out[-1])[:800])
json.dump(out, open("/home/user/quote-check/eval/run-review-attack2.json", "w"), indent=1, default=str)
