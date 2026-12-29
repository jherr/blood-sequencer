#!/bin/sh
# Rebuild the Blood Wasm core and re-embed it into index.html.
set -eu
cd "$(dirname "$0")"

blood check
blood test
blood build seq --release --opt 3 --target wasm32-unknown-unknown --emit cdylib -o seq.wasm

python3 - <<'PY'
import base64
from pathlib import Path

html = Path("index.template.html").read_text()
b64 = base64.b64encode(Path("seq.wasm").read_bytes()).decode()
Path("index.html").write_text(html.replace("__WASM_B64__", b64))
print(f"index.html: {Path('index.html').stat().st_size} bytes, "
      f"seq.wasm: {Path('seq.wasm').stat().st_size} bytes")
PY
