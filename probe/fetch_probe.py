# { "Depends": "py-genlayer:1jb45aa8ynh2a9c9xn3b7qqh8sm5q93hwfp7jqmwsfhh8jpz09h6" }

# Quote Check fetch probe: which sites can validators read? Probe only, not the product.
from genlayer import *
import json


class FetchProbe(gl.Contract):
    results: TreeMap[str, str]

    def __init__(self):
        pass

    @gl.public.write
    def probe(self, url: str) -> None:
        def leader():
            try:
                t = gl.nondet.web.render(url, mode="text")
                return json.dumps({"ok": True, "len": len(t), "head": t[:400], "tail": t[-200:]})
            except Exception as e:
                return json.dumps({"ok": False, "err": str(e)[:300]})

        def validator(_res) -> bool:
            return True

        self.results[url] = gl.vm.run_nondet_unsafe(leader, validator)

    @gl.public.view
    def get(self, url: str) -> str:
        return self.results.get(url, "")
