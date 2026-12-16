#!/usr/bin/env python3
"""Import a curated, non-weapon subset of Kenney's CC0 3D city assets."""
from __future__ import annotations

import hashlib
import json
import struct
import urllib.request
from pathlib import Path
from urllib.parse import quote

ROOT = Path(__file__).resolve().parents[1]
DEST = ROOT / "assets" / "third-party" / "kenney"
SOURCE = "https://raw.githubusercontent.com/eturner58/game-assets/main/"
USER_AGENT = "PleccativeTA3-KenneyAssetImporter/1.0"

PACKS = [
    {
        "id": "car-kit",
        "source_folder": "kenney/3D assets/Car Kit",
        "official_page": "https://kenney.nl/assets/car-kit",
        "models": ["sedan.glb", "hatchback-sports.glb", "suv.glb", "taxi.glb", "van.glb"],
    },
    {
        "id": "city-kit-roads",
        "source_folder": "kenney/3D assets/City Kit - Roads",
        "official_page": "https://kenney.nl/assets/city-kit-roads",
        "models": [
            "road-straight.glb", "road-crossroad.glb", "road-bend.glb",
            "road-intersection.glb", "road-crossing.glb", "road-side.glb",
            "traffic-light.glb", "light-square.glb", "road-sign-stop.glb",
            "dumpster.glb",
        ],
    },
    {
        "id": "city-kit-suburban",
        "source_folder": "kenney/3D assets/City Kit - Suburban",
        "official_page": "https://kenney.nl/assets/city-kit-suburban",
        "models": [
            "building-type-a.glb", "building-type-c.glb", "building-type-h.glb",
            "building-type-l.glb", "tree-large.glb", "tree-small.glb",
        ],
    },
    {
        "id": "city-kit-commercial",
        "source_folder": "kenney/3D assets/City Kit - Commercial",
        "official_page": "https://kenney.nl/assets/city-kit-commercial",
        "models": [
            "building-a.glb", "building-c.glb",
            "building-skyscraper-a.glb", "building-skyscraper-b.glb",
            "low-detail-building-a.glb", "low-detail-building-b.glb",
            "low-detail-building-c.glb", "low-detail-building-d.glb",
            "low-detail-building-e.glb", "low-detail-building-f.glb",
        ],
    },
    {
        "id": "city-kit-industrial",
        "source_folder": "kenney/3D assets/City Kit - Industrial",
        "official_page": "https://kenney.nl/assets/city-kit-industrial",
        "models": [
            "shipping-container-a.glb", "shipping-container-b.glb",
            "shipping-container-c.glb", "water-tower.glb", "chimney-basic.glb",
        ],
    },
]


def download(source_path: str, target: Path) -> bytes:
    url = SOURCE + quote(source_path, safe="/")
    request = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
    with urllib.request.urlopen(request, timeout=60) as response:
        data = response.read()
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_bytes(data)
    print(f"DOWNLOADED {target.relative_to(ROOT)} ({len(data)} bytes)")
    return data


def validate_glb(data: bytes, target: Path) -> dict:
    if len(data) < 20 or data[:4] != b"glTF":
        raise ValueError(f"{target}: invalid GLB magic/header")
    version, declared_length = struct.unpack_from("<II", data, 4)
    if version != 2 or declared_length != len(data):
        raise ValueError(f"{target}: invalid GLB version or declared length")
    json_length, json_type = struct.unpack_from("<II", data, 12)
    if json_type != 0x4E4F534A or 20 + json_length > len(data):
        raise ValueError(f"{target}: invalid GLB JSON chunk")
    document = json.loads(data[20:20 + json_length].decode("utf-8").rstrip(" \t\r\n\0"))
    external_images = []
    for image in document.get("images", []):
        uri = image.get("uri")
        if uri:
            dependency = (target.parent / uri).resolve()
            if not dependency.is_file():
                raise ValueError(f"{target}: missing external image dependency {uri}")
            external_images.append(uri)
    return {
        "bytes": len(data),
        "sha256": hashlib.sha256(data).hexdigest(),
        "meshes": len(document.get("meshes", [])),
        "materials": len(document.get("materials", [])),
        "external_images": external_images,
    }


def main() -> None:
    manifest = {
        "schema_version": 1,
        "publisher": "Kenney",
        "license": "CC0-1.0",
        "license_url": "https://creativecommons.org/publicdomain/zero/1.0/",
        "mirror_repository": "https://github.com/eturner58/game-assets",
        "packs": [],
    }

    for pack in PACKS:
        pack_root = DEST / pack["id"]
        source_root = pack["source_folder"]
        license_data = download(
            f"{source_root}/License.txt",
            pack_root / "LICENSE.txt",
        )
        texture_data = download(
            f"{source_root}/Models/GLB format/Textures/colormap.png",
            pack_root / "Models" / "GLB format" / "Textures" / "colormap.png",
        )
        models = []
        for filename in pack["models"]:
            target = pack_root / "Models" / "GLB format" / filename
            data = download(
                f"{source_root}/Models/GLB format/{filename}",
                target,
            )
            info = validate_glb(data, target)
            models.append({"file": target.relative_to(ROOT).as_posix(), **info})

        manifest["packs"].append({
            "id": pack["id"],
            "official_page": pack["official_page"],
            "license_file": (pack_root / "LICENSE.txt").relative_to(ROOT).as_posix(),
            "license_bytes": len(license_data),
            "texture_file": (pack_root / "Models" / "GLB format" / "Textures" / "colormap.png").relative_to(ROOT).as_posix(),
            "texture_bytes": len(texture_data),
            "models": models,
        })

    manifest_path = DEST / "manifest.json"
    manifest_path.parent.mkdir(parents=True, exist_ok=True)
    manifest_path.write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")
    print(f"MANIFEST {manifest_path.relative_to(ROOT)}")
    print(f"TOTAL MODELS {sum(len(p['models']) for p in manifest['packs'])}")


if __name__ == "__main__":
    main()
