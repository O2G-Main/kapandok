import json
from pathlib import Path

SEED_PATH = Path(__file__).resolve().parents[2] / "docs/seed/mockup-data.json"
SEED = json.loads(SEED_PATH.read_text(encoding="utf-8"))
