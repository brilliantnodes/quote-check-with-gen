"""Deploy Quote Check on Studio. Owner and reviewer are throwaway Studio accounts (keys kept, never printed)."""
import sys, json
sys.path.insert(0, "/home/user/quote-check/tools")
import studio as S
tag = sys.argv[1]
acc = S.make_accounts(tag, ["owner", "reviewer"], fund=500)
code = open("/home/user/quote-check/contracts/quote_check.py").read()
tx, addr, r = S.deploy("owner", code, [acc["reviewer"], "Brilliant Nodes review desk"])
print(json.dumps({"tag": tag, "contract": addr, "tx": tx, "status": r["status"], "exec": r["execution"], "result": str(r["result"])[:300], "owner": acc["owner"], "reviewer": acc["reviewer"]}))
