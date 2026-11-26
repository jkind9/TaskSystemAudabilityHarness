import json
import shutil
import subprocess
import sys
from pathlib import Path


source = Path(__file__).resolve().parent
folder = Path(sys.argv[1]) / "fixture"
folder.mkdir(parents=True)
mode = json.loads((source / "setting.json").read_text(encoding="utf-8"))["mode"]
if mode not in {"baseline", "filtering"}:
    raise ValueError("Choose baseline or filtering")
for name in ("experiment.cjs", "walks.json"):
    shutil.copyfile(source / name, folder / name)
subprocess.run(["node", str(folder / "experiment.cjs"), mode, "foreman"], check=True)
