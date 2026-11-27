"use client";
import Link from "next/link";
import { useState } from "react";
import { Entrance } from "@/components/ui/entrance";
import {
  CalendarDays,
  Clock3,
  History,
  MessageCircle,
  Users,
} from "lucide-react";
import { persistent } from '@/lib/api/demo';
import { useWorkspace } from "@/lib/api/resource";
import { menit } from "@/lib/format";
import { Chat } from "@/components/phone-notifications";
import { PatientPortal } from "@/components/home/patient-portal";
import { PhoneFrame } from "@/components/phone-frame";
import { updateDoctorSession } from "@/components/doctor-replies";

function useVisit() {
  const workspace = useWorkspace();
  return {
    ...workspace,
    session: workspace.data.sesi.find((s) => s.id === "s-pd-rina")!,
    patient: workspace.data.antrean_rina.find(
      (p) => p.kode_booking === "KD-4812",
    )!,
  };
}

function clock(minutes: number) {
  const value = (minutes + 1440) % 1440;
  return [Math.floor(value / 60), value % 60]
    .map((n) => String(n).padStart(2, "0"))
    .join(".");
}

function LocationSelect({
  value,
  change,
}: {
  value: number;
  change: (value: number) => void;
}) {
  return (
    <label>
      Lokasi pasien
      <select value={value} onChange={(e) => change(Number(e.target.value))}>
        <option value="9">Dekat · 9 menit</option>
        <option value="20">Sedang · 20 menit</option>
        <option value="40">Jauh · 40 menit</option>
      </select>
    </label>
  );
}

