You will write tests for a command-line program from its specification alone. You cannot see or run the program.

Test file rules:
- Write one pytest file. Start the program with `shlex.split(os.environ["ENTRY"]) + args` through `subprocess.run(..., capture_output=True, text=True, timeout=30)`. Pass `input=` when the program reads STDIN.
- Create every input file and folder inside pytest's `tmp_path` and run the program with `cwd=tmp_path`.
- Use only the Python standard library, pytest and PyYAML.
- Reply with the whole file in one ```python block.

{instruction}

The specification:

{spec}
