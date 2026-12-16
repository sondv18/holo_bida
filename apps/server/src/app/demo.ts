// SPDX-License-Identifier: GPL-3.0-or-later
// Dữ liệu mẫu để dùng thử: khu vực, bảng giá thường / cao điểm, loại bàn, bàn, thực đơn, đồ cho thuê,
// hội viên. Chỉ chủ quán tạo được và chỉ khi quán CHƯA có bàn nào (không ghi đè dữ liệu thật).
import type { Actor, AppContext } from '../core/context.ts';
import { conflict } from '../core/errors.ts';
import { requirePerm } from './perm.ts';
import { saveArea, savePlan, saveTable, saveType } from './venue.ts';
import { saveCategory, saveItem } from './menu.ts';
import { saveMember } from './members.ts';

const H = (h: number) => h * 60;

export function seedDemo(ctx: AppContext, actor: Actor): { tables: number } {
  requirePerm(actor, 'settings.manage');
  if (ctx.db.get('SELECT 1 FROM dining_tables LIMIT 1')) throw conflict('HAS_DATA', 'Quán đã có bàn, không tạo dữ liệu mẫu');
  return ctx.db.tx(() => {
    const t1 = saveArea(ctx, actor, null, { name: 'Tầng 1', sort: 1, active: true });
    const vip = saveArea(ctx, actor, null, { name: 'Phòng VIP', sort: 2, active: true });
    const common = { roundingMinutes: 5, roundingMode: 'up' as const, minMinutes: 30, graceMinutes: 3, amountRound: 1000, active: true };
    const pool = savePlan(ctx, actor, null, {
      ...common,
      name: 'Bàn lỗ',
      basePricePerHour: 50_000,
      bands: [{ label: 'Cao điểm tối', days: 127, startMin: H(18), endMin: H(23), pricePerHour: 70_000, peak: true }],
      pausePolicy: 'limited',
      maxPauseMinutes: 15,
    });
    const carom = savePlan(ctx, actor, null, {
      ...common,
      name: 'Bàn phăng',
      basePricePerHour: 60_000,
      bands: [
        { label: 'Giờ sáng', days: 127, startMin: H(8), endMin: H(12), pricePerHour: 45_000, peak: false },
        { label: 'Cao điểm tối', days: 127, startMin: H(18), endMin: H(23), pricePerHour: 80_000, peak: true },
      ],
      pausePolicy: 'none',
      maxPauseMinutes: 0,
    });
    const snooker = savePlan(ctx, actor, null, {
      ...common,
      name: 'Snooker VIP',
      basePricePerHour: 100_000,
      bands: [
        { label: 'Cuối tuần', days: 1 | 64, startMin: 0, endMin: 1440, pricePerHour: 130_000, peak: true },
        { label: 'Cao điểm tối', days: 62, startMin: H(18), endMin: H(23), pricePerHour: 120_000, peak: true },
      ],
      pausePolicy: 'free',
      maxPauseMinutes: 0,
    });
    const tPool = saveType(ctx, actor, null, { name: 'Lỗ', ratePlanId: pool.id, sort: 1, active: true });
    const tCarom = saveType(ctx, actor, null, { name: 'Phăng', ratePlanId: carom.id, sort: 2, active: true });
    const tSnk = saveType(ctx, actor, null, { name: 'Snooker', ratePlanId: snooker.id, sort: 3, active: true });
    const plan: [string, string, string, number][] = [];
    for (let i = 1; i <= 6; i++) plan.push([t1.id, tPool.id, `Lỗ ${String(i).padStart(2, '0')}`, i]);
    for (let i = 1; i <= 3; i++) plan.push([t1.id, tCarom.id, `Phăng ${String(i).padStart(2, '0')}`, 10 + i]);
    for (let i = 1; i <= 2; i++) plan.push([vip.id, tSnk.id, `Snooker ${i}`, 20 + i]);
    for (const [areaId, typeId, name, sort] of plan) saveTable(ctx, actor, null, { areaId, typeId, name, sort, active: true });
    const n = plan.length;

    const drink = saveCategory(ctx, actor, null, { name: 'Đồ uống', sort: 1, active: true });
    const food = saveCategory(ctx, actor, null, { name: 'Đồ ăn', sort: 2, active: true });
    const rent = saveCategory(ctx, actor, null, { name: 'Thuê dụng cụ', sort: 3, active: true });
    const item = (categoryId: string, name: string, kind: 'drink' | 'food' | 'rental', price: number, noCook: boolean, station = 'quay') =>
      saveItem(ctx, actor, null, { categoryId, name, kind, unit: '', price, station, noCook, available: true, prepMinutes: 0, imageUrl: '', note: '', sort: 0, active: true, options: [] });
    item(drink.id, 'Nước suối', 'drink', 10_000, true);
    item(drink.id, 'Sting', 'drink', 15_000, true);
    item(drink.id, 'Bia Tiger', 'drink', 25_000, true);
    item(drink.id, 'Cà phê sữa đá', 'drink', 25_000, false);
    item(drink.id, 'Trà chanh', 'drink', 20_000, false);
    item(food.id, 'Mì xào bò', 'food', 45_000, false, 'bep');
    item(food.id, 'Hướng dương', 'food', 15_000, true);
    item(rent.id, 'Thuê cơ cá nhân', 'rental', 20_000, true);
    item(rent.id, 'Găng tay', 'rental', 10_000, true);
    saveMember(ctx, actor, null, { name: 'Anh Minh (hội viên vàng)', phone: '0900000001', code: 'HV001', timeDiscountPct: 10, itemDiscountPct: 5, note: '', active: true });
    saveMember(ctx, actor, null, { name: 'Chị Lan', phone: '0900000002', code: 'HV002', timeDiscountPct: 5, itemDiscountPct: 0, note: '', active: true });
    ctx.audit(actor, 'demo.seed', null, null, { tables: n });
    return { tables: n };
  });
}
