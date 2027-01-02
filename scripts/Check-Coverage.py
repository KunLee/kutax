#!/usr/bin/env python3
"""Fail when measured coverage falls below the committed non-regression floors."""
from __future__ import annotations

import json
import sys
import xml.etree.ElementTree as ET
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
FLOORS = json.loads((ROOT / "docs/testing/floors.json").read_text())


def backend_line_rate(paths: list[Path]) -> float:
    hits: dict[tuple[str, str], bool] = {}
    for path in paths:
        root = ET.parse(path).getroot()
        for package in root.findall("packages/package"):
            name = package.get("name", "")
            if not name.startswith("KuTax.") or name.endswith("Tests"):
                continue
            for cls in package.findall("classes/class"):
                filename = cls.get("filename", "")
                if "/Migrations/" in filename or filename.endswith("ModelSnapshot.cs"):
                    continue
                for line in cls.findall("lines/line"):
                    key = (filename, line.get("number", ""))
                    hits[key] = hits.get(key, False) or int(line.get("hits", "0")) > 0
    if not hits:
        raise SystemExit("No backend lines found in the coverage reports.")
    return 100.0 * sum(1 for hit in hits.values() if hit) / len(hits)


def frontend_line_rate(path: Path) -> float:
    data = json.loads(path.read_text())
    pct = data.get("total", data).get("lines", {}).get("pct")
    if pct is None:
        raise SystemExit(f"No frontend line coverage in {path}")
    return float(pct)


def main() -> int:
    reports = [Path(arg) for arg in sys.argv[1:]]
    if not reports:
        reports = sorted((ROOT / "TestResults").glob("*.cobertura*.xml"))
        reports.append(ROOT / "frontend/coverage/kutax/coverage-summary.json")
    backend = [path for path in reports if path.suffix == ".xml"]
    frontend = next(path for path in reports if path.name == "coverage-summary.json")
    backend_rate = backend_line_rate(backend)
    frontend_rate = frontend_line_rate(frontend)
    print(f"Backend line coverage: {backend_rate:.2f}% (floor {FLOORS['backendLines']}%)")
    print(f"Frontend line coverage: {frontend_rate:.2f}% (floor {FLOORS['frontendLines']}%)")
    failed = False
    if backend_rate + 1e-9 < FLOORS["backendLines"]:
        print("Backend coverage fell below the non-regression floor.", file=sys.stderr)
        failed = True
    if frontend_rate + 1e-9 < FLOORS["frontendLines"]:
        print("Frontend coverage fell below the non-regression floor.", file=sys.stderr)
        failed = True
    return 1 if failed else 0


if __name__ == "__main__":
    raise SystemExit(main())
