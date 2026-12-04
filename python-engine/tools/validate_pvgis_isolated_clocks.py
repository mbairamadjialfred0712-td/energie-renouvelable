"""Reproducible offline evidence for the candidate clocks; no PV calculation.

python -m tools.validate_pvgis_isolated_clocks --input-dir /tmp/pvgis-isolated/raw --output /tmp/pvgis-isolated/evidence.json
"""
from __future__ import annotations

import argparse
import hashlib
import importlib.metadata
import json
import platform
from datetime import datetime, timezone
from pathlib import Path

from tools.audit_pvgis_time import audit
from tools.pvgis_isolated_clock import separate_clocks


def inspect_file(path: Path) -> dict:
    before = path.read_bytes()
    payload = json.loads(before)
    snapshot = json.dumps(payload, sort_keys=True, allow_nan=False)
    clocks = separate_clocks(payload, reference_year=2023, data_kind="tmy")
    diagnostics = audit(payload)
    unchanged = before == path.read_bytes() and snapshot == json.dumps(payload, sort_keys=True, allow_nan=False)
    if not unchanged:
        raise ValueError("Original payload changed during isolated diagnostic")
    return {
        "sha256": hashlib.sha256(before).hexdigest(), "source_and_values_unchanged": unchanged,
        "energy_count": len(clocks.energy_start_utc), "solar_count": len(clocks.solar_instant_utc),
        "first_source_label": clocks.source_labels[0], "last_source_label": clocks.source_labels[-1],
        "first_energy_utc": clocks.energy_start_utc[0].isoformat(),
        "last_energy_utc": clocks.energy_start_utc[-1].isoformat(),
        "first_solar_utc": clocks.solar_instant_utc[0].isoformat(),
        "last_solar_utc": clocks.solar_instant_utc[-1].isoformat(),
        "offset_seconds": clocks.solar_offset_hours * 3600,
        "all_offsets_preserved": all((s - e).total_seconds() == round(clocks.solar_offset_hours * 3600, 6)
                                     for s, e in zip(clocks.solar_instant_utc, clocks.energy_start_utc)),
        "diagnostics": diagnostics,
    }


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--input-dir", type=Path, required=True)
    parser.add_argument("--output", type=Path, required=True)
    args = parser.parse_args()
    files = sorted(args.input_dir.glob("*.json"))
    if not files:
        raise ValueError("No input files; empty run is not successful evidence")
    evidence = {
        "created_utc": datetime.now(timezone.utc).isoformat(),
        "scope": "Offline clocks and solar geometry only; no PVGIS input sent to a PV/battery engine",
        "scientific_approval": False, "python": platform.python_version(),
        "packages": {p: importlib.metadata.version(p) for p in ["pvlib", "pandas", "numpy", "nrel-pysam"]},
        "sites": {file.stem: inspect_file(file) for file in files},
    }
    args.output.write_text(json.dumps(evidence, indent=2, allow_nan=False) + "\n")


if __name__ == "__main__":
    main()