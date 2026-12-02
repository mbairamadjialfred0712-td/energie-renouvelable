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
from app.api.schemas.contract import SimulationRequest
from app.engines.pv.engine import PVWattsV8Engine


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


@pytest.fixture(scope="module")
def pinned_pysam_probe():
    """Probe the pinned binary with the existing NREL regression fixture, never African site data."""
    from unittest.mock import patch
    import PySAM.Pvwattsv8 as pvwatts
    models = []
    new = pvwatts.new

    def capture():
        model = new()
        models.append(model)
        return model

    with patch("app.engines.pv.engine.pvwatts.new", capture):
        PVWattsV8Engine().run(SimulationRequest.model_validate(_tmy_request()))
    base = models[0].export()
    resource = base["SolarResource"]["solar_resource_data"]
    outputs = {}
    for name, minutes in [("zero", 0.), ("half", 30.), ("offset", .1213 * 60), ("no_minutes", None), ("ghi_zero", 0.)]:
        model = new()
        model.assign(copy.deepcopy(base))
        r = copy.deepcopy(resource)
        if minutes is None:
            r.pop("minute")
        else:
            r["minute"] = [minutes] * 8760
        if name == "ghi_zero":
            r["gh"] = [0.] * 8760
        model.SolarResource.solar_resource_data = r
        try:
            model.execute(0)
            outputs[name] = model.Outputs.export()
        except Exception as exc:
            outputs[name] = {"error": str(exc)}
    return outputs


def test_pinned_binary_uses_declared_minute_instead_of_automatic_midpoint(pinned_pysam_probe):
    assert pinned_pysam_probe["zero"]["ts_shift_hours"] == 0
    assert pinned_pysam_probe["half"]["ts_shift_hours"] == .5
    assert pinned_pysam_probe["offset"]["ts_shift_hours"] == pytest.approx(.1213)
    assert max(abs(a - b) for a, b in zip(pinned_pysam_probe["zero"]["ac"], pinned_pysam_probe["half"]["ac"])) > 100


def test_pinned_dictionary_resource_requires_minutes(pinned_pysam_probe):
    assert "minute column required" in pinned_pysam_probe["no_minutes"]["error"]


def test_pinned_pvwatts_irradiance_uses_dni_dhi_not_ghi(pinned_pysam_probe):
    assert pinned_pysam_probe["zero"]["ac"] == pinned_pysam_probe["ghi_zero"]["ac"]
    assert pinned_pysam_probe["zero"]["poa"] == pinned_pysam_probe["ghi_zero"]["poa"]