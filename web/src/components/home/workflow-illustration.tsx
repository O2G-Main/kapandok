"use client";

import type { ReactNode } from "react";
import { motion, useReducedMotion, type Variants } from "motion/react";
import { ArrowUpRight, BadgeCheck, BatteryFull, CheckCheck, ChevronLeft, House, Hospital, MapPin, Mic, Paperclip, Phone, Wifi } from "lucide-react";
import { LogoSymbol } from "@/components/logo";
import { PhoneFrame } from "@/components/phone-frame";
import type { Pasien, Sesi } from "@/lib/types";

const reveal: Variants = {
  hidden: { opacity: 0, y: 10 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.35, ease: "easeOut" } },
};

function Bubble({ children, time, outgoing = false }: { children: ReactNode; time: string; outgoing?: boolean }) {
  return <motion.div className={outgoing ? "wa-bubble out" : "wa-bubble"} variants={reveal}>
    {children}
    <time>{time}{outgoing && <CheckCheck aria-hidden="true" />}</time>
  </motion.div>;
}

function ChatScreen({ doctor, session, visit }: { doctor: boolean; session: Sesi; visit: Pasien }) {
  return <div className="wa illustrated-chat">
    <header>
      <ChevronLeft aria-hidden="true" />
      <span className="story-avatar"><LogoSymbol /></span>
      <div><strong>KapanDok <BadgeCheck aria-hidden="true" /></strong><small>WhatsApp Bisnis</small></div>
      <Phone aria-hidden="true" />
    </header>
    <div className="wa-thread">
      <small className="wa-day">Hari ini</small>
      {doctor ? <>
        <Bubble time="08.40">Praktik hari ini diperkirakan mulai <b>{session.prediksi_mulai} WIB</b>, dengan rentang {session.rentang}. Apakah waktunya sesuai?</Bubble>
        <Bubble time="08.41" outgoing><span>Sesuai prediksi</span></Bubble>
        <Bubble time="08.42">Terima kasih, Dok. Jam praktik dikonfirmasi. Pasien akan menerima jadwal terbaru.</Bubble>
      </> : <>
        <Bubble time="08.48">{visit.nama}, praktik diperkirakan mulai {session.prediksi_mulai} WIB.
          <span className="story-departure">Berangkat <b>{visit.saran_berangkat} WIB</b></span>
          Tiba di poli {visit.jam_datang} · Perkiraan dipanggil {visit.perkiraan_dipanggil}.
        </Bubble>
        <Bubble time="08.49" outgoing><span>Hadir</span></Bubble>
        <Bubble time="08.50">Kehadiran Anda tercatat. Lihat rute dan jam kunjungan Anda di portal pasien.
          <span className="story-portal-link">Buka tampilan pasien <ArrowUpRight aria-hidden="true" /></span>
        </Bubble>
      </>}
    </div>
    <div className="story-composer" aria-hidden="true"><Paperclip /><span>Pesan</span><Mic /></div>
  </div>;
}

function PortalScreen({ visit }: { visit: Pasien }) {
  return <div className="illustrated-portal">
    <div className="story-appbar"><LogoSymbol /><b>KapanDok</b></div>
    <motion.div className="story-visit" variants={reveal}>
      <small>Portal pasien · Antrean {visit.antrean}</small>
      <strong>{visit.nama}</strong>
      <small>Kode booking {visit.kode_booking}</small>
    </motion.div>
    <motion.div className="story-journey" variants={reveal}>
      <b><MapPin aria-hidden="true" /> Rute ke poli</b>
      <div className="story-stops"><House aria-hidden="true" /> Rumah <i /><Hospital aria-hidden="true" /> Poli</div>
      <strong>6,7 km · 9 menit</strong>
      <small>Parkir 10 menit + cadangan 5 menit</small>
    </motion.div>
    <motion.div className="story-arrival" variants={reveal}>
      <small>Saran berangkat</small><strong>{visit.saran_berangkat} <span>WIB</span></strong>
      <dl>
        <div><dt>Tiba di poli</dt><dd>{visit.jam_datang}</dd></div>
        <div><dt>Perkiraan dipanggil</dt><dd>{visit.perkiraan_dipanggil}</dd></div>
      </dl>
    </motion.div>
  </div>;
}

export function WorkflowIllustration({ scene, session, visit }: {
  scene: "doctor" | "patient" | "route";
  session: Sesi;
  visit: Pasien;
}) {
  const reduce = useReducedMotion();
  const route = scene === "route";
  const doctor = scene === "doctor";
  return (
    <motion.figure className="workflow-illustration" data-screen={scene}
      aria-label={route ? "Perjalanan pasien ke poli" : doctor ? "Konfirmasi dokter lewat WhatsApp" : "Jam kunjungan pribadi lewat WhatsApp"}
      initial={reduce ? false : "hidden"} whileInView="visible" viewport={{ once: true, amount: 0.25 }}
      variants={{ visible: { transition: { staggerChildren: 0.4 } } }}>
      <PhoneFrame>
        <div className="story-handset">
          <div className="story-statusbar" aria-hidden="true"><b>08.50</b><i /><span><Wifi /><BatteryFull /></span></div>
          {route ? <PortalScreen visit={visit} /> : <ChatScreen doctor={doctor} session={session} visit={visit} />}
        </div>
      </PhoneFrame>
    </motion.figure>
  );
}
