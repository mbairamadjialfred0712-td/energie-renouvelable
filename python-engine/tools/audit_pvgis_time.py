"""Read-only PVGIS diagnostics, never an application adapter or scientific approval.

Run from python-engine with development requirements installed:
python tools/audit_pvgis_time.py --input-dir /tmp/pvgis-audit/raw --output /tmp/pvgis-audit/diagnostics.json
Input JSON files remain unchanged. No network, database or production engine calls.
"""
from __future__ import annotations

import argparse
import hashlib
import json
from pathlib import Path

import numpy as np
import pandas as pd
import pvlib

REFERENCE_YEAR = 2023  # label only, not an observation year


def audit(payload: dict) -> dict:
    rows = payload["outputs"]["tmy_hourly"]
    frame = pd.DataFrame(rows)
    source = pd.DatetimeIndex(pd.to_datetime(frame["time(UTC)"], format="%Y%m%d:%H%M", utc=True))
    reference = pd.DatetimeIndex(pd.to_datetime([f"{REFERENCE_YEAR}{t[4:]}" for t in frame["time(UTC)"]], format="%Y%m%d:%H%M", utc=True))
    expected = pd.date_range(f"{REFERENCE_YEAR}-01-01", periods=8760, freq="h", tz="UTC")
    loc = payload["inputs"]["location"]
    offset = loc.get("irradiance_time_offset")
    if offset is None or not np.isfinite(offset):
        raise ValueError("Missing irradiance offset: no inferred correction")
    values = frame[["G(h)", "Gb(n)", "Gd(h)", "T2m", "WS10m"]].apply(pd.to_numeric, errors="raise")
    missing = values.isna().sum().to_dict()
    months = {s["month"]: s["year"] for s in payload["outputs"]["months_selected"]}
    result = {
        "location": loc, "meteo_data": payload["inputs"]["meteo_data"],
        "months_selected": payload["outputs"]["months_selected"],
        "count": len(rows), "duplicate_reference_timestamps": int(reference.duplicated().sum()),
        "reference_monotonic": reference.is_monotonic_increasing,
        "complete_reference_8760": reference.equals(expected),
        "source_month_year_matches": all(months.get(t.month) == t.year for t in source),
        "source_years": sorted(set(source.year.tolist())), "missing": {k: int(v) for k, v in missing.items()},
        "negative_radiation_or_wind": int((values[["G(h)", "Gb(n)", "Gd(h)", "WS10m"]] < 0).sum().sum()),
        "temperature_range_c": [float(values["T2m"].min()), float(values["T2m"].max())],
        "units": payload["meta"]["outputs"]["tmy_hourly"]["variables"],
        "first_raw_timestamp": rows[0]["time(UTC)"], "last_raw_timestamp": rows[-1]["time(UTC)"],
    }
    # min_count prevents missing data from becoming zero/partial annual totals.
    annual = values[["G(h)", "Gb(n)", "Gd(h)"]].sum(min_count=len(rows)) / 1000
    result["sum_hourly_sample_proxy_kwh_m2"] = {k: None if pd.isna(v) else float(v) for k, v in annual.items()}
    days = pd.DataFrame(values[["G(h)", "Gb(n)", "Gd(h)"]].to_numpy(), index=reference, columns=["G(h)", "Gb(n)", "Gd(h)"]).resample("D").sum(min_count=24) / 1000
    result["daily_sample_proxy_range_kwh_m2"] = {str(k): [float(days[k].min()), float(days[k].max())] for k in days.columns}
    result["geometry"] = {}
    # Geometric (not refracted) solar position using pvlib's NREL SPA implementation.
    # Thresholds are diagnostic screens only, not acceptance criteria.
    cases = [("reference_no_offset", reference, 0), ("reference_provider_offset", reference, offset),
             ("reference_half_hour", reference, .5), ("source_provider_offset", source, offset)]
    positions = {name: pvlib.solarposition.get_solarposition(stamps + pd.Timedelta(hours=delta), loc["latitude"], loc["longitude"], altitude=loc["elevation"]) for name, stamps, delta in cases}
    # Same daytime sample mask across methods: differences cannot come from differing row selections.
    common_daytime = np.logical_and.reduce([position["elevation"].to_numpy() > 5 for position in positions.values()])
    for name, stamps, delta in cases:
        position = positions[name]
        zenith = position["zenith"].to_numpy()
        elevation = position["elevation"].to_numpy()
        ghi, dni, dhi = (values[k].to_numpy() for k in ["G(h)", "Gb(n)", "Gd(h)"])
        mask = common_daytime & np.isfinite(ghi) & np.isfinite(dni) & np.isfinite(dhi)
        residual = ghi[mask] - (dni[mask] * np.cos(np.radians(zenith[mask])) + dhi[mask])
        night = elevation < -3
        result["geometry"][name] = {
            "offset_hours": float(delta), "daytime_tested": int(mask.sum()),
            "closure_rmse_w_m2": float(np.sqrt(np.mean(residual ** 2))) if len(residual) else None,
            "closure_abs_p95_w_m2": float(np.percentile(np.abs(residual), 95)) if len(residual) else None,
            "night_positive_gt5_each_variable": {k: int(((v > 5) & night).sum()) for k, v in zip(["ghi", "dni", "dhi"], [ghi, dni, dhi])},
        }
    # Sunrise/sunset on a reference calendar; terrain horizon is NOT modeled by SPA here.
    dates = pd.DatetimeIndex(pd.to_datetime(["2023-03-21", "2023-06-21", "2023-12-21"], utc=True))
    rise_set = pvlib.solarposition.sun_rise_set_transit_spa(dates, loc["latitude"], loc["longitude"])
    result["reference_sunrise_sunset_utc"] = {str(i.date()): {k: str(v) for k, v in row.items()} for i, row in rise_set.iterrows()}
    return result


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--input-dir", type=Path, required=True)
    parser.add_argument("--output", type=Path, required=True)
    args = parser.parse_args()
    results = {"pvlib_version": pvlib.__version__, "reference_year_label": REFERENCE_YEAR,
               "diagnostic_thresholds": {"daytime_elevation_gt_deg": 5, "night_elevation_lt_deg": -3, "night_radiation_gt_w_m2": 5}, "sites": {}}
    for file in sorted(args.input_dir.glob("*.json")):
        raw = file.read_bytes()
        payload = json.loads(raw)
        if not isinstance(payload, dict) or "outputs" not in payload:
            continue
        results["sites"][file.stem] = {"sha256": hashlib.sha256(raw).hexdigest(), **audit(payload)}
    args.output.write_text(json.dumps(results, indent=2, allow_nan=False) + "\n")


if __name__ == "__main__":
    main()