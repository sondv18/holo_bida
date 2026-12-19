// SPDX-License-Identifier: GPL-3.0-or-later
// Dữ kiện cho checklist người mới, đọc từ API có sẵn của HOLO Bida (chỉ GET, không sửa server).
// Mỗi dữ kiện đọc riêng: lỗi/thiếu quyền => undefined (coi như chưa biết, việc đó chưa đánh dấu).
import { apiGet } from './adapter.ts';
import type { Facts, Viewer } from './types.ts';

async function safe<T>(fn: () => Promise<T>): Promise<T | undefined> {
  try {
    return await fn();
  } catch {
    return undefined;
  }
}

export async function loadFacts(v: Viewer): Promise<Facts> {
  const has = (p: string) => v.permissions.includes(p);
  const [shop, tables, items, map, invoices] = await Promise.all([
    safe(() => apiGet<{ phone?: string | null; address?: string | null }>('/shop')),
    safe(() => apiGet<unknown[]>('/tables')),
    safe(() => apiGet<unknown[]>('/menu/items')),
    has('table.view') ? safe(() => apiGet<{ areas: { tables: { sessionId?: string | null }[] }[] }>('/map')) : undefined,
    has('payment.process') || has('report.view') ? safe(() => apiGet<unknown[]>('/invoices?kind=sale&limit=1')) : undefined,
  ]);
  const hasInvoice = Array.isArray(invoices) ? invoices.length > 0 : undefined;
  const playing = map ? map.areas.some((a) => a.tables.some((t) => !!t.sessionId)) : undefined;
  return {
    shopInfo: shop ? !!(shop.phone?.trim() || shop.address?.trim()) : undefined,
    hasTables: Array.isArray(tables) ? tables.length > 0 : undefined,
    hasMenu: Array.isArray(items) ? items.length > 0 : undefined,
    // Đã mở bàn: đang có bàn chơi hoặc đã có hóa đơn (bàn đã thanh toán)
    hasSession: playing || hasInvoice ? true : playing === undefined && hasInvoice === undefined ? undefined : false,
    hasInvoice,
  };
}
