"""Isolated candidate tests; fabricated weather is never a site measurement."""
import copy
from datetime import timedelta

import numpy as np
import pandas as pd
import pvlib
import pytest

from app.engines.battery.engine import BatteryEngine
from tests.test_battery_engine import req
from tools.pvgis_isolated_clock import separate_clocks


@pytest.fixture(scope="module")
def tmy():
    times = pd.date_range("2023-01-01", periods=8760, freq="h", tz="UTC")
    rows = [{"time(UTC)": t.replace(year=2020 if t.month == 2 else 2019).strftime("%Y%m%d:%H%M"),
             "G(h)": float(i % 24), "Gb(n)": float(i % 12), "Gd(h)": 2.,
             "T2m": float(i % 17), "WS10m": float(i % 7)} for i, t in enumerate(times)]
    return {"inputs": {"location": {"irradiance_time_offset": .1213},
                       "meteo_data": {"radiation_db": "PVGIS-SARAH3"}},
            "outputs": {"tmy_hourly": rows, "months_selected": [
                {"month": m, "year": 2020 if m == 2 else 2019} for m in range(1, 13)]}}


def clocks(payload):
    return separate_clocks(payload, reference_year=2023, data_kind="tmy")


def test_dapaong_offset_is_7_minutes_16_680_seconds_not_a_timezone(tmy):
    c = clocks(tmy)
    assert (c.solar_instant_utc[7] - c.energy_start_utc[7]).total_seconds() == pytest.approx(436.68)
    assert c.energy_start_utc[7].isoformat() == "2023-01-01T07:00:00+00:00"
    assert c.solar_instant_utc[7].isoformat() == "2023-01-01T07:07:16.680000+00:00"


def test_weather_values_source_years_and_row_identity_are_unchanged(tmy):
    original = copy.deepcopy(tmy)
    c = clocks(tmy)
    assert tmy == original
    assert c.source_labels[744] == "20200201:0000"
    assert len(c.energy_start_utc) == len(c.solar_instant_utc) == 8760
    for variable in ["G(h)", "Gb(n)", "Gd(h)", "T2m", "WS10m"]:
        before = [r[variable] for r in original["outputs"]["tmy_hourly"]]
        after = [r[variable] for r in tmy["outputs"]["tmy_hourly"]]
        assert before == after
        assert sum(before) == sum(after)


def test_utc_plus_one_display_does_not_cycle_or_trim_energy_year(tmy):
    c = clocks(tmy)
    assert c.energy_start_utc[-1].isoformat() == "2023-12-31T23:00:00+00:00"
    local_display = tuple(t + timedelta(hours=1) for t in c.energy_start_utc)
    assert local_display[0].hour == 1
    assert local_display[-1].year == 2024
    assert len(local_display) == 8760
    assert c.energy_start_utc[0].hour == 0


@pytest.mark.parametrize("offset", [None, True, float("nan"), float("inf"), -.1, 1.])
def test_missing_or_unsupported_offsets_are_not_inferred(tmy, offset):
    p = copy.deepcopy(tmy)
    p["inputs"]["location"]["irradiance_time_offset"] = offset
    with pytest.raises(ValueError):
        clocks(p)


def test_real_leap_weather_is_blocked_without_mutation(tmy):
    stamps = pd.date_range("2024-01-01", periods=8784, freq="h", tz="UTC")
    p = copy.deepcopy(tmy)
    p["outputs"]["tmy_hourly"] = [{"time(UTC)": t.strftime("%Y%m%d:%H%M")} for t in stamps]
    original = copy.deepcopy(p)
    with pytest.raises(ValueError, match="Historical weather is blocked"):
        separate_clocks(p, reference_year=2023, data_kind="historical")
    assert p == original and len(p["outputs"]["tmy_hourly"]) == 8784


def test_leap_reference_year_is_not_used(tmy):
    with pytest.raises(ValueError, match="non-leap"):
        separate_clocks(tmy, reference_year=2024, data_kind="tmy")


@pytest.mark.parametrize("change", ["missing", "duplicate", "unordered", "source_month"])
def test_invalid_tmy_is_not_repaired(tmy, change):
    p = copy.deepcopy(tmy)
    rows = p["outputs"]["tmy_hourly"]
    if change == "missing":
        rows.pop()
    elif change == "duplicate":
        rows[1] = copy.deepcopy(rows[0])
    elif change == "unordered":
        rows[0], rows[1] = rows[1], rows[0]
    else:
        p["outputs"]["months_selected"][0]["year"] = 2018
    with pytest.raises(ValueError):
        clocks(p)


def test_era5_half_hour_is_explicit_and_does_not_shift_rows(tmy):
    p = copy.deepcopy(tmy)
    p["inputs"]["meteo_data"]["radiation_db"] = "PVGIS-ERA5"
    p["inputs"]["location"]["irradiance_time_offset"] = .5
    c = clocks(p)
    assert c.solar_instant_utc[0].minute == 30
    assert c.energy_start_utc[0].minute == 0
    p["inputs"]["location"]["irradiance_time_offset"] = .1213
    with pytest.raises(ValueError, match="ERA5"):
        clocks(p)


def test_unknown_solar_database_is_blocked(tmy):
    p = copy.deepcopy(tmy)
    p["inputs"]["meteo_data"]["radiation_db"] = "unknown"
    with pytest.raises(ValueError, match="Unsupported"):
        clocks(p)


@pytest.mark.parametrize("lat,lon,offset", [(10.8595, .2043, .1213), (6.13, 1.22, .1121),
                                           (6.3654, 2.4183, .1126), (5.36, -4.0083, .1106)])
def test_synthetic_geometry_uses_solar_instants_across_seasons(tmy, lat, lon, offset):
    p = copy.deepcopy(tmy)
    p["inputs"]["location"]["irradiance_time_offset"] = offset
    c = clocks(p)
    energy = pd.DatetimeIndex(c.energy_start_utc)
    solar = pd.DatetimeIndex(c.solar_instant_utc)
    zenith = pvlib.solarposition.get_solarposition(solar, lat, lon)["zenith"].to_numpy()
    unshifted = pvlib.solarposition.get_solarposition(energy, lat, lon)["zenith"].to_numpy()
    # Fabricated consistent radiation; not provider values or engineering tolerance.
    dni = np.where(zenith < 85, 500., 0.)
    ghi = dni * np.cos(np.radians(zenith))
    residual = ghi - dni * np.cos(np.radians(unshifted))
    assert np.max(np.abs(residual)) > 1
    for month in (3, 6, 12):
        day = (energy.month == month) & (energy.day == 21)
        assert np.any((zenith[day] < 90) != (unshifted[day] < 90)) or np.max(np.abs(residual[day])) > 1
    np.testing.assert_allclose((solar - energy).total_seconds().to_numpy(), offset * 3600, rtol=0, atol=1e-6)


def test_battery_uses_energy_clock_and_rejects_solar_clock(tmy):
    c = clocks(tmy)
    # Entirely synthetic zero-generation/zero-demand test, not PVGIS engine input.
    r = req([0.] * 8760, [0.] * 8760)
    r.timeseries.timestamps = [t.replace(tzinfo=None).isoformat() for t in c.energy_start_utc]
    assert BatteryEngine().validate(r)[0] == []
    out = BatteryEngine().run(r)
    assert out.results["energy_not_served"].value == 0
    r.timeseries.timestamps = [t.replace(tzinfo=None).isoformat() for t in c.solar_instant_utc]
    assert any(e.code == "not_hourly" for e in BatteryEngine().validate(r)[0])