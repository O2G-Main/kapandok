"""Run from the repository root with api/.venv/bin/python -m ml.eval."""

from time import perf_counter

import numpy as np

from ml.model1 import fit_model1, make_days
from ml.model3 import optimize


def evaluate():
    q, adj, residuals = fit_model1()
    features, actual = make_days(1000, np.random.default_rng(8726))
    coverage = np.mean(
        (actual >= q[0.05].predict(features) - adj)
        & (actual <= q[0.95].predict(features) + adj)
    )
    mae = np.mean(abs(actual - q[0.5].predict(features)))
    times = []
    for _ in range(10):
        start = perf_counter()
        optimize(615, residuals, np.arange(22) * 10 + 540, ["baru", "kontrol"] * 11)
        times.append(1000 * (perf_counter() - start))
    print(
        f"1.000 hari sintesis: cakupan {coverage:.1%}, MAE {mae:.2f} menit, SAA 300 skenario maksimum {max(times):.1f} ms"
    )
    return 0.85 <= coverage <= 0.95 and mae <= 16 and max(times) < 500


if __name__ == "__main__":
    raise SystemExit(0 if evaluate() else 1)
