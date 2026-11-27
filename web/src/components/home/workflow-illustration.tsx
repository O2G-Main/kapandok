"use client";

import { motion, useReducedMotion, type Variants } from "motion/react";
import { CheckCheck, House, Hospital, MapPin, MessageCircle } from "lucide-react";
import { LogoSymbol } from "@/components/logo";
import type { Pasien, Sesi } from "@/lib/types";

const reveal: Variants = {
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: "easeOut" } },
};

export function WorkflowIllustration({ scene, session, visit }: {
  scene: "doctor" | "patient" | "route";
  session: Sesi;
  visit: Pasien;
}) {
  const reduce = useReducedMotion();
  const doctor = scene === "doctor";
  const route = scene === "route";

  return (
    <motion.figure className="workflow-illustration"
      aria-label={route ? "Perjalanan pasien ke poli" : doctor ? "Konfirmasi dokter lewat WhatsApp" : "Jam kunjungan pribadi lewat WhatsApp"}
      initial={reduce ? false : "hidden"} whileInView="visible" viewport={{ once: true, amount: 0.25 }}
      variants={{ visible: { transition: { staggerChildren: 0.32 } } }}>
      <motion.div className="story-ticket" variants={reveal}>
        <div className="story-sender">
          {route ? <MapPin aria-hidden="true" /> : <LogoSymbol className="story-symbol" />}
          {route ? "Rute ke poli" : "KapanDok"}
        </div>
        <span className="story-time-label">{route ? "Waktu perjalanan" : doctor ? "Perkiraan mulai praktik" : "Saran berangkat"}</span>
        <strong className="story-time">{route ? "9" : doctor ? session.prediksi_mulai : visit.saran_berangkat}
          <small>{route ? "menit" : "WIB"}</small>
        </strong>
        <div className="story-ticket-foot">
          {route ? <><House aria-hidden="true" /> Rumah <span className="story-route-line" /><Hospital aria-hidden="true" /> Poli</>
            : doctor ? <>Rentang {session.rentang} WIB</> : <>Tiba di poli {visit.jam_datang} · Dipanggil {visit.perkiraan_dipanggil}</>}
        </div>
      </motion.div>
      <motion.div className="story-receipt" variants={reveal}>
        {route ? <MapPin aria-hidden="true" /> : <MessageCircle aria-hidden="true" />}
        <span><small>{route ? "Saran berangkat" : doctor ? "Balasan dokter" : "Balasan pasien"}</small>
          <strong>{route ? visit.saran_berangkat + " WIB" : doctor ? "Sesuai prediksi" : "Hadir"}</strong></span>
        {!route && <CheckCheck aria-hidden="true" />}
      </motion.div>
      <motion.figcaption variants={reveal}>{route ? "Termasuk 10 menit parkir dan 5 menit cadangan."
        : doctor ? "Jam praktik dikonfirmasi." : "Kehadiran tercatat. Portal kunjungan siap dibuka."}</motion.figcaption>
    </motion.figure>
  );
}
