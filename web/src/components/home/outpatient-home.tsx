"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import {
  Activity,
  ArrowUpRight,
  BellRing,
  CalendarDays,
  Check,
  Clock3,
  MapPin,
  MessageCircle,
  Menu,
} from "lucide-react";
import { motion, useMotionValueEvent, useScroll } from "motion/react";
import { LogoSymbol, LogoWordmark } from "@/components/logo";
import { PillNav } from "@/components/ui/pill-nav";
import { useSnapshot } from "@/lib/api/resource";
import { VisitTools } from "@/components/landing/landing-page";
import { Chat } from "@/components/phone-notifications";
import { PhoneFrame } from "@/components/phone-frame";
import { PatientPortal } from "./patient-portal";
import { ClinicIntro } from "./clinic-intro";
import { VisitStage } from "./visit-stage";
import "./outpatient-home.css";

const chapters = [
  ["Tentang", "#tentang"],
  ["Cara kerja", "#cara-kerja"],
  ["Prinsip", "#prinsip"],
  ["Tujuan", "#tujuan"],
] as const;
const rail = [["Beranda", "#beranda"], ...chapters] as const;
const workflow = [
  [
    "Jadwal poli",
    "Mulai dari sesi hari ini.",
    "Petugas melihat jadwal resmi, jumlah pasien, dan sinyal perubahan sebelum poli dibuka.",
    CalendarDays,
  ],
  [
    "Prediksi",
    "Perkirakan jam mulai.",
    "Riwayat dan aktivitas dokter menghasilkan perkiraan beserta rentang waktunya.",
    Activity,
  ],
  [
    "Konfirmasi",
    "Dokter cukup mengetuk.",
    "Dokter dapat menyetujui perkiraan, mengubah jam mulai, atau membatalkan praktik lewat WhatsApp.",
    MessageCircle,
  ],
  [
    "Keberangkatan",
    "Berangkat dari lokasi Anda.",
    "Pasien mengetuk Hadir, membuka tautan kunjungan, lalu memilih lokasi untuk menghitung waktu berangkat.",
    MapPin,
  ],
  [
    "Portal pasien",
    "Temukan waktu terbaik untuk berangkat.",
    "Buka portal di ponsel, lalu izinkan akses lokasi. Lihat jarak ke poli, waktu tempuh, dan jam berangkat yang disesuaikan untuk Anda.",
    MapPin,
  ],
  [
    "Tindak lanjut",
    "Petugas tahu siapa yang perlu dibantu.",
    "Balasan pasien dan permintaan jadwal ulang masuk ke ruang kerja petugas.",
    BellRing,
  ],
] as const;
const principles = [
  [
    "Prediksi dengan rentang",
    "Dokter dan petugas dapat melihat seberapa pasti perkiraan jam mulai.",
  ],
  [
    "Konfirmasi oleh dokter",
    "Keputusan perubahan jadwal tetap ada pada dokter dan petugas poli.",
  ],
  [
    "Lokasi atas izin pasien",
    "Waktu tempuh dihitung setelah pasien memilih untuk menggunakan lokasinya.",
  ],
] as const;

const compactQuery =
  "(max-width: 760px), (max-height: 590px), (prefers-reduced-motion: reduce)";
function watchLayout(notify: () => void) {
  const media = window.matchMedia(compactQuery);
  media.addEventListener("change", notify);
  return () => media.removeEventListener("change", notify);
}

function useChapterSteps(count: number) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end end"],
  });
  const [step, setStep] = useState(0);
  const compact = useSyncExternalStore(
    watchLayout,
    () => matchMedia(compactQuery).matches,
    () => false,
  );
  useMotionValueEvent(scrollYProgress, "change", (v) =>
    setStep(Math.max(0, Math.min(count - 1, Math.floor(v * count)))),
  );
  return { ref, compact, step };
}

