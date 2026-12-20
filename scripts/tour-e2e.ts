// SPDX-License-Identifier: GPL-3.0-or-later
// Kiểm thử module Hướng dẫn trên ứng dụng đang chạy (Playwright, dùng Edge/Chrome có sẵn trên máy, không tải trình duyệt).
//  1) Kiểm tra selector: mở từng màn của từng tour, BÁO LỖI nếu phần tử data-tour của bước không có trên màn hình.
//  2) Chạy thật từng tour qua giao diện (trang Hướng dẫn > Xem, bấm Tiếp tới hết) và chụp ảnh từng bước.
//  3) Hành trình liền mạch: chạy trọn từ đầu (trang Hướng dẫn > Xem toàn bộ), kiểm tra thứ tự màn, nút "Tiếp: <màn> →",
//     "Trước" quay về màn trước; dừng giữa chừng rồi "Tiếp tục từ chỗ dừng"; bấm ❓ > "Từ màn này đến hết" ở màn giữa.
//  4) Máy chậm: làm chậm API của từng màn có bước có điều kiện (1,5 giây) rồi bấm ❓ ngay lúc màn đang tải; các bước và tổng
//     "Bước x/y" phải y như khi dữ liệu đã về (khung data-tour có từ lúc vào màn). Tổng "Bước x/y" không đổi trong một màn.
// Chạy trên máy tính (1366x800) và điện thoại (390x844), trình duyệt tiếng Việt (--lang=vi-VN, locale vi-VN, giờ Việt Nam).
// Chỉ đọc, không ghi gì vào dữ liệu.
//
// Cách chạy (Node 26 chạy thẳng file .ts):
//   BD_E2E_URL=http://127.0.0.1:47905 BD_E2E_USER=chu BD_E2E_PASS=... \
//   [BD_E2E_USER2=thungan BD_E2E_PASS2=...] [BD_E2E_SHOTS=thu-muc-anh] [BD_E2E_BROWSER=msedge|chrome|<đường dẫn exe>] \
//   [BD_E2E_PLAYING=1] node scripts/tour-e2e.ts
// BD_E2E_PLAYING=1: dữ liệu thử có sẵn bàn đang chơi => các bước của Phiên chơi / Thanh toán (đều là bước có điều kiện
// để quán trống vẫn đi qua được) phải hiện thật, còn lời nhắc "Chưa có bàn nào đang chơi" thì không được hiện.
import fs from 'node:fs';
import path from 'node:path';
import { chromium, type Browser, type BrowserContext, type Page, type Route } from 'playwright-core';
import { FULL_JOURNEY, TOURS } from '../apps/web/src/onboarding/tours/index.ts';
import { journeySegments, segmentForRoute, stepsForDevice, visibleTours } from '../apps/web/src/onboarding/registry.ts';

const BASE = (process.env.BD_E2E_URL ?? 'http://127.0.0.1:47905').replace(/\/$/, '');
const SHOTS = process.env.BD_E2E_SHOTS ?? '';
const PLAYING = process.env.BD_E2E_PLAYING === '1';
const PLAY_TOURS = new Set(['session', 'payment']);
const accounts = [
  { user: process.env.BD_E2E_USER, pass: process.env.BD_E2E_PASS },
  { user: process.env.BD_E2E_USER2, pass: process.env.BD_E2E_PASS2 },
].filter((a): a is { user: string; pass: string } => !!a.user && !!a.pass);
if (!accounts.length) {
  console.error('Cần BD_E2E_USER và BD_E2E_PASS (tài khoản thử).');
  process.exit(2);
}

const VIEWPORTS = [
  { name: 'desktop', desktop: true, opts: { viewport: { width: 1366, height: 800 } } },
  { name: 'mobile', desktop: false, opts: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 } },
];

const errors: string[] = [];
const warn: string[] = [];
const sel = (n: string) => `[data-tour="${n}"]`;

