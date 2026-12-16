#!/usr/bin/env python3
"""Create smaller, validated web-delivery GLB files without touching source assets."""
from __future__ import annotations

import argparse
import json
import shutil
import subprocess
import sys
import tempfile
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SOURCE_ROOT = ROOT / "assets" / "third-party"
OUTPUT_ROOT = ROOT / "assets" / "optimized"
REPORT_PATH = OUTPUT_ROOT / "compression-report.json"


def human_size(value: int) -> str:
    return f"{value / 1024:.1f} KiB"


def run(command: list[str]) -> None:
    print("RUN", " ".join(command))
    subprocess.run(command, check=True)


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--input", type=Path, help="Optional single GLB to optimize")
    parser.add_argument("--texture-size", type=int, default=1024,
                        help="Maximum texture width/height (default: 1024)")
    parser.add_argument("--texture-compress", choices=("webp", "avif", "auto"),
                        default="webp", help="Transmission-oriented texture format")
    parser.add_argument("--meshopt-level", choices=("medium", "high"), default="high")
    args = parser.parse_args()

    if args.texture_size < 1:
        parser.error("--texture-size must be positive")

    cli = shutil.which("gltf-transform")
    if not cli:
        print("ERROR: gltf-transform CLI not found. Install @gltf-transform/cli first.", file=sys.stderr)
        return 2

    sources = [args.input.resolve()] if args.input else sorted(SOURCE_ROOT.rglob("*.glb"))
    if not sources:
        print("No source GLB files found.")
        return 0

    OUTPUT_ROOT.mkdir(parents=True, exist_ok=True)
    report_items: list[dict[str, object]] = []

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
        original_size = source.stat().st_size

        with tempfile.TemporaryDirectory(prefix="pleccative-glb-") as temp_dir:
            candidate = Path(temp_dir) / source.name
            run([
                cli, "optimize", str(source), str(candidate),
                "--compress", "meshopt",
                "--meshopt-level", args.meshopt_level,
                "--texture-compress", args.texture_compress,
                "--texture-size", str(args.texture_size),
                # Geometry simplification is intentionally disabled. It is lossy
                # and should only be enabled after a separate visual review.
                "--simplify", "false",
            ])
            run([cli, "validate", str(candidate)])

            optimized_size = candidate.stat().st_size
            retained = optimized_size < original_size
            if retained:
                shutil.copy2(candidate, destination)
                saved = original_size - optimized_size
                percent = saved * 100 / original_size
                print(f"OPTIMIZED {source.name}: {human_size(original_size)} -> "
                      f"{human_size(optimized_size)} ({percent:.1f}% smaller)")
            else:
                # Avoid leaving a stale optimized copy from an earlier run.
                destination.unlink(missing_ok=True)
                saved = 0
                percent = 0.0
                print(f"KEEP ORIGINAL {source.name}: {human_size(original_size)} -> "
                      f"{human_size(optimized_size)}")

            report_items.append({
                "source": source.relative_to(ROOT).as_posix() if source.is_relative_to(ROOT) else str(source),
                "optimized": destination.relative_to(ROOT).as_posix() if retained else None,
                "original_bytes": original_size,
                "optimized_bytes": optimized_size if retained else original_size,
                "candidate_bytes": optimized_size,
                "saved_bytes": saved,
                "saved_percent": round(percent, 2),
                "kept_optimized": retained,
                "validation": "passed",
                "settings": {
                    "geometry": "meshopt",
                    "meshopt_level": args.meshopt_level,
                    "texture_compression": args.texture_compress,
                    "max_texture_size": args.texture_size,
                    "lossy_mesh_simplification": False,
                },
            })

    total_original = sum(int(item["original_bytes"]) for item in report_items)
    total_final = sum(int(item["optimized_bytes"]) for item in report_items)
    report = {
        "schema_version": 1,
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "purpose": "web_download_size",
        "totals": {
            "assets_processed": len(report_items),
            "original_bytes": total_original,
            "final_bytes": total_final,
            "saved_bytes": total_original - total_final,
            "saved_percent": round((total_original - total_final) * 100 / total_original, 2)
            if total_original else 0.0,
        },
        "assets": report_items,
    }
    REPORT_PATH.write_text(json.dumps(report, indent=2) + "\n", encoding="utf-8")
    print(f"REPORT {REPORT_PATH.relative_to(ROOT)}")
    print(f"TOTAL {human_size(total_original)} -> {human_size(total_final)}; "
          f"saved {human_size(total_original - total_final)}")
    print("Original source assets were never modified.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
