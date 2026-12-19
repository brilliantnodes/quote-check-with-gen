import sys, json, time
from concurrent.futures import ThreadPoolExecutor
sys.path.insert(0, "/home/user/quote-check/tools")
import studio as S

URLS = [l.strip() for l in open(sys.argv[1]) if l.strip()]
S.make_accounts("probe", ["p"], fund=200)
code = open("/home/user/quote-check/probe/fetch_probe.py").read()
tx, addr, r = S.deploy("p", code, [])
S.log(f"deployed {addr} {r['status']}")
txs = []
for u in URLS:
    t = S.send_tx("p", addr, "probe", [u])
    txs.append((u, t))
out = {}
for u, t in txs:
    try:
        S.wait_result("p", t, seconds=900)
    except Exception as e:
        S.log(f"wait {u}: {e}")
    out[u] = S.view(addr, "get", [u])
    S.log(f"{u} -> {str(out[u])[:160]}")
json.dump({"addr": addr, "out": out}, open(sys.argv[2], "w"), indent=1)
