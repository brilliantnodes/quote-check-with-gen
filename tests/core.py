"""Load the pure-Python core of the contract (between the qc_core markers) without GenLayer."""
from pathlib import Path
SRC = (Path(__file__).resolve().parents[1] / "contracts" / "quote_check.py").read_text()
CORE = SRC[SRC.index("# ==== qc_core: start"):SRC.index("# ==== qc_core: end")]
ns = {}
exec(compile(CORE, "qc_core", "exec"), ns)
