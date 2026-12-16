#!/usr/bin/env python3
"""Batch-optimize third-party GLB assets without replacing originals.

Requires Node.js 18+ and @gltf-transform/cli.
Optimized outputs are written under assets/optimized/ only when smaller.
"""
from __future__ import annotations

import argparse
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SOURCE_ROOT = ROOT / "assets" / "third-party"
OUTPUT_ROOT = ROOT / "assets" / "optimized"


def human_size(value: int) -> str:
    return f"{value / 1024:.1f} KiB"


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--input", type=Path, help="Optional single GLB to optimize")
    args = parser.parse_args()

    cli = shutil.which("gltf-transform")
    if not cli:
        print("ERROR: gltf-transform CLI not found. Install @gltf-transform/cli first.", file=sys.stderr)
        return 2

    sources = [args.input.resolve()] if args.input else sorted(SOURCE_ROOT.rglob("*.glb"))
    if not sources:
        print("No source GLB files found.")
        return 0

    OUTPUT_ROOT.mkdir(parents=True, exist_ok=True)
    changed = 0
    for source in sources:
        if not source.is_file() or source.suffix.lower() != ".glb":
            print(f"SKIP {source}: not a GLB file")
            continue

        try:
            relative = source.relative_to(SOURCE_ROOT) if not args.input else Path(source.name)
        except ValueError:
            relative = Path(source.name)
        destination = OUTPUT_ROOT / relative
        destination.parent.mkdir(parents=True, exist_ok=True)

        with tempfile.TemporaryDirectory(prefix="pleccative-glb-") as temp_dir:
            candidate = Path(temp_dir) / source.name
            command = [
                cli, "optimize", str(source), str(candidate),
                "--compress", "meshopt",
                "--texture-compress", "webp",
                "--texture-size", "1024",
            ]
            print("RUN", " ".join(command))
            subprocess.run(command, check=True)

            original_size = source.stat().st_size
            optimized_size = candidate.stat().st_size
            if optimized_size >= original_size:
                print(f"KEEP ORIGINAL {source.name}: {human_size(original_size)} -> {human_size(optimized_size)}")
                continue

            shutil.copy2(candidate, destination)
            saved = original_size - optimized_size
            percent = saved * 100 / original_size
            print(f"OPTIMIZED {source.name}: {human_size(original_size)} -> {human_size(optimized_size)} "
                  f"({percent:.1f}% smaller; saved {human_size(saved)})")
            changed += 1

    print(f"Finished. Wrote {changed} smaller optimized asset(s) to {OUTPUT_ROOT.relative_to(ROOT)}.")
    print("Original source assets were never modified.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
