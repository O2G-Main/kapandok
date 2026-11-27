"use client";
import Link from "next/link";
import { useState } from "react";
import { TravelPlanner } from "@/components/travel-planner";
import type { Pasien } from "@/lib/types";

export function PatientPortal({
  patient,
  cancelled,
}: {
  patient: Pasien;
  cancelled: boolean;
}) {
  const [departure, setDeparture] = useState<string | null>(null);
  return (
    <div className="patient-portal">
      <small>Portal pasien · Antrean {patient.antrean}</small>
      <h3>{patient.nama}</h3>
      <p>Kode booking {patient.kode_booking}</p>
      {cancelled ? (
        <p>
          Praktik dibatalkan. Buka kunjungan Anda untuk memilih jadwal
          pengganti.
        </p>
      ) : (
        <>
          <dl>
            <div>
              <dt>Berangkat</dt>
              <dd aria-live="polite">{departure ?? patient.saran_berangkat}</dd>
            </div>
            <div>
              <dt>Tiba di poli</dt>
              <dd>{patient.jam_datang}</dd>
            </div>
          </dl>
          <TravelPlanner pasien={patient} onDeparture={setDeparture} />
        </>
      )}
      <Link href={"/k/" + patient.kode_booking}>Buka halaman kunjungan</Link>
    </div>
  );
}
