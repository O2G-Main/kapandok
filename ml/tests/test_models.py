import numpy as np
from ml.model1 import CAUSES, predict
from ml.model2 import scenarios


def test_prediction_bounds_cover_the_median_for_each_signal():
    for cause in CAUSES:
        median, lower, upper = predict(cause, 8, 60)
        assert 0 <= lower <= median <= upper
        assert (median, lower, upper) == predict(cause, 8, 60)


def test_service_duration_and_attendance_inputs():
    durations, present, spacing = scenarios(
        ["kontrol", "baru"], np.random.default_rng(2026), 300
    )
    assert durations.shape == present.shape == (300, 2)
    assert np.all(durations > 0)
    assert durations[:, 1].mean() > durations[:, 0].mean()
    assert 0 < present.sum() < present.size
    assert spacing[0] == 0 < spacing[1]
