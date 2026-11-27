"""Distribusi sintesis Lampiran C untuk satu antrean."""

import numpy as np


def scenarios(types, rng, count):
    means = np.array([8.0 if kind == "kontrol" else 14.0 for kind in types])
    show_probability = 0.85
    services = rng.lognormal(np.log(means), 0.35, (count, len(types)))
    present = rng.random(services.shape) < show_probability
    gap = np.r_[0, np.cumsum(means * show_probability)[:-1]]
    return services, present, gap