const about = [
  [
    "Papan jadwal hanya memberi tahu jam praktik.",
    "Kalau dokter terlambat, pasien perlu tahu kapan harus berangkat. Jadwal resmi saja belum menjawab pertanyaan itu.",
  ],
  [
    "Satu perubahan terasa di seluruh antrean.",
    "Petugas mengecek sesi, menghubungi pasien, lalu menelusuri siapa yang belum menerima kabar.",
  ],
  [
    "Setiap pasien mendapat jam datang pribadi.",
    "KapanDok menghubungkan konfirmasi dokter dengan antrean dan waktu tempuh dari lokasi pasien.",
  ],
];
function Workflow() {
  const data = useSnapshot(),
    session = data.sesi.find((s) => s.id === "s-pd-rina")!,
    visit = data.antrean_rina.find((p) => p.kode_booking === "KD-4812")!;
  const { ref, compact, step } = useChapterSteps(workflow.length);
  const previews = [
    [
      ["Poli", session.poli],
      ["Jadwal resmi", session.jadwal],
      ["Pasien terdaftar", String(session.pasien)],
    ],
    [
      ["Perkiraan mulai", session.prediksi_mulai],
      ["Rentang waktu", session.rentang],
      ["Sesi dokter", session.dokter],
    ],
    [
      ["Dokter", session.dokter],
      ["Konfirmasi", session.konfirmasi_dokter],
      ["Jam mulai", session.prediksi_mulai],
    ],
    [
      ["Saran berangkat", visit.saran_berangkat],
      ["Tiba di poli", visit.jam_datang],
      ["Perkiraan dipanggil", visit.perkiraan_dipanggil],
    ],
    [],
    [
      ["Antrean", String(visit.antrean)],
      ["Pasien", visit.nama],
      ["Status pesan", visit.status_pesan.replaceAll("_", " ")],
    ],
  ];
  function jump(index: number) {
    const node = ref.current;
    if (compact) {
      node
        ?.querySelectorAll<HTMLElement>(".step-spread")
        [index]?.scrollIntoView({ block: "start" });
      return;
    }
    if (node)
      window.scrollTo({
        top:
          window.scrollY +
          node.getBoundingClientRect().top +
          ((index + 0.25) / workflow.length) *
            (node.offsetHeight - window.innerHeight),
        behavior: "instant",
      });
  }
  return (
    <section id="cara-kerja" ref={ref} className="work-story">
      <div className="story-pin">
        <small className="chapter-tag">Cara kerja</small>
        {workflow.map(
          ([label, title, body, Icon], i) =>
            (compact || i === step) && (
              <motion.article
                key={label}
                className="step-spread"
                initial={
                  compact ? false : { opacity: 0, y: 40, filter: "blur(4px)" }
                }
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                transition={{
                  duration: 0.8,
                  ease: [0.22, 1, 0.36, 1],
                  y: { duration: 1.2, ease: [0.22, 1, 0.36, 1] },
                }}
              >
                <div>
                  <span className="step-index">
                    0{i + 1} / 0{workflow.length}
                  </span>
                  <h2>{title}</h2>
                  <p>{body}</p>
                </div>
                {i >= 2 && i <= 4 ? (
                  <div className="workflow-phone" aria-label={label}>
                    <PhoneFrame>
                      {i === 4 ? (
                        <PatientPortal
                          key={visit.jam_datang}
                          patient={visit}
                          cancelled={session.status === "batal"}
                        />
                      ) : (
                        <Chat
                          doctor={i === 2}
                          onOpenPatient={i === 3 ? () => jump(4) : undefined}
                        />
                      )}
                    </PhoneFrame>
                  </div>
                ) : (
                  <div className="workflow-proof">
                    <div>
                      <Icon size={19} />
                      <strong>{label}</strong>
                    </div>
                    <dl>
                      {previews[i].map(([field, value]) => (
                        <div key={field}>
                          <dt>{field}</dt>
                          <dd>{value}</dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                )}
              </motion.article>
            ),
        )}
        {!compact && (
          <nav aria-label="Langkah cara kerja" className="step-switch">
            {workflow.map(([label], i) => (
              <button
                key={label}
                aria-current={step === i ? "step" : undefined}
                onClick={() => jump(i)}
              >
                0{i + 1}
                <span>{label}</span>
              </button>
            ))}
          </nav>
        )}
      </div>
    </section>
  );
}

function ChapterHeader({ current }: { current: string }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const navigation = [
    ...chapters,
    ["Alur kunjungan", "#demo"],
    ["Jadwal dokter", "/jadwal"],
  ] as const;
  return (
    <header
      className="clinic-header"
      data-dark={["beranda", "prinsip"].includes(current)}
    >
      <Link className="clinic-brand" href="#beranda" aria-label="KapanDok">
        <LogoSymbol />
        <LogoWordmark />
      </Link>
      <PillNav items={navigation} />
      <div>
        <Link href="/masuk">Masuk</Link>
        <Link className="booking-cta" href="/cek">
          Kode booking <ArrowUpRight size={16} />
        </Link>
        <button
          type="button"
          className="chapter-toggle"
          ref={toggle}
          aria-label="Menu beranda"
          aria-controls="mobile-chapters"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen(!menuOpen)}
          onKeyDown={(event) => {
            if (event.key === "Escape") setMenuOpen(false);
          }}
        >
          <Menu size={20} />
        </button>
      </div>
      <nav
        id="mobile-chapters"
        hidden={!menuOpen}
        aria-label="Navigasi beranda"
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            setMenuOpen(false);
            toggle.current?.focus();
          }
        }}
      >
        {navigation.map(([label, href]) => (
          <Link key={href} href={href} onClick={() => setMenuOpen(false)}>
            {label}
          </Link>
        ))}
      </nav>
    </header>
  );
}

