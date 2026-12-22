// SPDX-License-Identifier: GPL-3.0-or-later
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link, NavLink, useLocation } from 'react-router';
import { BarChart3, BellRing, BookMarked, BookOpen, ChevronDown, CircleDot, Coffee, ExternalLink, FileText, Grid2x2, History, LayoutDashboard, LayoutGrid, LifeBuoy, LogOut, Menu, Settings, UserCog, Users, Wallet, WifiOff, X } from 'lucide-react';
import type { Permission } from '@bida/shared';
import { api, errMsg } from '../lib/api.ts';
import { t } from '../lib/i18n.ts';
import { toast, useApp } from '../lib/store.ts';
import { cx } from './ui.tsx';
import { LangSwitch } from './LangSwitch.tsx';
import { UpdateNotice } from './UpdateNotice.tsx';

export function Layout({ children }: { children: ReactNode }) {
  const me = useApp((s) => s.me)!;
  const version = useApp((s) => s.version);
  const navLayout = useApp((s) => s.navLayout);
  const horizontal = navLayout === 'horizontal';
  const [open, setOpen] = useState(false);
  const loc = useLocation();
  const can = useApp((s) => s.can);
  // Sơ đồ bàn, bếp, tổng quan: dùng hết chiều ngang
  const wide = /^\/(map|kitchen|dashboard|serving|reports|invoices|audit|shifts)$/.test(loc.pathname);
  const online = useApp((s) => s.online);

  // Menu theo quyền của vai trò (docs/02-dac-ta.md mục Phân quyền)
  const all: { to: string; label: string; icon: ReactNode; end?: boolean; need?: Permission; group?: string }[] = [
    { to: '/map', label: t('Sơ đồ bàn'), icon: <LayoutGrid size={18} />, need: 'table.view' },
    { to: '/kitchen', label: t('Quầy pha chế'), icon: <Coffee size={18} />, need: 'bar.view', group: t('Vận hành') },
    { to: '/serving', label: t('Ra đồ'), icon: <BellRing size={18} />, need: 'serve.confirm', group: t('Vận hành') },
    { to: '/shifts', label: t('Ca thu ngân'), icon: <Wallet size={18} />, need: 'shift.own', group: t('Thu ngân') },
    { to: '/invoices', label: t('Hóa đơn'), icon: <FileText size={18} />, need: 'payment.process', group: t('Thu ngân') },
    { to: '/members', label: t('Hội viên'), icon: <Users size={18} />, need: 'member.manage', group: t('Thu ngân') },
    { to: '/menu', label: t('Thực đơn'), icon: <BookOpen size={18} />, need: 'menu.manage', group: t('Quản trị') },
    { to: '/venue', label: t('Bàn & bảng giá'), icon: <Grid2x2 size={18} />, need: 'venue.manage', group: t('Quản trị') },
    { to: '/dashboard', label: t('Tổng quan'), icon: <LayoutDashboard size={18} />, need: 'report.view', group: t('Báo cáo') },
    { to: '/reports', label: t('Báo cáo'), icon: <BarChart3 size={18} />, need: 'report.view', group: t('Báo cáo') },
    { to: '/audit', label: t('Nhật ký'), icon: <History size={18} />, need: 'audit.view', group: t('Báo cáo') },
    { to: '/users', label: t('Nhân viên'), icon: <UserCog size={18} />, need: 'users.manage', group: t('Quản trị') },
    { to: '/settings', label: t('Cài đặt'), icon: <Settings size={18} />, group: t('Quản trị') },
    { to: '/guide', label: t('Hướng dẫn'), icon: <BookMarked size={18} />, group: t('Quản trị') },
  ];
  const items = all.filter((i) => !i.need || can(i.need));
  // Menu ngang: mục không có nhóm đứng riêng, các mục cùng nhóm (kể cả không liền nhau) gom vào một nút thả xuống để vừa một hàng ở 1024px
  const topEntries: { label?: string; items: typeof items }[] = [];
  for (const it of items) {
    const same = it.group ? topEntries.find((e) => e.label === it.group) : undefined;
    if (same) same.items.push(it);
    else topEntries.push({ label: it.group, items: [it] });
  }
  // Xếp nhóm theo mục cuối của nhóm: nhóm Quản trị (có Cài đặt, Hướng dẫn ở cuối menu) luôn đứng sau cùng
  topEntries.sort((x, y) => items.indexOf(x.items[x.items.length - 1]!) - items.indexOf(y.items[y.items.length - 1]!));
  const isActive = (to: string) => loc.pathname === to || loc.pathname.startsWith(to + '/');

  const logout = async () => {
    await api.post('/auth/logout').catch(() => undefined);
    location.href = '/';
  };

  const nav = (
    <nav data-tour="nav-main" className="flex flex-1 flex-col gap-1 p-3">
      {items.map((it) => (
        <NavLink
          key={it.to}
          to={it.to}
          end={it.end}
          onClick={() => setOpen(false)}
          className={({ isActive }) => cx('flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium', isActive ? 'bg-white/15 text-white' : 'text-white/75 hover:bg-white/10 hover:text-white')}
        >
          {it.icon}
          {it.label}
        </NavLink>
      ))}
    </nav>
  );

  const footer = (
    <div className="border-t border-white/10 p-3 text-sm text-white/80">
      <div className="truncate font-semibold text-white">{me.fullName}</div>
      <div className="truncate text-xs text-white/60">@{me.username}</div>
      <div className="mt-3 flex items-center gap-2">
        <LangSwitch dark up />
        <button className="ml-auto flex items-center gap-1 rounded-md px-2 py-1 text-xs hover:bg-white/10" onClick={logout}>
          <LogOut size={14} /> {t('Đăng xuất')}
        </button>
      </div>
      <OpenInBrowser className="mt-2 w-full" label />
      <SupportLink className="mt-1 w-full" label />
      {version && <div className="mt-2 text-[11px] text-white/50">HOLO Bida {version}</div>}
    </div>
  );

  const brand = (
    <Link to="/map" className="flex items-center gap-2 px-4 py-4" title={t('Sơ đồ bàn')}>
      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/15">
        <CircleDot size={20} className="text-white" />
      </div>
      <div className="leading-tight">
        <div className="font-bold text-white">HOLO Bida</div>
        <div className="text-[11px] text-white/60">{t('Quản lý quán bida')}</div>
      </div>
    </Link>
  );

  // Giao diện ngang (máy tính): thanh menu trên cùng thay cho cột trái
  const topBar = (
    <header className="hidden items-center gap-4 print:hidden bg-gradient-to-r from-menu-950 to-menu-900 px-4 text-white shadow-sm lg:flex">
      <Link to="/map" className="flex shrink-0 items-center gap-2 py-2" title={t('Sơ đồ bàn')}>
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/15">
          <CircleDot size={18} />
        </div>
        <span className="hidden font-bold xl:inline">HOLO Bida</span>
      </Link>
      <nav data-tour="nav-main" className="flex min-w-0 flex-1 items-center gap-1 py-2">
        {topEntries.map((e) =>
          e.label ? (
            <TopMenu key={e.label} label={e.label} active={e.items.some((i) => isActive(i.to))}>
              {(close) =>
                e.items.map((it) => (
                  <NavLink
                    key={it.to}
                    to={it.to}
                    end={it.end}
                    role="menuitem"
                    onClick={close}
                    className={({ isActive: a }) => cx('flex items-center gap-3 px-3 py-2', a ? 'bg-brand-50 font-semibold text-brand-700' : 'hover:bg-slate-100')}
                  >
                    <span className="text-slate-500">{it.icon}</span>
                    {it.label}
                  </NavLink>
                ))
              }
            </TopMenu>
          ) : (
            e.items.map((it) => (
              <NavLink
                key={it.to}
                to={it.to}
                end={it.end}
                className={({ isActive: a }) =>
                  cx('flex shrink-0 items-center gap-2 whitespace-nowrap rounded-lg px-3 py-1.5 text-sm font-medium', a ? 'bg-white/15 text-white' : 'text-white/75 hover:bg-white/10 hover:text-white')
                }
              >
                {it.icon}
                {it.label}
              </NavLink>
            ))
          ),
        )}
      </nav>
      <div className="flex shrink-0 items-center gap-3 text-sm">
        <OpenInBrowser />
        <SupportLink />
        <LangSwitch dark />
        <TopMenu
          align="right"
          label={
            <span className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white/15 text-xs font-bold">{me.fullName.trim().charAt(0).toUpperCase()}</span>
              <span className="hidden max-w-32 truncate xl:inline">{me.fullName}</span>
            </span>
          }
        >
          {() => (
            <>
              <div className="border-b border-slate-100 px-3 py-2">
                <div className="font-semibold">{me.fullName}</div>
                <div className="text-xs text-slate-500">@{me.username}</div>
              </div>
              <button role="menuitem" onClick={logout} className="flex w-full items-center gap-2 px-3 py-2 text-left hover:bg-slate-100">
                <LogOut size={16} /> {t('Đăng xuất')}
              </button>
            </>
          )}
        </TopMenu>
      </div>
    </header>
  );

  return (
    <div className="flex h-full">
      <aside className={cx('hidden w-60 shrink-0 flex-col print:hidden', !horizontal && 'lg:flex', 'bg-gradient-to-b from-menu-900 to-menu-950')}>
        {brand}
        {nav}
        {footer}
      </aside>
      {open && (
        <div className="fixed inset-0 z-40 lg:hidden" onClick={() => setOpen(false)}>
          <div className="absolute inset-0 bg-slate-900/40" />
          <aside className="absolute inset-y-0 left-0 flex w-64 flex-col bg-gradient-to-b from-menu-900 to-menu-950" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between pr-2">
              {brand}
              <button className="rounded p-2 text-white" onClick={() => setOpen(false)} aria-label={t('Đóng')}>
                <X size={20} />
              </button>
            </div>
            {nav}
            {footer}
          </aside>
        </div>
      )}
      <div className="flex min-w-0 flex-1 flex-col">
        {horizontal && topBar}
        <header className="flex items-center gap-2 bg-menu-900 px-3 py-2 text-white lg:hidden print:hidden">
          <button data-tour="nav-mobile-menu" className="rounded p-2 hover:bg-white/10" onClick={() => setOpen(true)} aria-label={t('Mở menu')}>
            <Menu size={20} />
          </button>
          <Link to="/map" className="font-bold">
            HOLO Bida
          </Link>
          <LangSwitch dark className="ml-auto" />
        </header>
        {!online && (
          <div className="flex items-center gap-2 bg-amber-500 px-4 py-1.5 text-sm font-medium text-white print:hidden">
            <WifiOff size={16} /> {t('Mất kết nối máy chủ. Đồng hồ vẫn chạy theo mốc đã lưu; thao tác sẽ gửi lại an toàn khi có mạng.')}
          </div>
        )}
        <main className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-6 print:overflow-visible print:p-0">
          <div className={cx('mx-auto', wide ? 'max-w-[1800px]' : 'max-w-6xl')}>
            <UpdateNotice />
            {children}
            {version && (
              <div className="mt-8 pb-1 text-center text-xs text-slate-400 print:hidden">
                HOLO Bida · {t('Phiên bản')} {version}
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}

/** Nút thả xuống trên thanh menu ngang (nền menu đậm). Đóng khi bấm ra ngoài, Esc hoặc đổi trang. */
function TopMenu({ label, active, align = 'left', children }: { label: ReactNode; active?: boolean; align?: 'left' | 'right'; children: (close: () => void) => ReactNode }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const loc = useLocation();
  useEffect(() => setOpen(false), [loc.pathname]);
  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const esc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', esc);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('keydown', esc);
    };
  }, [open]);
  return (
    <div ref={ref} className="relative shrink-0">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className={cx('flex items-center gap-1 whitespace-nowrap rounded-lg px-3 py-1.5 text-sm font-medium', active ? 'bg-white/15 text-white' : 'text-white/75 hover:bg-white/10 hover:text-white')}
      >
        {label}
        <ChevronDown size={14} className={cx('transition-transform', open && 'rotate-180')} />
      </button>
      {open && (
        <div
          role="menu"
          className={cx('absolute top-full z-50 mt-1 min-w-56 overflow-hidden rounded-lg border border-slate-200 bg-white py-1 text-sm text-slate-800 shadow-lg', align === 'right' ? 'right-0' : 'left-0')}
        >
          {children(() => setOpen(false))}
        </div>
      )}
    </div>
  );
}

