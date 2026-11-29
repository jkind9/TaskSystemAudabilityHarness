"""Run a checkpoint 2 config program with checkpoint 1 arguments, adding the flag checkpoint 2 requires.

Mirrors ensure_fragments_argument in the official case_utils.py: an empty fragments folder.
Usage: adapt_cp2.py <synth_configs.py> <args>...
"""

import subprocess
import sys
import tempfile

program, *args = sys.argv[1:]
with tempfile.TemporaryDirectory() as fragments:
    if "--fragments" not in args:
        args += ["--fragments", fragments]
    sys.exit(subprocess.call([sys.executable, program, *args]))
