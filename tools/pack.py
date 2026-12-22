#!/usr/bin/env python3
"""Pack skills/natural-geography-ui into dist/natural-geography-ui.skill (zip)."""
from __future__ import annotations

import sys
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SKILL_NAME = "natural-geography-ui"
SKILL_DIR = ROOT / "skills" / SKILL_NAME
DIST = ROOT / "dist"
OUT = DIST / f"{SKILL_NAME}.skill"
SKIP_NAMES = {".DS_Store", "Thumbs.db", "__pycache__", ".git"}


def collect_files() -> list[Path]:
    files = []
    for path in sorted(SKILL_DIR.rglob("*")):
        if not path.is_file():
            continue
        if any(part in SKIP_NAMES for part in path.parts):
            continue
        files.append(path)
    return files


def main() -> int:
    if not (SKILL_DIR / "SKILL.md").is_file():
        print(f"PACK_ERROR missing {SKILL_DIR / 'SKILL.md'}")
        return 2
    DIST.mkdir(parents=True, exist_ok=True)
    files = collect_files()
    with zipfile.ZipFile(OUT, "w", compression=zipfile.ZIP_DEFLATED, compresslevel=9) as zf:
        for path in files:
            arcname = f"{SKILL_NAME}/{path.relative_to(SKILL_DIR).as_posix()}"
            info = zipfile.ZipInfo(arcname, date_time=(2026, 12, 22, 0, 0, 0))
            info.compress_type = zipfile.ZIP_DEFLATED
            info.external_attr = 0o644 << 16
            zf.writestr(info, path.read_bytes())
    size = OUT.stat().st_size
    print(f"PACK_OK {OUT} files={len(files)} bytes={size}")
    for path in files:
        print(f"  + {SKILL_NAME}/{path.relative_to(SKILL_DIR).as_posix()}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