/** Bản chạy trên máy: mở trang đang xem trong trình duyệt mặc định (Chrome, Edge…) thay cho cửa sổ ứng dụng. */
function OpenInBrowser({ className, label }: { className?: string; label?: boolean }) {
  const mode = useApp((s) => s.mode);
  const loc = useLocation();
  if (mode !== 'desktop') return null;
  const open = async () => {
    try {
      await api.post('/system/open-browser', { path: loc.pathname + loc.search });
      toast(t('Đã mở trong trình duyệt'));
    } catch (e) {
      toast(errMsg(e), 'error');
    }
  };
  return (
    <button
      className={cx('flex items-center gap-1.5 rounded-md px-2 py-1.5 text-xs text-white/80 hover:bg-white/10 hover:text-white', className)}
      onClick={() => void open()}
      title={t('Mở trang này bằng trình duyệt (Chrome, Edge…)')}
    >
      <ExternalLink size={14} />
      {label && t('Mở bằng trình duyệt')}
    </button>
  );
}

/** Nút Hỗ trợ: mở trang hỗ trợ HOLO ở tab hoặc cửa sổ mới. */
const SUPPORT_URL = 'https://holoai.vn/ho-tro';
function SupportLink({ className, label }: { className?: string; label?: boolean }) {
  return (
    <a
      href={SUPPORT_URL}
      target="_blank"
      rel="noopener noreferrer"
      className={cx('flex items-center gap-1.5 rounded-md px-2 py-1.5 text-xs text-white/80 hover:bg-white/10 hover:text-white', className)}
      title={t('Hỗ trợ')}
    >
      <LifeBuoy size={14} />
      {label && t('Hỗ trợ')}
    </a>
  );
}
