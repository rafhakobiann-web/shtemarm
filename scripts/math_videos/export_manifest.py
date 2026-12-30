"""Export the math-video catalogue manifest as JSON for the website."""
from __future__ import annotations

import argparse
import json
from pathlib import Path

from lessons import catalog_manifest


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", type=Path, default=None)
    args = parser.parse_args()
    text = json.dumps(catalog_manifest(), ensure_ascii=False, indent=2) + "\n"
    if args.output:
        args.output.write_text(text, encoding="utf-8")
        print(f"Wrote {args.output}")
    else:
        print(text, end="")


if __name__ == "__main__":
    main()
