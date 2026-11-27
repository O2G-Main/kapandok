import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { LogoSymbol, LogoWordmark } from "@/components/logo";

import { enterWorkspace } from "@/lib/enter-workspace";

export function StaffDemoButton() {
  return (
    <form action={enterWorkspace}>
      <button name="role" value="petugas" className="footer-action">
        Coba dashboard petugas <ArrowUpRight size={18} />
      </button>
    </form>
  );
}

export function ProductFooter() {
  return (
    <footer className="product-footer">
      <div className="product-footer-top">
        <div>
          <h2>Satu ruang kerja untuk seluruh antrean poli.</h2>
          <p>
            Pantau jadwal dokter, lihat siapa yang sudah merespons, dan bantu
            pasien yang perlu jadwal pengganti.
          </p>
          <StaffDemoButton />
        </div>
        <nav aria-label="Produk KapanDok">
          <strong>Produk</strong>
          <Link href="/jadwal">Cek jadwal dokter</Link>
          <Link href="/cek">Portal pasien</Link>
          <Link href="#cara-kerja">Cara kerja</Link>
        </nav>
        <nav aria-label="Dukungan KapanDok">
          <strong>Dukungan</strong>
          <Link href="/bantuan">Bantuan pasien</Link>
          <Link href="#faq">Pertanyaan umum</Link>
          <Link href="/privasi">Kebijakan privasi</Link>
        </nav>
      </div>
      <Link
        className="footer-mark"
        href="#beranda"
        aria-label="KapanDok, kembali ke atas"
      >
        <LogoSymbol />
        <LogoWordmark />
      </Link>
      <div className="footer-colophon">
        <span>KapanDok</span>
        <span>Koordinasi rawat jalan</span>
      </div>
    </footer>
  );
}