async function launch(): Promise<Browser> {
  const b = process.env.BD_E2E_BROWSER ?? 'msedge';
  if (b === 'msedge' || b === 'chrome') return chromium.launch({ channel: b, headless: true, args: ['--lang=vi-VN'] });
  return chromium.launch({ executablePath: b, headless: true, args: ['--lang=vi-VN'] });
}

async function visible(page: Page, names: string[], timeout: number): Promise<boolean> {
  const end = Date.now() + timeout;
  do {
    for (const n of names) {
      const loc = page.locator(sel(n));
      const c = await loc.count();
      for (let i = 0; i < c; i++) if (await loc.nth(i).isVisible()) return true;
    }
    await page.waitForTimeout(150);
  } while (Date.now() < end);
  return false;
}

async function login(ctx: BrowserContext, user: string, pass: string) {
  const r = await ctx.request.post(`${BASE}/api/v1/auth/login`, { data: { username: user, password: pass } });
  if (!r.ok()) throw new Error(`Đăng nhập ${user} lỗi ${r.status()}`);
  const me = await (await ctx.request.get(`${BASE}/api/v1/auth/me`)).json();
  return me as { id: string; role: string; username: string; permissions: string[] };
}

/** Đánh dấu đã xem tour Chào mừng + đang ở phiên bản hiện tại để không tự bật tour khi kiểm tra. */
async function quietOnboarding(ctx: BrowserContext, storeId: string, userId: string) {
  const key = `holo.onb.v1:bida:${storeId}:${userId}`;
  await ctx.addInitScript(
    ([k]) => {
      if (sessionStorage.getItem('e2e-init')) return;
      sessionStorage.setItem('e2e-init', '1');
      const v = JSON.parse(localStorage.getItem(k!) ?? '{}');
      v.seen = { ...(v.seen ?? {}), welcome: { at: 1, v: 1 }, 'journey-full': { at: 1, v: 1 } };
      v.lastVersion = '999.0.0';
      localStorage.setItem(k!, JSON.stringify(v));
    },
    [key],
  );
}

async function checkSelectors(page: Page, label: string, viewer: { role: string; permissions: string[] }, desktop: boolean) {
  for (const tour of visibleTours(TOURS, viewer)) {
    let route = tour.routes?.[0] ?? '/dashboard';
    await page.goto(BASE + route);
    for (const [i, s] of stepsForDevice(tour, desktop).entries()) {
      if (s.route && s.route !== route) {
        route = s.route;
        await page.goto(BASE + route);
      }
      if (!s.target) continue;
      const names = Array.isArray(s.target) ? s.target : [s.target];
      const must = !s.optional || (PLAYING && PLAY_TOURS.has(tour.id) && !names.includes('pick-empty'));
      if (PLAYING && names.includes('pick-empty')) {
        if (await visible(page, names, 1500)) errors.push(`[${label}] tour "${tour.id}": có bàn đang chơi mà vẫn hiện "Chưa có bàn nào đang chơi"`);
        continue;
      }
      const ok = await visible(page, names, must ? 6000 : 1500);
      const msg = `[${label}] tour "${tour.id}" bước ${i + 1}: không thấy ${names.map(sel).join(' | ')} trên ${page.url().replace(BASE, '')}`;
      if (!ok && must) errors.push(msg);
      else if (!ok) warn.push(msg + ' (bước có điều kiện, bỏ qua)');
    }
  }
}

