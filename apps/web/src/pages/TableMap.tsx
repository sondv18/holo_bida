// SPDX-License-Identifier: GPL-3.0-or-later
// Sơ đồ bàn: trạng thái từng bàn, đồng hồ chạy theo giờ máy chủ, tiền giờ + đồ tạm tính, giá giờ hiện
// hành (thường / cao điểm); mở bàn, vào phiên chơi, xác nhận dọn bàn.
import { useState } from 'react';
import { useNavigate } from 'react-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Flame, Pause, Sparkles } from 'lucide-react';
import { fmtDuration, type MapTableDto, type MemberDto, type SessionDto, type TableMapDto, type TableStatus } from '@bida/shared';
import { api, errMsg } from '../lib/api.ts';
import { useStableKey } from '../lib/live.ts';
import { t } from '../lib/i18n.ts';
import { fmtVnd } from '../lib/format.ts';
import { useTick } from '../lib/clock.ts';
import { toast, useApp } from '../lib/store.ts';
import { Button, Empty, Field, Input, Loading, Modal, PageHeader, Select, Tabs } from '../components/ui.tsx';

const STATUS: Record<TableStatus, { label: string; box: string; dot: string }> = {
  free: { label: 'Trống', box: 'border-emerald-300 bg-emerald-50 hover:border-emerald-400', dot: 'bg-emerald-500' },
  playing: { label: 'Đang chơi', box: 'border-brand-400 bg-brand-50 hover:border-brand-500', dot: 'bg-brand-500' },
  paused: { label: 'Tạm dừng', box: 'border-amber-400 bg-amber-50 hover:border-amber-500', dot: 'bg-amber-500' },
  stopped: { label: 'Chờ thanh toán', box: 'border-violet-400 bg-violet-50 hover:border-violet-500', dot: 'bg-violet-500' },
  cleaning: { label: 'Chờ dọn', box: 'border-slate-300 bg-slate-100', dot: 'bg-slate-400' },
  locked: { label: 'Tạm khóa', box: 'border-slate-200 bg-slate-50 opacity-70', dot: 'bg-slate-300' },
};

