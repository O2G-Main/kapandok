"""Read-only synthetic adapters. Both expose the same four FHIR-shaped resources."""

import csv
from pathlib import Path
from random import Random

from app.routers.fixtures import WEB_FIXTURE
from app.seed import generated_visit


def fixture_rows():
    for s in WEB_FIXTURE["sesi"]:
        rng = Random(s["id"])
        visits = (
            WEB_FIXTURE["antrean_rina"]
            if s["id"] == "s-pd-rina"
            else [
                generated_visit(s, s["id"], i, rng) for i in range(1, s["pasien"] + 1)
            ]
        )
        for visit in visits:
            yield {
                "sesi": s["id"],
                "dokter": s["dokter"],
                "jadwal": s["jadwal"],
                "kode": visit["kode_booking"],
                "slot": visit["slot_awal"],
            }


def csv_rows():
    with Path(__file__).with_name("synth.csv").open() as source:
        yield from csv.DictReader(source)


def read(adapter):
    source = {"fhir": fixture_rows, "csv": csv_rows}[adapter]
    resources = {}
    for row in source():
        sid, code = row["sesi"], row["kode"]
        for kind, key, fields in (
            ("Practitioner", sid, {"name": [{"text": row["dokter"]}]}),
            ("Schedule", sid, {"actor": [{"reference": "Practitioner/" + sid}]}),
            (
                "Slot",
                code,
                {
                    "schedule": {"reference": "Schedule/" + sid},
                    "start": "2026-11-09T"
                    + row["slot"].replace(".", ":")
                    + ":00+07:00",
                },
            ),
            (
                "Appointment",
                code,
                {"slot": [{"reference": "Slot/" + code}], "status": "booked"},
            ),
        ):
            resources[(kind, key)] = {"resourceType": kind, "id": key, **fields}
    return [resources[k] for k in sorted(resources)]
