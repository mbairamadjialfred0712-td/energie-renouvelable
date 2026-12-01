"""Synthetic diagnostics and contract tests, no unvalidated site data sent to PV engine."""
import copy
from datetime import datetime, timedelta

import numpy as np
import pandas as pd
import pvlib
import pytest

from tools.audit_pvgis_time import audit
from tests.test_pv_engine import _tmy_request, _errors
from tests.test_battery_engine import req as battery_request
from app.engines.battery.engine import BatteryEngine


@pytest.fixture(scope="module")
def synthetic_tmy():
    times = pd.date_range("2023-01-01", periods=8760, freq="h", tz="UTC")
    offset = .1213
    pos = pvlib.solarposition.get_solarposition(times + pd.Timedelta(hours=offset), 0, 0)
    cosine = np.maximum(0, np.cos(np.radians(pos["zenith"].to_numpy())))
    rows = [{"time(UTC)": t.strftime("%Y%m%d:%H%M"), "G(h)": float(500 * c), "Gb(n)": 500. if c > 0 else 0.,
             "Gd(h)": 0., "T2m": 25., "WS10m": 1.} for t, c in zip(times, cosine)]
    return {"inputs": {"location": {"latitude": 0, "longitude": 0, "elevation": 0, "irradiance_time_offset": offset},
                       "meteo_data": {"radiation_db": "SYNTHETIC TEST", "year_min": 2023, "year_max": 2023}},
            "outputs": {"tmy_hourly": rows, "months_selected": [{"month": m, "year": 2023} for m in range(1, 13)]},
            "meta": {"outputs": {"tmy_hourly": {"variables": {}}}}}


def test_geometry_uses_declared_offset_and_does_not_mutate(synthetic_tmy):
    original = copy.deepcopy(synthetic_tmy)
    r = audit(synthetic_tmy)
    assert r["complete_reference_8760"] and r["count"] == 8760
    assert r["geometry"]["reference_provider_offset"]["closure_rmse_w_m2"] < 1e-6
    assert r["geometry"]["reference_no_offset"]["closure_rmse_w_m2"] > 1
    assert synthetic_tmy == original


def test_night_radiation_is_reported_not_corrected(synthetic_tmy):
    data = copy.deepcopy(synthetic_tmy)
    data["outputs"]["tmy_hourly"][0]["G(h)"] = 100.
    r = audit(data)
    assert r["geometry"]["reference_provider_offset"]["night_positive_gt5_each_variable"]["ghi"] == 1
    assert data["outputs"]["tmy_hourly"][0]["G(h)"] == 100.


def test_missing_radiation_never_becomes_partial_annual_total(synthetic_tmy):
    data = copy.deepcopy(synthetic_tmy)
    data["outputs"]["tmy_hourly"][0]["G(h)"] = None
    r = audit(data)
    assert r["missing"]["G(h)"] == 1
    assert r["sum_hourly_sample_proxy_kwh_m2"]["G(h)"] is None


def test_missing_offset_is_not_inferred(synthetic_tmy):
    data = copy.deepcopy(synthetic_tmy)
    del data["inputs"]["location"]["irradiance_time_offset"]
    with pytest.raises(ValueError, match="Missing irradiance offset"):
        audit(data)


@pytest.mark.parametrize("suffix", ["Z", "+00:00", "+01:00"])
def test_pv_contract_rejects_zone_suffix_not_silently_converted(suffix):
    body = _tmy_request()
    body["timeseries"]["timestamps"] = [t + suffix for t in body["timeseries"]["timestamps"]]
    assert "invalid_timestamp" in _errors(body)


def test_pv_contract_rejects_irradiance_instant_minutes():
    body = _tmy_request()
    body["timeseries"]["timestamps"] = [(datetime.fromisoformat(t) + timedelta(hours=.1213)).isoformat() for t in body["timeseries"]["timestamps"]]
    assert "not_hourly" in _errors(body)


def test_battery_keeps_complete_leap_calendar_but_rejects_omitted_day():
    # Engine can validate 8784 contiguous synthetic steps; automatic reference handoff remains blocked by app.
    r = battery_request([0.] * 8784, [0.] * 8784)
    stamps = [datetime(2024, 1, 1) + timedelta(hours=i) for i in range(8784)]
    r.timeseries.timestamps = [t.isoformat() for t in stamps]
    assert BatteryEngine().validate(r)[0] == []
    selected = [i for i, t in enumerate(stamps) if (t.month, t.day) != (2, 29)]
    r.timeseries.timestamps = [stamps[i].isoformat() for i in selected]
    for series in r.timeseries.series.values():
        series.values = [series.values[i] for i in selected]
    assert any(e.code == "irregular_timestep" for e in BatteryEngine().validate(r)[0])


def test_equal_pv_total_does_not_imply_equal_battery_dispatch():
    # Synthetic two-hour clock sensitivity only: same PV total, different matching with demand.
    a = BatteryEngine().run(battery_request([2., 0.], [2., 0.], overrides={"initial_soc_pct": (10., "%")}))
    b = BatteryEngine().run(battery_request([0., 2.], [2., 0.], overrides={"initial_soc_pct": (10., "%")}))
    assert a.results["pv_total_energy"].value == b.results["pv_total_energy"].value
    assert a.results["energy_not_served"].value == 0
    assert b.results["energy_not_served"].value == 2