export default function TableMap() {
  const qc = useQueryClient();
  const nav = useNavigate();
  const can = useApp((s) => s.can);
  const q = useQuery({ queryKey: ['map'], queryFn: () => api.get<TableMapDto>('/map'), refetchInterval: 20_000 });
  const [opening, setOpening] = useState<MapTableDto | null>(null);
  const [area, setArea] = useState('all');
  const now = useTick();

  const clean = useMutation({
    mutationFn: (tableId: string) => api.post(`/tables/${tableId}/clean`),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['map'] });
      toast(t('Đã dọn bàn'));
    },
    onError: (e) => toast(errMsg(e), 'error'),
  });

  const click = (tb: MapTableDto) => {
    if (tb.sessionId) return nav(`/session/${tb.sessionId}`);
    if (tb.status === 'free' && can('table.manage')) setOpening(tb);
  };

  const all = q.data?.areas.flatMap((a) => a.tables) ?? [];
  const count = (st: TableStatus) => all.filter((x) => x.status === st).length;

  return (
    <div className="space-y-5">
      <PageHeader
        title={t('Sơ đồ bàn')}
        subtitle={<span data-tour="map-legend" className="inline-block"><Legend /></span>}
        actions={q.data && <span className="text-sm text-slate-600">{t('{a} đang chơi · {b} trống', { a: count('playing') + count('paused'), b: count('free') })}</span>}
      />
      {/* Khung data-tour luôn có, kể cả lúc đang tải: hướng dẫn dò bước lúc vào màn, không bỏ nhầm bước */}
      <div data-tour="map-tables" className="space-y-5">
      {!q.data ? (
        <div data-tour="map-areas">
          <Loading />
        </div>
      ) : q.data.areas.length === 0 ? (
        <Empty title={t('Chưa có khu vực/bàn')}>{t('Vào Bàn & bảng giá để khai báo, hoặc tạo dữ liệu mẫu ở Cài đặt.')}</Empty>
      ) : (
        <>
          {q.data.areas.length > 1 && (
            <Tabs
              tour="map-areas"
              value={q.data.areas.some((a) => a.id === area) ? area : 'all'}
              onChange={setArea}
              items={[{ id: 'all', label: t('Tất cả') }, ...q.data.areas.map((a) => ({ id: a.id, label: a.name }))]}
            />
          )}
          {q.data.areas
            .filter((a) => area === 'all' || a.id === area)
            .map((a) => (
              <div key={a.id}>
                <h3 className="mb-2 font-semibold text-slate-700">{a.name}</h3>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6">
                  {a.tables.map((tb) => {
                    const s = STATUS[tb.status];
                    const playMs = tb.playMs + (tb.runningSince != null ? Math.max(0, now - q.data.serverNow) : 0);
                    return (
                      <button key={tb.id} data-tour={tb.sessionId ? 'map-busy' : tb.status === 'free' ? 'map-free' : 'map-table'} onClick={() => click(tb)} className={`flex min-h-32 flex-col rounded-xl border-2 p-3 text-left transition-colors ${s.box}`}>
                        <div className="flex items-center justify-between gap-1">
                          <span className="font-bold text-slate-800">{tb.name}</span>
                          <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${s.dot}`} />
                        </div>
                        <span className="text-xs text-slate-500">
                          {tb.typeName} · {t(s.label)}
                        </span>
                        {tb.sessionId ? (
                          <div className="mt-auto pt-2">
                            <div className="flex items-center gap-1 font-mono text-xl font-bold tabular-nums text-slate-900">
                              {tb.status === 'paused' && <Pause size={14} className="text-amber-600" />}
                              {fmtDuration(playMs)}
                            </div>
                            <div className="text-sm font-semibold tabular-nums">{fmtVnd(tb.timeAmount + tb.itemsTotal)}</div>
                            <div className="truncate text-xs text-slate-500">
                              {[tb.memberName, tb.pending > 0 ? t('{n} món chờ', { n: tb.pending }) : '', tb.deposit > 0 ? `${t('cọc')} ${fmtVnd(tb.deposit)}` : '']
                                .filter(Boolean)
                                .join(' · ')}
                            </div>
                          </div>
                        ) : tb.status === 'cleaning' && can('clean.confirm') ? (
                          <Button
                            className="mt-auto"
                            size="xs"
                            variant="outline"
                            onClick={(e) => {
                              e.stopPropagation();
                              clean.mutate(tb.id);
                            }}
                          >
                            <Sparkles size={14} /> {t('Đã dọn xong')}
                          </Button>
                        ) : (
                          <span className="mt-auto flex items-center gap-1 pt-2 text-xs text-slate-500">
                            {tb.peakNow && <Flame size={12} className="text-red-500" />}
                            {fmtVnd(tb.priceNow)}/{t('giờ')} · {t(tb.bandNow)}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
        </>
      )}
      </div>
      {opening && <OpenModal table={opening} onClose={() => setOpening(null)} onOpened={(id) => nav(`/session/${id}`)} />}
    </div>
  );
}

function OpenModal({ table, onClose, onOpened }: { table: MapTableDto; onClose: () => void; onOpened: (sessionId: string) => void }) {
  const [guests, setGuests] = useState(2);
  const [memberId, setMemberId] = useState('');
  const [key, resetKey] = useStableKey();
  const members = useQuery({ queryKey: ['members', ''], queryFn: () => api.get<MemberDto[]>('/members') });
  const open = useMutation({
    mutationFn: () => api.post<SessionDto>('/sessions', { tableId: table.id, clientKey: key(), guests, memberId: memberId || undefined }),
    onSuccess: (s) => {
      resetKey();
      onOpened(s.sessionId);
    },
    onError: (e) => toast(errMsg(e), 'error'),
  });
  return (
    <Modal
      open
      onClose={onClose}
      title={t('Mở bàn {name}', { name: table.name })}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            {t('Hủy')}
          </Button>
          <Button onClick={() => open.mutate()} loading={open.isPending}>
            {t('Mở bàn & bắt đầu tính giờ')}
          </Button>
        </>
      }
    >
      <div className="space-y-3">
        <p className="text-sm text-slate-600">
          {table.typeName} · {fmtVnd(table.priceNow)}/{t('giờ')} ({t(table.bandNow)})
        </p>
        <Field label={t('Số khách')}>
          <Input type="number" min={0} value={guests} onChange={(e) => setGuests(Number(e.target.value))} autoFocus />
        </Field>
        <Field label={t('Hội viên')}>
          <Select value={memberId} onChange={(e) => setMemberId(e.target.value)}>
            <option value="">{t('— Khách lẻ —')}</option>
            {(members.data ?? [])
              .filter((m) => m.active)
              .map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} {m.phone && `· ${m.phone}`}
                </option>
              ))}
          </Select>
        </Field>
      </div>
    </Modal>
  );
}

function Legend() {
  return (
    <span className="flex flex-wrap gap-3 text-xs">
      {(Object.keys(STATUS) as TableStatus[]).map((k) => (
        <span key={k} className="flex items-center gap-1">
          <span className={`h-2.5 w-2.5 rounded-full ${STATUS[k].dot}`} /> {t(STATUS[k].label)}
        </span>
      ))}
    </span>
  );
}
