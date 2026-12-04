"""Experimental offline clocks only. Never imported by application or engine code.

This candidate preserves row identity and separates UTC energy labels from solar
instants. It neither calculates PV nor validates hourly representativeness.
"""
from __future__ import annotations

import calendar
import math
from dataclasses import dataclass
from datetime import datetime, timedelta, timezone


@dataclass(frozen=True)
class IsolatedClocks:
    source_labels: tuple[str, ...]
    energy_start_utc: tuple[datetime, ...]
    solar_instant_utc: tuple[datetime, ...]
    solar_offset_hours: float
    reference_year: int


def separate_clocks(payload: dict, *, reference_year: int, data_kind: str) -> IsolatedClocks:
    """Accept only complete TMY with explicit supported native solar metadata.

    A historical leap year must never be relabeled through this experiment.
    Offset limits are experimental support boundaries, not provider-wide claims.
    """
    if data_kind != "tmy":
        raise ValueError("Historical weather is blocked; TMY only")
    if calendar.isleap(reference_year):
        raise ValueError("A non-leap reference label year is required")
    database = payload["inputs"]["meteo_data"]["radiation_db"]
    if database not in {"PVGIS-SARAH3", "PVGIS-ERA5"}:
        raise ValueError("Unsupported solar database for isolated candidate")
    offset = payload["inputs"]["location"].get("irradiance_time_offset")
    if isinstance(offset, bool) or not isinstance(offset, (int, float)) or not math.isfinite(offset):
        raise ValueError("Explicit finite supplier offset required")
    if not 0 <= offset < 1:
        raise ValueError("Offset outside tested single-hour support")
    if database == "PVGIS-ERA5" and offset != .5:
        raise ValueError("ERA5 candidate requires documented half-hour offset")
    rows = payload["outputs"]["tmy_hourly"]
    selected = payload["outputs"]["months_selected"]
    months = {entry["month"]: entry["year"] for entry in selected}
    if len(selected) != 12 or set(months) != set(range(1, 13)):
        raise ValueError("Twelve unique source months required")
    if len(rows) != 8760:
        raise ValueError("Complete 8760-row TMY required; no deletion or filling")
    labels = tuple(row["time(UTC)"] for row in rows)
    source = tuple(datetime.strptime(label, "%Y%m%d:%H%M").replace(tzinfo=timezone.utc) for label in labels)
    if any(months.get(t.month) != t.year for t in source):
        raise ValueError("Source timestamps disagree with selected months")
    try:
        energy = tuple(t.replace(year=reference_year) for t in source)
    except ValueError as exc:
        raise ValueError("No leap-day deletion is permitted") from exc
    start = datetime(reference_year, 1, 1, tzinfo=timezone.utc)
    expected = tuple(start + timedelta(hours=i) for i in range(8760))
    if energy != expected:
        raise ValueError("Energy labels must be a complete ordered UTC hourly year")
    solar = tuple(t + timedelta(hours=offset) for t in energy)
    return IsolatedClocks(labels, energy, solar, float(offset), reference_year)