async function runTours(page: Page, label: string, viewer: { role: string; permissions: string[] }) {
  for (const tour of visibleTours(TOURS, viewer).filter((t) => !t.hidden)) {
    await page.goto(BASE + '/guide');
    const btn = page.locator(`[data-guide-tour="${tour.id}"] button`);
    await btn.waitFor({ state: 'visible', timeout: 8000 });
    await btn.click();
    let n = 0;
    for (; n < 20; n++) {
      const pop = page.locator('.driver-popover');
      try {
        await pop.waitFor({ state: 'visible', timeout: 8000 });
      } catch {
        if (n === 0) errors.push(`[${label}] tour "${tour.id}" không hiện popover`);
        break;
      }
      await page.waitForTimeout(450); // chờ hiệu ứng
      if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `${label}-${tour.id}-${String(n + 1).padStart(2, '0')}.png`) });
      const next = page.locator('.driver-popover-next-btn');
      const step = await pop.getAttribute('data-tour-step');
      const isLast = /^(Xong|Done)$/.test(((await next.textContent()) ?? '').trim());
      await next.click();
      if (isLast) {
        n++;
        break;
      }
      // chờ sang bước khác (hoặc tour kết thúc)
      await page.waitForFunction((prev) => document.querySelector('.driver-popover')?.getAttribute('data-tour-step') !== prev, step, { timeout: 10000 }).catch(() => {});
    }
    await page.waitForTimeout(300);
    if (await page.locator('.driver-popover').isVisible()) errors.push(`[${label}] tour "${tour.id}" chưa đóng sau bước cuối`);
    if (await page.locator('.driver-overlay').isVisible().catch(() => false)) errors.push(`[${label}] tour "${tour.id}" còn lớp phủ sau khi xong`);
    console.log(`  ${label} ${tour.id}: ${n} bước`);
  }
  // Đã xem => trang Hướng dẫn hiện "Xem lại"
  await page.goto(BASE + '/guide');
  const seen = await page
    .locator('[data-guide-tour] button', { hasText: /Xem lại|Replay/ })
    .first()
    .waitFor({ state: 'visible', timeout: 8000 })
    .then(() => true, () => false);
  if (!seen) errors.push(`[${label}] trang Hướng dẫn không có tour nào ở trạng thái đã xem`);
}

type Pop = { step: string; tour: string; screen: string; next: string; progress: string; prev: boolean };

async function readPop(page: Page, timeout = 10000): Promise<Pop | null> {
  const pop = page.locator('.driver-popover');
  try {
    await pop.waitFor({ state: 'visible', timeout });
  } catch {
    return null;
  }
  await page.waitForTimeout(450);
  return pop.evaluate((el) => {
    const step = el.getAttribute('data-tour-step') ?? '';
    const prev = el.querySelector<HTMLElement>('.driver-popover-prev-btn');
    return {
      step,
      tour: step.split(':')[0]!,
      screen: el.getAttribute('data-tour-screen') ?? '',
      next: (el.querySelector('.driver-popover-next-btn')?.textContent ?? '').trim(),
      progress: (el.querySelector('.driver-popover-progress-text')?.textContent ?? '').trim(),
      prev: !!prev && prev.style.display !== 'none' && prev.offsetParent !== null,
    };
  });
}

async function clickAndWaitChange(page: Page, btn: string, prev: string) {
  await page.locator(btn).click();
  await page.waitForFunction((p) => document.querySelector('.driver-popover')?.getAttribute('data-tour-step') !== p, prev, { timeout: 15000 }).catch(() => {});
}

const isDone = (t: string) => /^(Xong|Done)$/.test(t);
const isNextScreen = (t: string) => /^(Tiếp|Next): .+ →$/.test(t);

