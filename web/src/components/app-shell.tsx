'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  BarChart3, Building2, CalendarDays, ChevronDown, CircleAlert, ClipboardList, Clock3,
  Globe, LayoutDashboard, Plug, Search, Settings2, Stethoscope, Users, UserRoundCog,
} from 'lucide-react';
import { Sidebar, SidebarBody, SidebarLink } from '@/components/ui/sidebar';
import { BranchedMenu } from '@/components/ui/branched-menu';
import { LobbyLink } from './lobby-link';
import { SourceView } from './source-view';
import { AssistantSheet } from './assistant-sheet';
import { LogoSymbol, LogoWordmark } from '@/components/logo';
import { useSnapshot } from '@/lib/api/resource';
import { useFollowUpQueue } from '@/lib/follow-up';

const sections = [
  { label: 'Sesi praktik', pages: [{ label: 'Hari ini', href: '/app' }, { label: 'Riwayat sesi', href: '/app/riwayat' }] },
  { label: 'Pasien', pages: [{ label: 'Daftar pasien', href: '/app/pasien' }, { label: 'Status pesan', href: '/app/pesan' }] },
];

export function AppShell({ children, role }: { role: string; children: React.ReactNode }) {
  const data = useSnapshot();
  const pathname = usePathname() ?? '';
  const router = useRouter();
  const admin = role === 'admin';
  const { total } = useFollowUpQueue();
  const section = sections.find(group => group.pages.some(page => page.href === pathname));
  let active = section?.pages[0].href ?? pathname;
  if (pathname.startsWith('/app/sesi/')) active = '/app';
  if (pathname.startsWith('/admin/dokter/')) active = '/admin/dokter';

  const groups = [{
    label: 'Ruang kerja',
    items: [
      { label: 'Dashboard', href: '/app/dashboard', icon: <LayoutDashboard /> },
      { label: 'Sesi praktik', href: '/app', icon: <Clock3 /> },
      { label: 'Pasien', href: '/app/pasien', icon: <Users /> },
      { label: 'Tindak lanjut pasien', href: '/app/tindak-lanjut', icon: <CircleAlert />, badge: total },
      ...(admin ? [{ label: 'Laporan', href: '/admin/laporan', icon: <BarChart3 /> }] : []),
    ],
  }];
  if (admin) groups.push({
    label: 'Pengelolaan poli',
    items: [
      { label: 'Dokter', href: '/admin/dokter', icon: <Stethoscope /> },
      { label: 'Poli', href: '/admin/poli', icon: <Building2 /> },
      { label: 'Jadwal praktik', href: '/admin/jadwal', icon: <CalendarDays /> },
    ],
  }, {
    label: 'Administrasi',
    items: [
      { label: 'Pengguna', href: '/admin/pengguna', icon: <UserRoundCog /> },
      { label: 'Pengaturan', href: '/admin/pengaturan', icon: <Settings2 /> },
      { label: 'Integrasi', href: '/admin/integrasi', icon: <Plug /> },
      { label: 'Log aktivitas', href: '/admin/log', icon: <ClipboardList /> },
    ],
  });

  return <div className="app-shell">
    <a href="#konten" className="skip-link">Lewati navigasi</a>
    <Sidebar>
      <SidebarBody>
        <Link className="brand" href="/app/dashboard" aria-label="KapanDok, dashboard">
          <LogoSymbol /><span className="brand-wordmark"><LogoWordmark /><small>Koordinasi praktik dokter</small></span>
        </Link>
        <BranchedMenu active={active} groups={groups} />
        <div className="public-nav"><SidebarLink href="/jadwal" label="Lihat jadwal publik" icon={<Globe />} /></div>
      </SidebarBody>
      <div className="workspace">
        <header className="topbar">
          <form className="search" role="search" onSubmit={event => {
            event.preventDefault();
            const query = String(new FormData(event.currentTarget).get('q') ?? '');
            router.push('/app/pasien?q=' + encodeURIComponent(query));
          }}>
            <button aria-label="Cari pasien" className="search-submit"><Search /></button>
            <input name="q" aria-label="Cari pasien atau kode booking" placeholder="Cari pasien atau kode booking" />
          </form>
          <div className="account-group"><details className="account" key={pathname}>
            <summary><span className="avatar">{admin ? 'WS' : 'RH'}</span><span><b>{admin ? 'Wulan Sari' : 'Rahmat Hidayat'}</b><small>{admin ? 'Admin RS' : 'Petugas poli'}</small></span><ChevronDown /></summary>
            <div className="account-menu">
              <Link href="/akun">Profil dan keamanan</Link><Link href="/masuk">Ganti peran</Link>
            </div>
          </details></div>
        </header>
        <main id="konten">
          {section && <nav className="workspace-tabs" aria-label={section.label}>
            {section.pages.map(page => <Link key={page.href} href={page.href} aria-current={pathname === page.href ? 'page' : undefined}>{page.label}</Link>)}
            {pathname === '/app' && <LobbyLink />}
          </nav>}
          <SourceView>{children}</SourceView>
        </main>
        <AssistantSheet /><footer className="app-footer"><span>{data.rumah_sakit}</span></footer>
      </div>
    </Sidebar>
  </div>;
}