export function Board({ hero = false, example = false }: { hero?: boolean; example?: boolean }) {
  const { data, session, patient } = useVisit();
  const [tab, setTab] = useState("Jadwal");
  const summary = data.ringkasan_pesan_rina;
  const groups = ["10", "11", "12", "13"].map(
    (hour) =>
      data.antrean_rina.filter((p) => p.perkiraan_dipanggil.startsWith(hour))
        .length,
  );
  return (
    <div className={"pp-board " + (hero ? "pp-hero-board" : "")}>
      {hero && (
        <Entrance
          as="aside"
          className="pp-float"
          x={70}
          delay={1.15}
          duration={1.1}
        >
          <MessageCircle size={20} />
          <div>
            <small>WhatsApp · Ibu Sri Wahyuni</small>Dr. Rina praktik 15 menit
            lagi. Antrean No. 12, perkiraan dipanggil{" "}
            {patient.perkiraan_dipanggil}
          </div>
        </Entrance>
      )}
      <nav aria-label="Tampilan sesi">
        {(
          [
            ["Jadwal", CalendarDays],
            ["Antrean", Users],
            ["Riwayat", History],
          ] as const
        ).map(([name, Icon]) => {
          const label = String(name);
          return (
            <button
              key={label}
              aria-pressed={tab === label}
              onClick={() => setTab(label)}
            >
              <Icon size={17} />
              {label}
            </button>
          );
        })}
      </nav>
      <div className="pp-board-body">
        <div className="pp-between">
          <small>Poli {session.poli} · 9 November 2026</small>
          <span className="pp-live">{example ? "Data sintesis" : "Live"}</span>
        </div>
        <h3>{session.dokter}</h3>
        {tab === "Jadwal" && (
          <>
            <div className="pp-board-grid">
              <div>
                <small>Perkiraan mulai</small>
                <b className="pp-clock">
                  {session.status === "batal"
                    ? "Batal"
                    : session.prediksi_mulai}
                </b>
                <small>
                  Rentang {session.rentang} · {session.konfirmasi_dokter}
                </small>
              </div>
              <div>
                <small>Antrean per jam</small>
                <div className="pp-bars">
                  {groups.map((n, i) => (
                    <div key={i}>
                      <i style={{ height: 8 + n * 4 }} title={n + " pasien"} />
                      <small>{10 + i}.00</small>
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <small>Status antrean</small>
                <div
                  className="pp-donut"
                  style={{
                    background: `conic-gradient(#2f66e0 ${(100 * summary.konfirmasi_hadir) / session.pasien}%, #e3eaf6 0)`,
                  }}
                >
                  <b>{summary.konfirmasi_hadir}</b>
                </div>
                <small>Konfirmasi hadir</small>
              </div>
            </div>
            <strong>{patient.nama}</strong>
            <p>
              Dari lokasi Anda · perjalanan 9 menit + buffer 5 menit + parkir 10
              menit → saran berangkat {patient.saran_berangkat}
            </p>
          </>
        )}
        {tab === "Antrean" ? (
          <table>
            <caption>Antrean sesi</caption>
            <tbody>
              {data.antrean_rina.map((p) => (
                <tr key={p.kode_booking}>
                  <td>{p.antrean}</td>
                  <td>{p.nama}</td>
                  <td>{p.jam_datang}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <table>
            <caption>Aktivitas terbaru</caption>
            <tbody>
              {data.administrasi.timeline
                .slice(tab === "Jadwal" ? -2 : 0)
                .reverse()
                .map((event, i) => (
                  <tr key={i}>
                    <td>{event.jam}</td>
                    <td>{event.judul}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

export function Demo({ home }: { home: boolean }) {
  const { baseline, session, patient, apply, setFields, commit } = useVisit();
  const originalSession = baseline.sesi.find((s) => s.id === session.id)!;
  const [web, setWeb] = useState(false);
  const [location, setLocation] = useState(9);
  const [used, setUsed] = useState(false);
  function reset() {
    apply("Pulihkan jadwal awal", (prev) => ({
      ...prev,
      sesi: prev.sesi.map((s) => (s.id === session.id ? originalSession : s)),
      antrean_rina: baseline.antrean_rina,
      administrasi: {
        ...prev.administrasi,
        timeline: prev.administrasi.timeline.filter(
          (event) =>
            !event.judul.startsWith(session.dokter + ":") ||
            baseline.administrasi.timeline.includes(event),
        ),
      },
    }));
    setFields((prev) => ({
      ...prev,
      "chat-s-pd-rina": [],
      "chat-KD-4812": [],
    }));
    setWeb(false);
    setUsed(false);
    setLocation(9);
  }
  return (
    <>
      <div className="pp-demo-layout">
        <div>
          <h3>{home ? "WhatsApp dokter" : "01 / WhatsApp dokter"}</h3>
          <PhoneFrame>
            <Chat doctor landing={home} />
          </PhoneFrame>
        </div>
        <div>
          <h3>{home ? "" : "02 / "}{web ? "Tampilan pasien" : "WhatsApp pasien"}</h3>
          <PhoneFrame>
            {web && home ? (
              <>
                <PatientPortal
                  key={patient.jam_datang}
                  patient={patient}
                  cancelled={session.status === "batal"}
                />
                <button className="pp-link" onClick={() => setWeb(false)}>
                  Kembali ke WhatsApp
                </button>
              </>
            ) : web ? (
              <div className="pp-visit">
                <small>Jam datang saya</small>
                <h3>{patient.nama}</h3>
                <p>
                  Antrean {patient.antrean} · {patient.kode_booking}
                </p>
                <p>Slot awal {patient.slot_awal}</p>
                <hr />
                <label>
                  Nama pasien
                  <input defaultValue={patient.nama} />
                </label>
                <LocationSelect value={location} change={setLocation} />
                <button className="pp-btn" onClick={() => setUsed(true)}>
                  Gunakan lokasi Anda
                </button>
                {used && (
                  <p role="status">
                    Dari lokasi Anda: perjalanan {location} menit + buffer 5
                    menit + parkir 10 menit
                    <br />
                    Saran berangkat{" "}
                    <b>{clock(menit(patient.jam_datang) - location - 15)}</b>
                  </p>
                )}
                <p>
                  Tiba {patient.jam_datang} · Dipanggil{" "}
                  {patient.perkiraan_dipanggil}
                </p>
                <Link href="/k/KD-4812">Buka halaman kunjungan</Link>
                <button onClick={() => setWeb(false)}>
                  Kembali ke WhatsApp
                </button>
              </div>
            ) : (
              <Chat doctor={false} onOpenPatient={() => setWeb(true)} />
            )}
          </PhoneFrame>
        </div>
        <div className="pp-console">
          <h3>{home ? "Dashboard petugas" : "03 / Ruang petugas"}</h3>
          <Board example={home} />
          <button
            className="pp-btn"
            disabled={
              session.status === "batal" ||
              session.prediksi_mulai !== originalSession.prediksi_mulai
            }
            onClick={() => persistent
              ? void commit('/demo/dokter/'+session.id+'/balasan', {tombol:'ubah_jam',menit:30,prediksi_mulai:session.prediksi_mulai})
              : apply(session.dokter + ": Mulai diperbarui", (prev) =>
                updateDoctorSession(
                  prev,
                  session,
                  "Jam mulai diperbarui",
                  30,
                  prev.snapshot,
                ),
              )
            }
          >
            Coba ubah jam dokter +30 menit
          </button>
          {!persistent && <button className="pp-link" onClick={reset}>
            Kembalikan ke 10.15
          </button>}
        </div>
      </div>
      <div className="pp-actions">
        {home ? (
          <Link href="/jadwal">Lihat jadwal dokter</Link>
        ) : (
          <Link href="/">Buka aplikasi lengkap</Link>
        )}
        <Link className="pp-btn" href="/masuk">
          Masuk sebagai petugas/admin
        </Link>
      </div>
    </>
  );
}

export function Calculator() {
  const { data } = useVisit();
  const [ahead, setAhead] = useState(11);
  const [location, setLocation] = useState(9);
  const queue = data.antrean_rina;
  const visit = queue[ahead];
  const call = menit(visit.perkiraan_dipanggil);
  return (
    <div className="pp-calc">
      <div>
        <label>
          Pasien di depan saya <b>{ahead}</b>
          <input
            type="range"
            min="0"
            max="20"
            value={ahead}
            onChange={(e) => setAhead(+e.target.value)}
          />
        </label>
        <LocationSelect value={location} change={setLocation} />
        <div className="pp-dots" aria-hidden>
          {Array.from({ length: 20 }, (_, i) => (
            <i key={i} data-on={i < ahead} />
          ))}
        </div>
      </div>
      <div aria-live="polite">
        <Clock3 />
        <small>Perkiraan dipanggil</small>
        <b>{clock(call)}</b>
        <small>Saran berangkat</small>
        <b>{clock(menit(visit.jam_datang) - location - 15)}</b>
      </div>
      <p>
        Jam datang − waktu tempuh dari lokasi Anda − buffer 5 menit − parkir 10
        menit = saran berangkat
      </p>
      <p>
        Perkiraan menggunakan antrean data sintesis dan waktu tempuh yang Anda pilih. Untuk menghitung rute dari lokasi Anda, buka portal pasien.
      </p>
    </div>
  );
}