function AboutVisit() {
  const { ref, compact, step } = useChapterSteps(3);
  const data = useSnapshot(),
    visit = data.antrean_rina.find((p) => p.kode_booking === "KD-4812")!;
  return (
    <section ref={ref} id="tentang" className="clinic-about">
      <div className="about-scene">
        <div className="about-slip slip-one">
          <CalendarDays />
          <small>Jadwal praktik</small>
          <b>09.00</b>
        </div>
        <div className="about-slip slip-two">
          <MapPin />
          <small>Berangkat</small>
          <b>{visit.saran_berangkat}</b>
        </div>
        <div className="about-copy">
          <small className="chapter-tag">Tentang KapanDok</small>
          {about.map(
            ([title, body], i) =>
              (compact || step === i) && (
                <motion.div
                  key={title}
                  initial={
                    compact ? false : { opacity: 0, y: 36, filter: "blur(4px)" }
                  }
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                >
                  <h2>{title}</h2>
                  <p>{body}</p>
                </motion.div>
              ),
          )}
        </div>
        <div className="about-slip slip-three">
          <Clock3 />
          <small>Jam datang</small>
          <b>{visit.jam_datang}</b>
        </div>
        <div className="about-slip slip-four">
          <Check />
          <small>Antrean {visit.antrean}</small>
          <b>{visit.perkiraan_dipanggil}</b>
        </div>
      </div>
    </section>
  );
}

export function OutpatientHome() {
  const [current, setCurrent] = useState("beranda");
  useEffect(() => {
    const ids = [...rail.map(([, href]) => href.slice(1)), "demo"];
    const elements = ids
      .map((id) => document.getElementById(id))
      .filter((e) => e !== null);
    let raf = 0;
    const update = () => {
      raf = 0;
      const active = elements
        .filter((e) => e.getBoundingClientRect().top <= 95)
        .at(-1);
      setCurrent(active?.id ?? "beranda");
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);
  return (
    <main className="pp clinic-home">
      <ClinicIntro />
      <a className="skip-link" href="#tentang">
        Lewati pembuka
      </a>
      <ChapterHeader current={current} />
      {current !== "demo" && (
        <nav
          className="chapter-rail"
          aria-label="Bab beranda"
          data-dark={["beranda", "prinsip"].includes(current)}
        >
          {rail.map(([label, href]) => (
            <a
              key={href}
              href={href}
              aria-label={label}
              title={label}
              aria-current={href === "#" + current ? "location" : undefined}
            />
          ))}
        </nav>
      )}
      <VisitStage />
      <AboutVisit />
      <Workflow />
      <section id="prinsip" className="clinic-principles">
        <div className="chapter-inner">
          <small className="chapter-tag">Prinsip</small>
          <h2>
            Jam dihitung sistem.
            <br />
            <em>Keputusan tetap pada manusia.</em>
          </h2>
          <div>
            {principles.map(([title, body], i) => (
              <motion.article
                key={title}
                initial={{ opacity: 0, y: 28 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.75, delay: i * 0.09 }}
              >
                <small>0{i + 1}</small>
                <h3>{title}</h3>
                <p>{body}</p>
              </motion.article>
            ))}
          </div>
        </div>
      </section>
      <section id="tujuan" className="clinic-goals">
        <div className="chapter-inner">
          <div>
            <small className="chapter-tag">Tujuan</small>
            <h2>
              Lebih sedikit waktu
              <br />
              <em>di ruang tunggu.</em>
            </h2>
            <p>
              Perbandingan waktu tunggu dengan jadwal tetap dan jam datang
              pribadi, berdasarkan data sintesis.
            </p>
            <a href="#kalkulator">
              Hitung waktu berangkat <ArrowUpRight size={16} />
            </a>
          </div>
          <dl>
            {[
              ["Rerata waktu tunggu", "35,5 → 16,8 menit"],
              ["Pasien menunggu lebih dari 60 menit", "20,2% → 4,6%"],
              ["Cakupan interval prediksi 90%", "93,4%"],
            ].map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
      <VisitTools home />
    </main>
  );
}
