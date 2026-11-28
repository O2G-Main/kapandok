"use client";
import Link from "next/link";
import { useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
} from "motion/react";
import {
  ArrowUpRight,
  BadgeCheck,
  CheckCheck,
  MessageCircle,
  Plus,
} from "lucide-react";
import { LogoSymbol, LogoWordmark } from "@/components/logo";
import { NumberTicker } from "@/components/ui/number-ticker";
import { PhoneFrame } from "@/components/phone-frame";
import { Board, Calculator, Demo } from "./demo";
import { Entrance, easeOut as ease } from "@/components/ui/entrance";
import BlurText from "@/components/ui/BlurText";
import { PillNav } from "@/components/ui/pill-nav";
import { useSessionField } from "@/lib/api/resource";
import {
  ProductFooter,
  StaffDemoButton,
} from "@/components/home/product-footer";
import "./landing.css";

const steps = [
  [
    "Prediksi jam mulai.",
    "Sistem memperkirakan jam berapa dokter benar-benar mulai praktik, lengkap dengan rentangnya. Bukan satu angka kaku, tapi perkiraan yang bisa dipertanggungjawabkan.",
  ],
  [
    "Konfirmasi dokter lewat WhatsApp.",
    "Dokter menerima pesan WhatsApp pagi hari dan cukup mengetuk satu tombol: Sesuai prediksi, Ubah jam mulai (+15/+30/+60), atau Batal praktik. Sekali ketuk, selesai. Dokter tidak perlu membuka aplikasi.",
  ],
  [
    "Pasien tahu kapan berangkat dari lokasinya sendiri.",
    "Pasien membuka WhatsApp dulu. Di sana ia mengetuk Hadir (atau Jadwal ulang bila tidak bisa datang). Dari ketukan Hadir, pasien diarahkan membuka tautan web ke tampilan pasien, mengisi detailnya, lalu mengetuk Gunakan lokasi Anda. Barulah jam datangnya disesuaikan lebih akurat dari lokasinya. Saran berangkat dihitung dari lokasi pasien itu sendiri: waktu tempuh dari lokasinya ke RS, ditambah buffer, ditambah waktu parkir. Pasien yang rumahnya 9 menit dari RS disarankan berangkat 10.51; pasien yang lebih jauh disarankan berangkat lebih awal. Kalau ada perubahan, semua dihitung ulang dan pasien langsung menerima pesan baru.",
  ],
];
const faqs = [
  [
    "Bagaimana cara pasien mendaftar?",
    "Daftar melalui loket atau kanal pendaftaran rumah sakit. Setelah mendapat kode booking, pasien dapat membuka rincian kunjungannya.",
  ],
  [
    "Apakah pasien harus memasang aplikasi?",
    "Cukup gunakan WhatsApp dan peramban di ponsel.",
  ],
  [
    "Bagaimana kalau dokter membatalkan praktik?",
    "Pasien melihat pemberitahuan pembatalan dan dapat memilih slot pengganti.",
  ],
  [
    "Bagaimana kalau pasien jadwal ulang?",
    "Ketuk Jadwal ulang di chat, lalu buka pilihan slot pengganti.",
  ],
  [
    "Apakah data saya aman?",
    "Demo memakai data sintesis. Gunakan detail contoh saat mencoba formulir.",
  ],
  [
    "Apakah ini memakai data RS asli?",
    "Seluruh contoh jadwal, antrean, dan hasil evaluasi di halaman ini memakai data sintesis.",
  ],
  [
    "Bagaimana kalau dokter tidak membalas konfirmasi?",
    "Dokter mendapat satu pengingat. Setelah batas waktu berikutnya, petugas menindaklanjuti sesi yang belum dikonfirmasi.",
  ],
  [
    "Apakah petugas bisa mengubah jadwal manual?",
    "Bisa. Buka detail sesi di ruang petugas lalu pilih Ubah jam mulai.",
  ],
  [
    "Bagaimana cara saya memberi tahu lokasi saya?",
    "Ketuk Hadir di WhatsApp, buka tautan ke tampilan pasien, isi detailnya, lalu ketuk “Gunakan lokasi Anda”. Lokasi hanya dipakai untuk menghitung waktu tempuh, dan hanya dipakai bila Anda mengetuk tombol itu.",
  ],
  [
    "Bagaimana saran berangkat dihitung dari lokasi saya?",
    "Kurangi jam datang dengan durasi perjalanan, cadangan 5 menit, dan parkir 10 menit.",
  ],
  [
    "Kapan KapanDok bisa dipakai di poli saya?",
    "Tim perlu menyepakati jadwal uji coba dan kesiapan integrasi dengan poli Anda.",
  ],
];
const pitchNav = [
  ["Masalah", "#masalah"],
  ["Cara Kerja", "#cara-kerja"],
  ["Demo", "#demo"],
  ["Data sintesis", "#kalkulator"],
  ["FAQ", "#faq"],
] as const;

