import sys, json, os
sys.path.insert(0, "/home/user/quote-check/tools")
import studio as S
# args: list file (lines "url mode"), out dir, [contract]
items = [l.split() for l in open(sys.argv[1]) if l.strip()]
outdir = sys.argv[2]; os.makedirs(outdir, exist_ok=True)
S.make_accounts("dump", ["p"], fund=300)
if len(sys.argv) > 3:
    addr = sys.argv[3]
else:
    tx, addr, r = S.deploy("p", open("/home/user/quote-check/probe/dump.py").read(), [])
    S.log(f"deployed {addr} {r['status']} {r['execution']}")
txs = [(u, m, S.send_tx("p", addr, "dump", [u, m])) for u, m in items]
for u, m, t in txs:
    try:
        S.wait_result("p", t, seconds=900)
    except Exception as e:
        S.log(f"wait {u}: {e}")
    v = S.view(addr, "get", [u + "|" + m])
    fn = os.path.join(outdir, (u.split("//")[1].replace("/", "_")[:120]) + "." + m + ".txt")
    open(fn, "w").write(v)
    S.log(f"{u} {m} -> {len(v)} {v[:80]!r}")
