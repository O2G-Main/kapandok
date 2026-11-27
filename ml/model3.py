"""SAA Lampiran C. Compare each policy on the same 300 sampled days."""

import numpy as np

from ml.model2 import scenarios


def optimize(start, residuals, slots, types, idle_weight=0.5):
    rng = np.random.default_rng(2026)
    starts = start + rng.choice(residuals, 300)
    services, present, gap = scenarios(types, rng, 300)
    shifts, spacings = np.meshgrid(np.arange(-20, 35, 5), np.arange(0.6, 1.25, 0.1))
    arrivals = np.maximum(
        slots, start + shifts.reshape(-1, 1) + spacings.reshape(-1, 1) * gap
    )
    available = np.broadcast_to(starts, (len(arrivals), 300)).astype(float)
    wait = np.zeros_like(available)
    idle = np.zeros_like(available)
    calls = []
    for index in range(len(slots)):
        arrival = arrivals[:, index, None]
        begin = np.maximum(arrival, available)
        calls.append(np.median(begin, axis=1))
        here = present[:, index]
        wait += np.where(here, begin - arrival, 0)
        idle += np.where(here, begin - available, 0)
        available = np.where(here, begin + services[:, index], available)
    cost = wait.sum(axis=1) / max(1, present.sum()) + idle_weight * idle.mean(axis=1)
    best = np.argmin(cost)
    return [
        (round(a), round(c[best])) for a, c in zip(arrivals[best], calls, strict=True)
    ]
