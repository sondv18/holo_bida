// SPDX-License-Identifier: GPL-3.0-or-later
import { describe, expect, it, vi } from 'vitest';

let lang: 'vi' | 'en' = 'vi';
vi.mock('./i18n.ts', () => ({ getLang: () => lang }));
const { fmtNum, fmtVnd } = await import('./format.ts');

describe('định dạng số / tiền', () => {
  it('không hiện "-0 ₫" khi số tiền bằng 0 mang dấu âm', () => {
    lang = 'vi';
    for (const n of [-0, -0.4, 0 * -1]) {
      expect(fmtVnd(n)).not.toMatch(/-|−/);
      expect(fmtVnd(n)).toBe(fmtVnd(0));
    }
    expect(fmtVnd(-0.6)).toBe(fmtVnd(-1));
    expect(fmtVnd(-5000)).toMatch(/-|−/);
    lang = 'en';
    expect(fmtVnd(-0)).toBe(fmtVnd(0));
  });
  it('không hiện "-0" ở số lượng', () => {
    lang = 'vi';
    expect(fmtNum(-0)).toBe('0');
    expect(fmtNum(-0.0001)).toBe('0');
    expect(fmtNum(1234)).toBe('1.234');
    expect(fmtNum(-2)).toMatch(/-|−/);
  });
});