/** Bấm Tiếp tới hết hành trình, kiểm tra thứ tự màn + nút chuyển màn; trả về danh sách màn đã đi qua. */
async function driveJourney(page: Page, label: string, tag: string, expected: string[], total = expected.length): Promise<string[]> {
  const visited: string[] = [];
  let shot = 0;
  let screenTotal = '';
  for (let n = 0; n < 80; n++) {
    const p = await readPop(page);
    if (!p) {
      errors.push(`[${label}] ${tag}: popover biến mất giữa chừng (sau ${visited.join(' → ')})`);
      return visited;
    }
    const m = /(?:Bước|Step) (\d+)\/(\d+)/.exec(p.progress);
    if (visited.at(-1) !== p.tour) {
      visited.push(p.tour);
      screenTotal = m?.[2] ?? '';
      // số màn đánh theo cả hành trình (chạy từ màn giữa vẫn là "Màn 4/6")
      const want = `${total - expected.length + visited.length}/${total}`;
      if (p.screen !== want) errors.push(`[${label}] ${tag}: data-tour-screen="${p.screen}", mong "${want}"`);
      if (!/(Màn|Screen) \d+\/\d+ · (Bước|Step) 1\//.test(p.progress)) errors.push(`[${label}] ${tag}: bước đầu màn ${p.tour} có bộ đếm "${p.progress}"`);
      if (SHOTS && shot < 40) await page.screenshot({ path: path.join(SHOTS, `${label}-${tag}-${String(++shot).padStart(2, '0')}-${p.tour}-dau.png`) });
    } else if (m && m[2] !== screenTotal) {
      errors.push(`[${label}] ${tag}: tổng bước màn ${p.tour} đổi giữa chừng ${screenTotal} → ${m[2]} (${p.step})`);
      screenTotal = m[2]!;
    }
    if (m && Number(m[1]) > Number(m[2])) errors.push(`[${label}] ${tag}: bộ đếm sai "${p.progress}"`);
    if (isDone(p.next)) {
      await page.locator('.driver-popover-next-btn').click();
      break;
    }
    if (isNextScreen(p.next) && SHOTS && shot < 40) await page.screenshot({ path: path.join(SHOTS, `${label}-${tag}-${String(++shot).padStart(2, '0')}-${p.tour}-chuyen-man.png`) });
    await clickAndWaitChange(page, '.driver-popover-next-btn', p.step);
  }
  await page.waitForTimeout(400);
  if (await page.locator('.driver-popover').isVisible()) errors.push(`[${label}] ${tag}: hành trình chưa đóng sau bước cuối`);
  if (visited.join(',') !== expected.join(',')) errors.push(`[${label}] ${tag}: thứ tự màn ${visited.join(' → ')} ≠ ${expected.join(' → ')}`);
  console.log(`  ${label} ${tag}: ${visited.join(' → ')}`);
  return visited;
}

async function runJourney(page: Page, label: string, viewer: { role: string; permissions: string[] }, desktop: boolean) {
  const segs = journeySegments(FULL_JOURNEY, TOURS, viewer).filter((t) => stepsForDevice(t, desktop).length);
  const ids = segs.map((t) => t.id);

  // 1) Từ đầu
  await page.goto(BASE + '/guide');
  await page.locator('[data-onb-journey="begin"]').click();
  await driveJourney(page, label, 'hanh-trinh', ids);

  // 2) "Trước" ở bước đầu màn 2 quay về bước cuối màn 1; dừng ở màn 2 rồi tiếp tục từ chỗ dừng
  if (ids.length >= 2) {
    await page.goto(BASE + '/guide');
    await page.locator('[data-onb-journey="begin"]').click();
    let p = await readPop(page);
    for (let n = 0; p && p.tour === ids[0] && n < 30; n++) {
      await clickAndWaitChange(page, '.driver-popover-next-btn', p.step);
      p = await readPop(page);
    }
    if (!p || p.tour !== ids[1]) errors.push(`[${label}] không sang được màn 2 (${ids[1]})`);
    else {
      if (!p.prev) errors.push(`[${label}] bước đầu màn 2 không có nút Trước`);
      else {
        await clickAndWaitChange(page, '.driver-popover-prev-btn', p.step);
        const back = await readPop(page);
        if (back?.tour !== ids[0] || !isNextScreen(back.next)) errors.push(`[${label}] "Trước" ở màn 2 không về bước cuối màn 1 (được ${back?.step}, nút "${back?.next}")`);
        else await clickAndWaitChange(page, '.driver-popover-next-btn', back.step);
        p = await readPop(page);
      }
      const at = p?.step;
      await page.locator('.holo-tour-skip').click();
      await page.waitForTimeout(400);
      if (await page.locator('.driver-popover').isVisible()) errors.push(`[${label}] "Bỏ qua" không dừng hành trình`);
      await page.goto(BASE + '/guide');
      const resume = page.locator('[data-onb-journey="resume"]');
      if (!(await resume.waitFor({ state: 'visible', timeout: 8000 }).then(() => true, () => false))) errors.push(`[${label}] không có nút "Tiếp tục từ chỗ dừng"`);
      else {
        if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `${label}-tiep-tuc-trang-huong-dan.png`) });
        await resume.click();
        const r = await readPop(page);
        if (r?.step !== at) errors.push(`[${label}] tiếp tục từ chỗ dừng mở "${r?.step}", mong "${at}"`);
        else console.log(`  ${label} tiếp tục từ chỗ dừng: ${at}`);
        await page.locator('.driver-popover-close-btn').click();
      }
    }
  }

  // 3) ❓ ở màn giữa > "Từ màn này đến hết"
  const mid = segs[Math.min(ids.length - 1, Math.max(1, Math.floor(ids.length / 2)))]!;
  await page.goto(BASE + (mid.routes?.[0] ?? '/dashboard'));
  const help = page.locator('[data-tour="onb-help"]:visible').first();
  await help.waitFor({ state: 'visible', timeout: 8000 }).catch(() => errors.push(`[${label}] không thấy nút ❓ trên ${mid.routes?.[0]}`));
  await help.click();
  const fromHere = page.locator('[data-onb-help="from-here"]');
  if (!(await fromHere.waitFor({ state: 'visible', timeout: 4000 }).then(() => true, () => false))) errors.push(`[${label}] nút ❓ không mở menu "Từ màn này đến hết"`);
  else {
    if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `${label}-nut-hoi-menu.png`) });
    await fromHere.click();
    // màn có nhiều tour (vd. Bắt đầu + Sơ đồ bàn cùng ở /map): chạy từ tour đầu tiên của màn đó, như ứng dụng
    const from = segmentForRoute(segs, mid.routes?.[0] ?? '/dashboard');
    await driveJourney(page, label, `tu-man-${mid.id}`, ids.slice(from < 0 ? ids.indexOf(mid.id) : from), ids.length);
  }
}

