"use client";

import Link from "next/link";
import { ArrowUpRight, CalendarDays, Check, Clock3 } from "lucide-react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";
import { useRef, type PointerEvent } from "react";
import { LogoSymbol } from "@/components/logo";
import { useSnapshot } from "@/lib/api/resource";

function smoothPhase(value: number, start: number, end: number) {
  const t = Math.max(0, Math.min(1, (value - start) / (end - start)));
  return t * t * (3 - 2 * t);
}

function AppointmentTicket() {
  const data = useSnapshot();
  const doctor = data.sesi.find((s) => s.id === "s-pd-rina")!;
  const visit = data.antrean_rina.find((p) => p.kode_booking === "KD-4812")!;
  return (
    <article
      className="visit-ticket"
      aria-label="Jadwal kunjungan Ibu Sri Wahyuni"
    >
      <div className="ticket-top">
        <span>
          <LogoSymbol /> KapanDok
        </span>
        <CalendarDays size={15} />
      </div>
      <div className="ticket-body">
        <small>Poli {doctor.poli}</small>
        <strong>{doctor.dokter}</strong>
        <div className="ticket-time">
          <div>
            <small>Perkiraan mulai</small>
            <b data-start-time>
              {doctor.status === "batal" ? "Batal" : doctor.prediksi_mulai}
            </b>
          </div>
          <span>
            <Check size={13} />{" "}
            {doctor.status === "batal" ? "Dibatalkan" : "Konfirmasi dokter"}
          </span>
        </div>
        <small>Rentang {doctor.rentang} WIB</small>
      </div>
      <div className="ticket-stub">
        <div>
          <small>Antrean {visit.antrean}</small>
          <b>{visit.nama}</b>
        </div>
        <div>
          <small>Berangkat</small>
          <b>{visit.saran_berangkat}</b>
        </div>
      </div>
    </article>
  );
}

export function VisitStage() {
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end end"],
  });
  const phase = useTransform(scrollYProgress, (p) => smoothPhase(p, 0.04, 0.3));
  const scale = useTransform(phase, (z) => 1 + 0.45 * z);
  const opacity = useTransform(phase, (z) => Math.max(0, 1 - 1.1 * z));
  const filter = useTransform(phase, (z) => `blur(${6 * z * z}px)`);
  const topY = useTransform(phase, (z) => `${-9 * z}vh`);
  const bottomY = useTransform(phase, (z) => `${9 * z}vh`);
  const reveal = useTransform(
    scrollYProgress,
    (p) =>
      Math.max(0, Math.min(1, (p - 0.22) / 0.1)) *
      Math.max(0, 1 - 1.3 * smoothPhase(p, 0.8, 0.98)),
  );
  const glow = useTransform(scrollYProgress, (p) => smoothPhase(p, 0.1, 0.32));
  const orbScale = useTransform(
    scrollYProgress,
    (p) =>
      0.08 + 0.92 * smoothPhase(p, 0.1, 0.32) + 3.2 * smoothPhase(p, 0.8, 0.98),
  );
  const leadY = useTransform(
    scrollYProgress,
    (p) => 16 * (1 - smoothPhase(p, 0.22, 0.32)),
  );
  const driftX = useMotionValue(0),
    driftY = useMotionValue(0);
  function point(event: PointerEvent<HTMLDivElement>) {
    if (reduced || event.pointerType !== "mouse") return;
    const box = event.currentTarget.getBoundingClientRect();
    driftX.set(((event.clientX - box.left) / box.width - 0.5) * 24);
    driftY.set(((event.clientY - box.top) / box.height - 0.5) * 16);
  }
  return (
    <section
      id="beranda"
      className="visit-stage"
      ref={ref}
      aria-labelledby="home-title"
    >
      <div
        className="visit-stage-pin"
        onPointerMove={point}
        onPointerLeave={() => {
          driftX.set(0);
          driftY.set(0);
        }}
      >
        <motion.div
          aria-hidden
          className="visit-orb"
          style={{ opacity: glow, scale: orbScale }}
        />
        <motion.div
          className="visit-frame"
          style={reduced ? undefined : { opacity, scale, filter }}
        >
          <div className="clinic-room" aria-hidden>
            <div className="clinic-lights">
              <i />
              <i />
              <i />
            </div>
            <div className="clinic-wall" />
          </div>
          <h1 id="home-title">
            <motion.span className="stage-title-top" style={{ y: topY }}>
              Jam praktik berubah.
            </motion.span>
            <motion.span className="stage-title-bottom" style={{ y: bottomY }}>
              Anda tahu <em>kapan berangkat.</em>
            </motion.span>
          </h1>
          <div className="visit-display">
            <span aria-hidden className="visit-bracket">
              (
            </span>
            <motion.div style={{ x: driftX, y: driftY }}>
              <motion.div
                className="ticket-float"
                initial={reduced ? false : { rotate: -4, y: -6 }}
                animate={
                  reduced
                    ? { rotate: 0, y: 0 }
                    : { rotate: [-4, -2.5], y: [-6, 6] }
                }
                transition={{
                  duration: 9,
                  ease: "easeInOut",
                  repeat: Infinity,
                  repeatType: "reverse",
                }}
              >
                <AppointmentTicket />
              </motion.div>
            </motion.div>
            <span aria-hidden className="visit-bracket">
              )
            </span>
          </div>
          <span className="stage-note left">
            <Clock3 size={14} /> Koordinasi jadwal
            <br />
            rawat jalan
          </span>
          <span className="stage-note right">
            Untuk pasien dan
            <br />
            petugas poli
          </span>
          <p className="stage-caption">
            Jadwal dari poli. Konfirmasi dari dokter. Jam datang untuk Anda.
          </p>
        </motion.div>
        <motion.div
          className="stage-lead"
          style={{ opacity: reveal, y: leadY }}
        >
          <small>KapanDok untuk rawat jalan</small>
          <h2>
            Satu perubahan jam dokter,
            <br />
            <em>satu kabar untuk setiap pasien.</em>
          </h2>
          <p>
            Petugas memantau sesi. Dokter mengonfirmasi lewat WhatsApp. Pasien
            tahu kapan perlu berangkat.
          </p>
        </motion.div>
      </div>
      <div className="stage-actions">
        <Link href="/jadwal">
          Lihat jadwal dokter <ArrowUpRight size={15} />
        </Link>
        <a href="#book">Untuk petugas poli</a>
      </div>
    </section>
  );
}
