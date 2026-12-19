# { "Depends": "py-genlayer:1jb45aa8ynh2a9c9xn3b7qqh8sm5q93hwfp7jqmwsfhh8jpz09h6" }

# Quote Check page dump: what validators read (probe only, not the product).
from genlayer import *
import json, re


class Dump(gl.Contract):
    results: TreeMap[str, str]

    def __init__(self):
        pass

    @gl.public.write
    def dump(self, url: str, mode: str) -> None:
        def leader():
            try:
                t = gl.nondet.web.render(url, mode=mode)
                if mode == "html":
                    t = "\n".join(sorted(set(re.findall(r'href="([^"#?]+)"', t))))
                return t[:60000]
            except Exception as e:
                return "ERR " + str(e)[:300]

        def validator(_res) -> bool:
            return True

        self.results[url + "|" + mode] = gl.vm.run_nondet_unsafe(leader, validator)

    @gl.public.view
    def get(self, key: str) -> str:
        return self.results.get(key, "")