/** API dữ liệu của từng màn (không gồm /auth): làm chậm để giả lập máy yếu / mạng LAN chậm. */
const SCREEN_API: Record<string, RegExp> = {
  '/dashboard': /\/api\/v1\/dashboard(\?|$)/,
  '/settings': /\/api\/v1\/shop(\?|$)/,
  '/menu': /\/api\/v1\/menu\//,
  '/map': /\/api\/v1\/map(\?|$)/,
  '/session': /\/api\/v1\/(map|sessions\/|menu\/)/,
  '/pay': /\/api\/v1\/(map|sessions\/)/,
  '/reports': /\/api\/v1\/reports(\?|$)/,
  '/users': /\/api\/v1\/users(\?|$)/,
};
const slow = async (route: Route) => {
  await new Promise((r) => setTimeout(r, 1500));
  await route.continue().catch(() => undefined);
};

/** Bấm ❓ > "Chỉ màn này" rồi bấm Tiếp tới hết; trả về các bước kèm tổng "Bước x/y". */
async function walkHere(page: Page, label: string, route: string): Promise<string[] | null> {
  const help = page.locator('[data-tour="onb-help"]:visible').first();
  if (!(await help.waitFor({ state: 'visible', timeout: 10000 }).then(() => true, () => false))) {
    errors.push(`[${label}] không thấy nút ❓ trên ${route}`);
    return null;
  }
  await help.click();
  const only = page.locator('[data-onb-help="only-here"]');
  if (await only.waitFor({ state: 'visible', timeout: 1000 }).then(() => true, () => false)) await only.click();
  const seen: string[] = [];
  for (let n = 0; n < 30; n++) {
    const p = await readPop(page);
    if (!p) break;
    const m = /(?:Bước|Step) (\d+)\/(\d+)/.exec(p.progress);
    seen.push(`${p.step}@${m?.[2] ?? '?'}`);
    if (isDone(p.next)) {
      await page.locator('.driver-popover-next-btn').click();
      break;
    }
    await clickAndWaitChange(page, '.driver-popover-next-btn', p.step);
  }
  await page.waitForTimeout(300);
  if (await page.locator('.driver-popover').isVisible()) {
    errors.push(`[${label}] ❓ ${route}: hướng dẫn chưa đóng sau bước cuối (${seen.join(', ')})`);
    await page.locator('.driver-popover-close-btn').click().catch(() => {});
  }
  return seen;
}