function AccentTitle({ text }: { text: string }) {
  const lastSpace = text.lastIndexOf(" ");
  return (
    <h2>
      {text.slice(0, lastSpace + 1)}
      <em>{text.slice(lastSpace + 1)}</em>
    </h2>
  );
}

function Section({
  id,
  eyebrow,
  title,
  children,
}: {
  id: string;
  eyebrow: string;
  title: string;
  children: ReactNode;
}) {
  const reduced = useReducedMotion();
  return (
    <motion.section
      className="pp-section"
      id={id}
      initial={reduced ? false : { opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: "some" }}
      transition={{ duration: reduced ? 0 : 0.65, ease }}
    >
      <small className="pp-eye">{eyebrow}</small>
      <AccentTitle text={title} />
      {children}
    </motion.section>
  );
}

function subscribeLayout(callback: () => void) {
  const query = window.matchMedia(
    "(max-width:900px), (prefers-reduced-motion: reduce)",
  );
  query.addEventListener("change", callback);
  return () => query.removeEventListener("change", callback);
}

function Features() {
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const [step, setStep] = useState(0);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end end"],
  });
  useMotionValueEvent(scrollYProgress, "change", (p) =>
    setStep(Math.min(2, Math.floor(p * 3))),
  );
  const compact = useSyncExternalStore(
    subscribeLayout,
    () =>
      window.matchMedia("(max-width:900px), (prefers-reduced-motion: reduce)")
        .matches,
    () => false,
  );
  const stacked = compact;
  const articles = stacked ? steps : [steps[step]];
  return (
    <section id="cara-kerja" ref={ref} className="pp-features">
      <div className="pp-pinned">
        <div className="pp-step-card">
          <PhoneFrame>
            <div className="pp-mini">
              <strong>
                <MessageCircle /> KapanDok <BadgeCheck />
              </strong>
              <small>Hari ini</small>
              <p>Praktik dr. Rina diperkirakan mulai 10.15.</p>
              {(stacked || step >= 1) && (
                <p>
                  Sesuai prediksi <CheckCheck />
                </p>
              )}
              {(stacked || step === 2) && (
                <p>
                  Ibu Sri, berangkat pukul 10.51 untuk tiba di poli pukul 11.15.
                </p>
              )}
            </div>
          </PhoneFrame>
          <div className="pp-between">
            <b>{stacked ? 3 : step + 1} dari 3 langkah siap</b>
            <span>0{stacked ? 3 : step + 1}/03</span>
          </div>
          <progress max="3" value={stacked ? 3 : step + 1} />
        </div>
        <div>
          <small className="pp-eye">CARA KERJA</small>
          {articles.map(([title, body], i) => (
            <motion.article
              key={title}
              initial={reduced ? false : { opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: reduced ? 0 : 0.4 }}
            >
              <small>0{stacked ? i + 1 : step + 1} / 03</small>
              <AccentTitle text={title} />
              <p>{body}</p>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}

function RequestForm({ compact = false }: { compact?: boolean }) {
  const [done, setDone] = useState(false);
  return (
    <form
      className="pp-form"
      onSubmit={(event) => {
        event.preventDefault();
        setDone(true);
      }}
    >
      {!compact && (
        <>
          <label>
            Nama
            <input required />
          </label>
          <label>
            Nama poli/RS
            <input required />
          </label>
        </>
      )}
      <label>
        {compact ? "Masukkan nomor WhatsApp" : "Nomor WhatsApp"}
        <input type="tel" required placeholder="08…" />
      </label>
      <small>Formulir contoh. Isian hanya digunakan selama demo ini.</small>
      <button className="pp-btn">{compact ? "Book demo" : "Minta demo"}</button>
      {done && (
        <p role="status">
          Terima kasih, tim KapanDok akan menghubungi Anda lewat WhatsApp.
        </p>
      )}
    </form>
  );
}

export function LandingPage() {
  return (
    <main className="pp" id="pitch-top">
      <a className="skip-link" href="#konten">
        Lewati navigasi
      </a>
      <header className="pp-nav">
        <Link href="#pitch-top" className="pp-brand" aria-label="KapanDok">
          <LogoSymbol />
          <LogoWordmark />
        </Link>
        <PillNav items={pitchNav} />
        <Link href="/masuk">Masuk</Link>
        <a className="pp-btn" href="#demo">
          Coba KapanDok sekarang
        </a>
      </header>
      <section className="pp-hero" id="konten" tabIndex={-1}>
        <small className="pp-eye">KAPANDOK · RS-01</small>
        <h1 aria-label="Jam praktik berubah. Pasien tetap tahu kapan datang.">
          <BlurText text="Jam praktik berubah." />
          <BlurText
            text="Pasien tetap tahu kapan datang."
            startIndex={3}
            accent="Pasien"
          />
        </h1>
        <Entrance as="p" y={18} blur delay={0.46} duration={0.9}>
          KapanDok memprediksi jam mulai praktik dokter, meminta dokter
          mengonfirmasi lewat WhatsApp, dan memberi tahu tiap pasien kapan
          tepatnya harus berangkat, dihitung dari lokasi pasien itu sendiri,
          bukan jam tetap. Pasien buka WhatsApp, ketuk Hadir, lalu buka tautan
          ke tampilan pasien dan gunakan lokasinya supaya jam datangnya makin
          akurat. Satu dashboard untuk petugas, satu pesan WhatsApp untuk
          pasien.
        </Entrance>
        <Entrance
          as="div"
          className="pp-actions"
          y={18}
          delay={0.54}
          duration={0.9}
        >
          <a className="pp-btn" href="#demo">
            Coba KapanDok sekarang <ArrowUpRight />
          </a>
          <a className="pp-btn pp-green" href="#demo">
            <MessageCircle /> Lihat contoh pesan WhatsApp
          </a>
        </Entrance>
        <Entrance
          as="div"
          className="pp-device"
          y={140}
          delay={0.75}
          duration={1.3}
        >
          <Board hero />
        </Entrance>
      </section>
      <Section
        id="masalah"
        eyebrow="MASALAH"
        title="Jadwal di papan tidak sama dengan kenyataan di poli."
      >
        <p>
          Jam praktik dokter sering berubah dari jadwal yang tertulis. Pasien
          datang terlalu awal dan menunggu lama, atau datang terlambat dan
          antreannya lewat. Petugas poli menelepon satu per satu, dan tidak ada
          yang tahu jam berapa tiap pasien sebaiknya datang.
        </p>
        <div className="pp-stats">
          {[
            ["35,5 → ", 16.8, " menit", "Rerata tunggu"],
            ["20,2% → ", 4.6, "%", "Pasien menunggu lebih dari 60 menit"],
            [
              "",
              93.4,
              "%",
              "Cakupan interval prediksi 90% (Model 1, 1.000 hari uji sintesis, MAE 16,0 menit)",
            ],
          ].map(([before, n, unit, label], i) => (
            <div key={label}>
              <b>
                {before}
                <NumberTicker
                  value={Number(n)}
                  decimalPlaces={1}
                  delay={i * 0.18}
                />
                {unit}
              </b>
              <p>{label}</p>
              <small>Data sintesis</small>
            </div>
          ))}
        </div>
        <small>Angka dari data sintesis, bukan data RS AR Fachrudin.</small>
      </Section>
      <Features />
      <VisitTools home={false} />
    </main>
  );
}

export function VisitTools({ home }: { home: boolean }) {
  const [source] = useSessionField("source", "Data sintesis");
  const reduced = useReducedMotion();
  const [faq, setFaq] = useState<number | null>(null);

  return (
    <>
      <Section
        id="demo"
        eyebrow={home ? "KUNJUNGAN RAWAT JALAN" : "DEMO LIVE"}
        title={
          home
            ? "Satu perubahan jadwal, semua mendapat kabar."
            : "Lihat cara pakainya, langsung di sini."
        }
      >
        <p>
          {home
            ? "Ikuti kabar dari dokter hingga ponsel pasien. Coba ubah jam praktik dan lihat jadwal kunjungan ikut menyesuaikan."
            : "Tidak ada slide. Ini aplikasi yang sama dengan yang dipakai petugas dan pasien."}
        </p>
        {!home || source === "Data sintesis" ? (
          <Demo home={home} />
        ) : (
          <p>Belum ada notifikasi dari sumber aktif.</p>
        )}
      </Section>
      <Section
        id="kalkulator"
        eyebrow="DATA SINTESIS"
        title="Berapa lama saya menunggu kalau datang sekarang?"
      >
        <Calculator />
      </Section>
      {home ? (
        <section className="home-workspace-cta" id="book">
          <div>
            <small className="chapter-tag">Untuk petugas poli</small>
            <h2>Jadwal berubah? Kabari pasien dari satu dashboard.</h2>
            <p>
              Lihat sesi yang perlu perhatian, pantau balasan pasien, dan tindak
              lanjuti permintaan jadwal ulang.
            </p>
          </div>
          <StaffDemoButton />
        </section>
      ) : (
        <Section
          id="book"
          eyebrow="BOOK DEMO"
          title="Coba KapanDok di poli Anda."
        >
          <p>
            Tidak ada harga di halaman ini. Kami menunjukkan dulu cara kerjanya
            di poli Anda, dengan jadwal dan antrean Anda sendiri.
          </p>
          <div className="pp-book">
            <RequestForm />
            <aside>
              <h3>Atau coba langsung sekarang</h3>
              <a href="#demo" className="pp-btn">
                Buka demo interaktif
              </a>
              <Link href="/masuk">Masuk sebagai petugas/admin</Link>
            </aside>
          </div>
        </Section>
      )}
      <Section
        id="faq"
        eyebrow="FAQ"
        title="Pertanyaan yang sering ditanyakan."
      >
        {faqs.map(([q, a], i) => (
          <div className="pp-question" key={q}>
            <button
              aria-expanded={faq === i}
              onClick={() => setFaq(faq === i ? null : i)}
            >
              {q}
              <Plus />
            </button>
            <motion.div
              initial={false}
              animate={{
                height: faq === i ? "auto" : 0,
                opacity: faq === i ? 1 : 0,
              }}
              transition={{ duration: reduced ? 0 : 0.24 }}
              aria-hidden={faq !== i}
            >
              <p>
                {home && q === "Apakah data saya aman?"
                  ? "Anda memegang kendali atas lokasi Anda. Koordinat dipakai untuk menghitung rute setelah Anda memberi izin. Contoh kunjungan di halaman ini memakai data sintesis."
                  : a}
              </p>
            </motion.div>
          </div>
        ))}
      </Section>
      {home ? (
        <ProductFooter />
      ) : (
        <>
          <section className="pp-end">
            <AccentTitle text="Siap mencoba KapanDok?" />
            <p>Cek jadwal hari ini, atau book demo untuk poli Anda.</p>
            <RequestForm compact />
            <Link href="/masuk">Masuk sebagai petugas/admin</Link>
            <Link href="/masuk">
              Untuk klinik dan dokter, kelola jadwal praktik
            </Link>
          </section>
          <footer className="pp-footer">
            {[
              [
                "Untuk pasien",
                ["Cek jadwal", "/jadwal"],
                ["Kode booking", "/cek"],
                ["Cara kerja", "#cara-kerja"],
                ["FAQ", "#faq"],
              ],
              [
                "Untuk dokter",
                ["Konfirmasi WA", "#demo"],
                ["Jadwal praktik", "/jadwal"],
              ],
              [
                "Untuk klinik",
                ["Dashboard petugas", "/masuk"],
                ["Integrasi", "/admin/integrasi"],
                ["Book demo", "#book"],
              ],
              [
                "Sumber",
                [
                  "PRD",
                  "https://github.com/Orang2-BU/kapandok/blob/main/docs/01-PRD.md",
                ],
                ["Panduan", "/bantuan"],
                ["Privasi", "/privasi"],
                ["Kontak tim", "#book"],
              ],
            ].map(([group, ...links]) => (
              <div key={String(group)}>
                <b>{group}</b>
                {links.map(([label, href]) => (
                  <Link key={label} href={href}>
                    {label}
                  </Link>
                ))}
              </div>
            ))}
            <small>
              KapanDok · UMS Health Innovation Hackathon 2026, tantangan RS-01,
              tim Hadi sudah membaik. Angka dampak dari data sintesis.
            </small>
          </footer>
        </>
      )}
    </>
  );
}
