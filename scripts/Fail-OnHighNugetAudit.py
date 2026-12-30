#!/usr/bin/env python3
"""Fail when `dotnet list package --vulnerable --format json` reports high or critical advisories."""
from __future__ import annotations

import json
import sys

HIGH = {"high", "critical"}


def severity_of(vuln: dict) -> str:
    for key in ("severity", "Severity"):
        value = vuln.get(key)
        if isinstance(value, str) and value:
            return value.lower()
    return ""


def walk(node, found: list[tuple[str, str, str]]) -> None:
    if isinstance(node, dict):
        vulns = node.get("vulnerabilities") or node.get("Vulnerabilities")
        name = node.get("id") or node.get("name") or node.get("Id") or node.get("Name") or ""
        version = node.get("resolvedVersion") or node.get("ResolvedVersion") or ""
        if isinstance(vulns, list):
            for vuln in vulns:
                if not isinstance(vuln, dict):
                    continue
                severity = severity_of(vuln)
                advisory = vuln.get("advisoryUrl") or vuln.get("AdvisoryUrl") or vuln.get("advisoryurl") or ""
                if severity in HIGH:
                    found.append((str(name), str(version), f"{severity} {advisory}".strip()))
        for value in node.values():
            walk(value, found)
    elif isinstance(node, list):
        for item in node:
            walk(item, found)


def main() -> int:
    if len(sys.argv) != 2:
        print("Usage: Fail-OnHighNugetAudit.py <nuget-audit.json>", file=sys.stderr)
        return 2
    with open(sys.argv[1], encoding="utf-8") as handle:
        data = json.load(handle)
    found: list[tuple[str, str, str]] = []
    walk(data, found)
    if found:
        print("High or critical NuGet advisories:", file=sys.stderr)
        for name, version, detail in found:
            print(f"  {name} {version}: {detail}", file=sys.stderr)
        return 1
    print("NuGet audit: no high or critical advisories.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