/** Máy chậm: bấm ❓ lúc màn còn đang tải phải ra đúng các bước và tổng như khi dữ liệu đã về. */
async function runSlowScreens(page: Page, label: string, viewer: { role: string; permissions: string[] }, desktop: boolean) {
  const tours = visibleTours(TOURS, viewer).filter((t) => stepsForDevice(t, desktop).some((s) => s.optional));
  const routes = [...new Set(tours.map((t) => t.routes?.[0]).filter((r): r is string => !!r && !!SCREEN_API[r]))];
  for (const route of routes) {
    await page.goto(BASE + route);
    await page.waitForLoadState('networkidle').catch(() => {});
    await page.waitForTimeout(800);
    const fast = await walkHere(page, label, route);
    await page.route(SCREEN_API[route]!, slow);
    await page.goto(BASE + route);
    const slowed = await walkHere(page, label, route);
    await page.unroute(SCREEN_API[route]!, slow);
    if (!fast || !slowed) continue;
    if (fast.join(',') !== slowed.join(',')) errors.push(`[${label}] ❓ ${route} lúc đang tải: ${slowed.join(', ')} ≠ khi đã tải: ${fast.join(', ')}`);
    else console.log(`  ${label} ❓ ${route} lúc đang tải (API chậm 1,5 s): ${slowed.length} bước, như khi đã tải`);
  }
}

/** Ngày giờ hiện dạng Việt Nam dd/mm/yyyy theo giờ Việt Nam: phiên đang chơi (mở hôm nay) ghi "Mở lúc <hôm nay>". */
async function checkDates(page: Page, label: string, viewer: { permissions: string[] }) {
  if (!PLAYING || !viewer.permissions.includes('table.view')) return;
  const parts = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Ho_Chi_Minh', day: '2-digit', month: '2-digit', year: 'numeric' }).formatToParts(Date.now()).map((x) => [x.type, x.value]));
  const today = `${parts.day}/${parts.month}/${parts.year}`;
  await page.goto(BASE + '/session');
  await page.waitForURL(/\/session\/./, { timeout: 8000 }).catch(() => {});
  const ok = await page.getByText(today).first().waitFor({ state: 'visible', timeout: 8000 }).then(() => true, () => false);
  if (!ok) errors.push(`[${label}] màn Phiên chơi không ghi ngày hôm nay dạng dd/mm/yyyy (${today})`);
  else console.log(`  ${label} ngày giờ dạng dd/mm/yyyy theo giờ Việt Nam: ${today}`);
}

const browser = await launch();
try {
  if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
  for (const acc of accounts) {
    for (const vp of VIEWPORTS) {
      const ctx = await browser.newContext({ ...vp.opts, locale: 'vi-VN', timezoneId: 'Asia/Ho_Chi_Minh' });
      const me = await login(ctx, acc.user, acc.pass);
      await quietOnboarding(ctx, 'main', me.id);
      const page = await ctx.newPage();
      page.on('pageerror', (e) => errors.push(`[${acc.user}-${vp.name}] lỗi trang: ${e.message}`));
      const label = `${me.role}-${vp.name}`;
      console.log(`Kiểm tra ${label}`);
      await checkSelectors(page, label, me, vp.desktop);
      await runTours(page, label, me);
      await runJourney(page, label, me, vp.desktop);
      await runSlowScreens(page, label, me, vp.desktop);
      if (vp.desktop) await checkDates(page, label, me);
      await ctx.close();
    }
  }
} finally {
  await browser.close();
}
for (const w of warn) console.log('  lưu ý:', w);
if (errors.length) {
  console.error(`\n${errors.length} lỗi:\n` + errors.map((e) => '  ✗ ' + e).join('\n'));
  process.exit(1);
}
console.log('\nTất cả selector data-tour có trên màn hình; mọi tour và hành trình chạy hết.');
