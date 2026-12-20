// SPDX-License-Identifier: GPL-3.0-or-later
// Các file đi kèm bản phát hành không còn sót tên của khuôn dựng (HOLO Salon).
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const root = path.resolve(import.meta.dirname, '..');
const read = (f: string) => fs.readFileSync(path.join(root, f), 'utf8');
const files = ['THIRD_PARTY_LICENSES.txt', 'launcher/app.manifest', 'deploy/.env.example', 'docs/04-cai-dat-vps.md'].filter((f) => fs.existsSync(path.join(root, f)));

describe('file phát hành', () => {
  it.each(files)('%s không còn tên của khuôn (Salon)', (f) => {
    expect(read(f)).not.toMatch(/salon/i);
  });
  it('manifest của launcher mang tên BidaHoloAI', () => {
    expect(read('launcher/app.manifest')).toContain('name="BidaHoloAI.Launcher"');
  });
  it('file giấy phép bên thứ ba ghi tên HOLO Bida', () => {
    expect(read('THIRD_PARTY_LICENSES.txt').split(/\r?\n/)[0]).toMatch(/^HOLO Bida /);
  });
  it('miễn trừ trách nhiệm nói về quán bida, không còn phiếu / thợ / tiền công của khuôn Salon', () => {
    const own = read('MIEN-TRU-TRACH-NHIEM.md').split('## 5.')[1]!.split('\n## ')[0]!;
    expect(own).not.toMatch(/phiếu dịch vụ|thợ|tiền công|hoa hồng|sổ quỹ/i);
    expect(own).toMatch(/tiền giờ/i);
  });
});
