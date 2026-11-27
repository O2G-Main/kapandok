"""Port prediksi dan kalibrasi Lampiran C, hanya data sintesis."""

from functools import lru_cache

import numpy as np
from sklearn.ensemble import GradientBoostingRegressor

VERSION = "cqr-gbr-2026.1"
CAUSES = ["normal", "operasi", "visite", "darurat"]


def make_days(n, rng):
    """Hari sintetis: sinyal yang terlihat 90 menit sebelum praktik dan keterlambatan dokter sebenarnya."""
    cause = rng.choice(4, n, p=[0.2, 0.35, 0.35, 0.1])
    habit = rng.normal(8, 6, n)  # kebiasaan telat dokter (riwayat)
    load = np.where(
        cause == 1,
        rng.uniform(30, 180, n),  # sisa estimasi operasi (menit)
        np.where(cause == 2, rng.integers(4, 20, n) * 7.0, 0.0),
    )  # sisa pasien visite x 7 menit
    mult = np.where(cause == 1, rng.lognormal(0.05, 0.30, n), rng.lognormal(0, 0.15, n))
    delay = habit + np.maximum(0, load * mult + 10 - 90)  # +10 menit pindah ke poli
    delay += np.where(
        cause == 3, rng.exponential(45, n), 0
    )  # darurat: tidak terlihat dari sinyal
    delay = np.maximum(0, delay + rng.normal(0, 5, n))
    X = np.column_stack([np.eye(4)[cause], habit, load])
    return X, delay


@lru_cache(maxsize=1)
def fit_model1():
    """Model 1: kuantil 5/50/95% + split conformal (CQR) agar interval 90% terkalibrasi."""
    rng = np.random.default_rng(2026)
    Xtr, ytr = make_days(3000, rng)
    Xca, yca = make_days(1000, rng)
    q = {
        a: GradientBoostingRegressor(
            loss="quantile", alpha=a, n_estimators=200, max_depth=3, random_state=0
        ).fit(Xtr, ytr)
        for a in (0.05, 0.5, 0.95)
    }
    lo, hi = q[0.05].predict(Xca), q[0.95].predict(Xca)
    score = np.maximum(lo - yca, yca - hi)
    k = int(np.ceil(0.9 * (len(yca) + 1))) - 1
    qhat = np.sort(score)[k]
    resid = yca - q[0.5].predict(Xca)  # untuk skenario SAA
    return q, qhat, resid


def predict(cause, habit, load):
    features = np.array([[*(int(cause == name) for name in CAUSES), habit, load]])
    models, adjustment, _ = fit_model1()
    median = max(0, models[0.5].predict(features)[0])
    low = max(0, min(median, models[0.05].predict(features)[0] - adjustment))
    high = max(median, models[0.95].predict(features)[0] + adjustment)
    return tuple(round(x) for x in (median, low, high))
