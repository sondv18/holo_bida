// SPDX-License-Identifier: GPL-3.0-or-later
// Riêng HOLO Bida: màn Phiên chơi (/session/:id) và Thanh toán (/pay/:id) có mã phiên trong đường dẫn,
// tour không biết trước. /session và /pay (không mã) mở phiên đang có trên Sơ đồ bàn (chỉ đọc, không đổi dữ liệu);
// chưa có bàn nào đang chơi thì đứng lại ở đây với lời nhắc, tour bỏ qua các bước của màn đó.
import { useQuery } from '@tanstack/react-query';
import { Navigate, useNavigate } from 'react-router';
import type { TableMapDto } from '@bida/shared';
import { api } from '../lib/api.ts';
import { t } from '../lib/i18n.ts';
import { Button, Empty, PageHeader } from '../components/ui.tsx';
import { PaySkeleton, SessionSkeleton } from '../components/skeletons.tsx';

/** Thứ tự ưu tiên: bàn đã dừng giờ chờ thanh toán (cho màn Thanh toán), rồi bàn đang chơi, tạm dừng. */
const ORDER: Record<'session' | 'pay', string[]> = {
  session: ['playing', 'paused', 'stopped'],
  pay: ['stopped', 'playing', 'paused'],
};

export function PickSession({ to }: { to: 'session' | 'pay' }) {
  const nav = useNavigate();
  const q = useQuery({ queryKey: ['map'], queryFn: () => api.get<TableMapDto>('/map'), retry: false });
  // Đang tìm phiên: dựng khung của màn đích (cùng data-tour), hướng dẫn không bỏ nhầm bước khi máy chậm
  if (q.isPending) return to === 'pay' ? <PaySkeleton /> : <SessionSkeleton />;
  const tables = q.data?.areas.flatMap((a) => a.tables).filter((x) => !!x.sessionId) ?? [];
  const pick = ORDER[to].map((st) => tables.find((x) => x.status === st)).find(Boolean) ?? tables[0];
  if (pick?.sessionId) return <Navigate to={`/${to}/${pick.sessionId}`} replace />;
  return (
    <div className="space-y-4">
      <PageHeader title={to === 'pay' ? t('Thanh toán') : t('Phiên chơi')} />
      <div data-tour="pick-empty">
        <Empty title={t('Chưa có bàn nào đang chơi')}>
          <p>{t('Mở bàn ở Sơ đồ bàn: bấm vào bàn trống, chọn số khách rồi bắt đầu tính giờ.')}</p>
          <Button className="mt-3" onClick={() => nav('/map')}>
            {t('Sơ đồ bàn')}
          </Button>
        </Empty>
      </div>
    </div>
  );
}
