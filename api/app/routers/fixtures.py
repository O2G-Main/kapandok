import json
from typing import Annotated

from fastapi import APIRouter, Depends, Header, HTTPException, Response
from fastapi.responses import StreamingResponse

from app.fixtures import SEED, SEED_PATH
from app.schemas import KunjunganView, SesiView

WEB_FIXTURE = json.loads(
    (SEED_PATH.parents[2] / "web/src/data/mockup-data.json").read_text(encoding="utf-8")
)
RINA = SEED["sesi"][0]


def session(x_demo_role: Annotated[str | None, Header()] = None):
    if x_demo_role not in {"petugas", "admin"}:
        raise HTTPException(401, "Peran demo diperlukan")
    return {"user": None, "role": x_demo_role, "permissions": [x_demo_role]}


def admin(current: Annotated[dict, Depends(session)]):
    if current["role"] != "admin":
        raise HTTPException(403, "Halaman khusus admin")


router = APIRouter()
staff = APIRouter(dependencies=[Depends(session)])
administration = APIRouter(dependencies=[Depends(admin)])


@router.get("/snapshot")
def snapshot():
    return WEB_FIXTURE


@router.get("/session")
def current_session(current: Annotated[dict, Depends(session)]):
    return current


@router.get("/roles")
def roles():
    return {"roles": ["petugas", "admin"], "permissions": {"petugas": ["petugas"], "admin": ["admin"]}}


@staff.get("/sesi/hari-ini", response_model=list[SesiView], response_model_exclude_unset=True)
def today():
    return [session_view(item) for item in SEED["sesi"]]


def session_view(item):
    is_rina = item["id"] == RINA["id"]
    return {
        "sesi": item,
        "prediksi": {
            "median": item["prediksi_mulai"],
            "lo90": item["rentang"].split("-")[0],
            "hi90": item["rentang"].split("-")[-1],
            "alasan": item["alasan"],
        } if is_rina else None,
        "antrean": SEED["antrean_rina"] if is_rina else [],
        "pesan": [],
    }


@staff.get("/sesi/{id}", response_model=SesiView, response_model_exclude_unset=True)
def detail(id: str):
    for item in SEED["sesi"]:
        if item["id"] == id:
            return session_view(item)
    raise HTTPException(404, "Sesi tidak ditemukan")


@router.get("/kunjungan", response_model=KunjunganView, response_model_exclude_unset=True)
def visit(kode: str, kunjungan_id: str | None = None):
    for item in SEED["antrean_rina"]:
        if item["kode_booking"] == kode and kunjungan_id in (None, kode):
            return {"sesi": RINA, "kunjungan": item}
    raise HTTPException(404, "Kunjungan tidak ditemukan")


@staff.get("/plans/{sesi_id}")
def plan(sesi_id: str):
    view = detail(sesi_id)
    return {
        "id": sesi_id, "label": view["sesi"]["dokter"],
        "before": view["antrean"], "after": view["antrean"],
        "constraints": [], "reasons": [],
    }


@staff.get("/plans/{sesi_id}/instructions")
def instructions(sesi_id: str):
    detail(sesi_id)
    return []


@staff.get("/decisions")
@staff.get("/audit")
def empty_fixture():
    return []


@staff.get("/pesan")
def messages(sesi_id: str | None = None, status: str | None = None):
    if sesi_id is not None:
        detail(sesi_id)
    return [
        {"kode_booking": p["kode_booking"], "status_pesan": p["status_pesan"]}
        for p in SEED["antrean_rina"]
        if sesi_id in (None, RINA["id"]) and status in (None, p["status_pesan"])
    ]


@staff.get("/tindak-lanjut")
def follow_up():
    return [p for p in SEED["antrean_rina"] if p["status_pesan"] in {"terkirim", "jadwal_ulang"}]


@administration.get("/audit.csv")
def audit_csv():
    return Response("\ufeffid,kind,title,detail,note,by,role,at,tone\r\n", media_type="text/csv")


@administration.get("/integrasi")
def integrations():
    return [{"id": "simrs", "status": "fixture", "last_sync": None, "latency_ms": None}]


@administration.get("/pengaturan")
def settings():
    return WEB_FIXTURE["administrasi"]["pengaturan"]


@router.get("/events")
def events():
    return StreamingResponse(iter([": snapshot fixture\n\n"]), media_type="text/event-stream")


router.include_router(staff)
router.include_router(administration)
