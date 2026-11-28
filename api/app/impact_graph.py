"""Read-only snapshot of the local mentoring scenario; no operational writes."""

import base64
import json
from http.client import HTTPException as TransportError
from typing import Literal
from urllib.error import URLError
from urllib.request import Request as HttpRequest
from urllib.request import urlopen

from fastapi import APIRouter, Depends, HTTPException, Request

from app.config import Settings
from app.routers.fixtures import session

router = APIRouter(dependencies=[Depends(session)])
Snapshot = Literal["sebelum", "sesudah"]


def transaction(settings: Settings, statements: list[dict], timeout: int = 5):
    authorization = base64.b64encode(
        f"neo4j:{settings.graph_password}".encode()
    ).decode()
    request = HttpRequest(
        "http://127.0.0.1:7474/db/neo4j/tx/commit",
        data=json.dumps({"statements": statements}).encode(),
        headers={
            "Content-Type": "application/json",
            "Authorization": f"Basic {authorization}",
        },
    )
    try:
        with urlopen(request, timeout=timeout) as response:
            result = json.load(response)
        if result["errors"]:
            raise ValueError("Neo4j query failed")
        return result["results"]
    except (URLError, OSError, ValueError, TransportError, KeyError) as exc:
        raise HTTPException(503, "Data penelusuran lokal belum tersedia.") from exc


READ = """
MATCH (e:KdPeristiwa {id: $snapshot, sesi_id: $sesi_id})-[:MENAHAN]->(d:KdDokter)
      -[:BERTUGAS]->(s:KdSesi {id: $sesi_id})-[:MEMILIKI]->(v:KdKunjungan)
      -[:UNTUK]->(p:KdPasien)
MATCH (e)-[r:MEMOTRET]->(v)
RETURN e.alasan, d.nama, e.mulai, e.ambang, v.id, p.nama, v.antrean,
       properties(r)
ORDER BY v.antrean
"""


def classify(row, threshold):
    delta = abs(row["selisih_menit"])
    affected = delta >= threshold and row["layanan"] == "terjadwal"
    return {
        **row,
        "terdampak": affected,
        "perlu_kabar": affected and not row["sudah_dikabari"],
    }


@router.get("/sesi/{sesi_id}/dampak")
def impact(sesi_id: str, snapshot: Snapshot, request: Request):
    result = transaction(
        request.app.state.settings,
        [
            {
                "statement": READ,
                "parameters": {"sesi_id": sesi_id, "snapshot": snapshot},
            }
        ],
    )
    data = [record["row"] for record in result[0]["data"]]
    if not data:
        raise HTTPException(404, "Snapshot sesi tidak ditemukan.")
    reason, doctor, start, threshold = data[0][:4]
    return {
        "sesi_id": sesi_id,
        "snapshot": snapshot,
        "alasan": reason,
        "dokter": doctor,
        "mulai": start,
        "ambang_menit": threshold,
        "kunjungan": [
            {
                "kode_booking": code,
                "nama": name,
                "antrean": number,
                **classify(row, threshold),
            }
            for _, _, _, _, code, name, number, row in data
        ],
    }
