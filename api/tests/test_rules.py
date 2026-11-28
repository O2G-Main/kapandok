from ml.model3 import optimize

from app.adapters.simrs import read
from app.routers.plans import confirmation_needed


def test_thresholds():
    settings = {"ambang_rentang": 30, "batas_sinyal": 60}
    assert not confirmation_needed(30, True, 60, settings)
    assert confirmation_needed(31, True, 60, settings)
    assert confirmation_needed(10, False, 60, settings)
    assert not confirmation_needed(10, False, 61, settings)


def test_adapters_same_resources():
    resources = read("fhir")
    assert resources == read("csv")
    assert len(resources) == 190
    assert {r["resourceType"] for r in resources} == {
        "Appointment",
        "Practitioner",
        "Schedule",
        "Slot",
    }


def test_optimizer_reproducible():
    inputs = (615, [-10, 0, 10], [540, 550, 560], ["baru", "kontrol", "baru"])
    a = optimize(*inputs)
    assert a == optimize(*inputs)
    assert all(
        call >= arrival >= slot
        for (arrival, call), slot in zip(a, inputs[2], strict=True)
    )
