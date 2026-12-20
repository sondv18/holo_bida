// SPDX-License-Identifier: GPL-3.0-or-later
// Khung chờ của màn Phiên chơi / Thanh toán: dựng sẵn các vùng (mang data-tour như màn thật) trong lúc dữ liệu đang tải.
// Hướng dẫn dò các bước lúc vào màn; khung có sẵn thì bấm ❓ khi máy chậm không bị bỏ nhầm bước, bộ đếm "Bước x/y" không đổi.
import { t } from '../lib/i18n.ts';
import { Card, Loading, PageHeader } from './ui.tsx';

const block = 'animate-pulse rounded-xl border border-slate-200 bg-slate-50';

export function SessionSkeleton() {
  return (
    <div className="space-y-4">
      <PageHeader title={t('Phiên chơi')} actions={<div data-tour="session-actions" className="h-8 w-56 animate-pulse rounded-lg bg-slate-100" />} />
      <Card tour="session-clock">
        <Loading />
      </Card>
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <div data-tour="session-menu" className={`h-64 ${block}`} />
        <div data-tour="session-items" className={`h-64 ${block}`} />
      </div>
    </div>
  );
}

export function PaySkeleton() {
  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <PageHeader title={t('Thanh toán')} />
      <Card tour="pay-time" title={t('Tiền giờ')}>
        <Loading />
      </Card>
      <Card tour="pay-collect" title={t('Thu tiền')}>
        <div className="space-y-3">
          <div data-tour="pay-split" className={`h-24 ${block}`} />
          <div data-tour="pay-confirm" className="h-10 animate-pulse rounded-lg bg-slate-100" />
        </div>
      </Card>
    </div>
  );
}
