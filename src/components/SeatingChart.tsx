import React from 'react';
import { Armchair, Check, Lock } from 'lucide-react';
import type { ClassSeat } from '../types';
import { SmartImage } from './SmartImage';

interface SeatingChartProps {
  classNameLabel: string;
  capacity?: number;
  seats: ClassSeat[];
  mode: 'view' | 'select';
  selectedSeat?: number;
  currentProfileId?: string;
  onSelectSeat?: (seatNumber: number, occupant?: ClassSeat) => void;
}

/**
 * Interactive 20-seat classroom layout (4 rows × 5 columns) matching
 * Minh Đức's capped 20-student class model.
 */
export const SeatingChart: React.FC<SeatingChartProps> = ({
  classNameLabel,
  capacity = 20,
  seats,
  mode,
  selectedSeat = 0,
  currentProfileId = '',
  onSelectSeat,
}) => {
  const seatMap = new Map<number, ClassSeat>();
  for (const s of seats) {
    seatMap.set(Number(s.seatNumber), s);
  }

  const totalSeats = Math.min(20, Math.max(1, capacity));
  const seatNumbers = Array.from({ length: totalSeats }, (_, idx) => idx + 1);
  const occupiedCount = seatNumbers.filter((n) => seatMap.has(n)).length;

  const rowLetters = ['A', 'B', 'C', 'D'];

  return (
    <div className="bg-[#f8f7f2] border border-[#e5e1d7] rounded-2xl p-4 sm:p-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <div className="text-[11px] font-semibold tracking-wider text-[#99763c] uppercase">
            Sơ đồ chỗ ngồi · 座位表
          </div>
          <h4 className="font-display text-lg font-semibold text-[#24332e] mt-0.5">
            {classNameLabel}
          </h4>
        </div>
        <div className="text-xs text-[#69756d] tabular-nums">
          Đã có người ngồi: <b className="text-[#24332e]">{occupiedCount}</b> / {totalSeats}
          <span className="mx-2 text-[#c8c4b8]">·</span>
          Còn trống: <b className="text-[#294b40]">{totalSeats - occupiedCount}</b>
        </div>
      </div>

      {/* Blackboard / Podium */}
      <div className="mb-5">
        <div className="flex items-center justify-between text-[10px] text-[#7c867f] mb-1.5 px-1">
          <span>Cửa trước</span>
          <span>Cửa sổ hướng Đông</span>
        </div>
        <div className="mx-auto max-w-md rounded-xl bg-[#213a33] text-[#f3ead6] py-2.5 px-4 text-center border border-[#34544b]">
          <div className="font-cn text-sm tracking-[0.25em] text-[#e5ca91]">讲 台</div>
          <div className="text-[11px] text-[#cbd7cf] mt-0.5">Bục giảng &amp; Bảng đen</div>
        </div>
      </div>

      {/* 4 rows x 5 seats grid */}
      <div className="overflow-x-auto pb-1">
        <div className="min-w-[560px] grid grid-cols-5 gap-2.5">
          {seatNumbers.map((num) => {
            const occupant = seatMap.get(num);
            const isMine = Boolean(occupant && currentProfileId && occupant.profileId === currentProfileId);
            const isOccupiedByOther = Boolean(occupant && !isMine);
            const isSelected = selectedSeat === num;
            const rowIndex = Math.floor((num - 1) / 5);
            const colIndex = ((num - 1) % 5) + 1;
            const seatLabel = `${rowLetters[rowIndex] || 'R'}${colIndex}`;

            const disabledInSelect = mode === 'select' && isOccupiedByOther;

            return (
              <button
                key={num}
                type="button"
                disabled={disabledInSelect}
                onClick={() => onSelectSeat?.(num, occupant)}
                className={`group relative text-left rounded-xl border p-2.5 min-h-[92px] flex flex-col justify-between transition-all ${
                  isSelected
                    ? 'bg-[#294b40] border-[#294b40] text-white shadow-sm ring-2 ring-[#e5ca91]'
                    : isMine
                      ? 'bg-[#e7f0ea] border-[#7aa088] text-[#1f3b31]'
                      : isOccupiedByOther
                        ? 'bg-[#fffefa] border-[#d9d4c7] text-[#24332e] hover:border-[#b5ae9c]'
                        : 'bg-[#f1f5f0] border-dashed border-[#b6c8b9] text-[#456254] hover:bg-[#e5eee6] hover:border-[#294b40]'
                } ${disabledInSelect ? 'cursor-not-allowed opacity-85' : 'cursor-pointer'}`}
              >
                <div className="flex items-center justify-between gap-1 w-full">
                  <span
                    className={`text-[10px] font-semibold tabular-nums ${
                      isSelected ? 'text-[#e5ca91]' : 'text-[#7c867f]'
                    }`}
                  >
                    #{String(num).padStart(2, '0')} · {seatLabel}
                  </span>
                  {isSelected ? (
                    <Check className="w-3.5 h-3.5 text-[#e5ca91]" />
                  ) : isOccupiedByOther && mode === 'select' ? (
                    <Lock className="w-3 h-3 text-[#9a8e7a]" />
                  ) : !occupant ? (
                    <Armchair className="w-3.5 h-3.5 opacity-60" />
                  ) : null}
                </div>

                {occupant ? (
                  <div className="flex items-center gap-2 mt-2 min-w-0">
                    <SmartImage
                      src={occupant.occupantAvatar}
                      alt={occupant.occupantName}
                      fallbackLabel={occupant.occupantName}
                      avatarMode
                      className="w-7 h-7 rounded-full object-cover shrink-0 text-[11px]"
                    />
                    <div className="min-w-0">
                      <div
                        className={`text-[11px] font-semibold truncate ${
                          isSelected ? 'text-white' : 'text-[#24332e]'
                        }`}
                      >
                        {occupant.occupantName}
                      </div>
                      <div
                        className={`text-[10px] truncate ${
                          isSelected ? 'text-[#dbe6df]' : 'text-[#7c867f]'
                        }`}
                      >
                        {isMine ? 'Ghế hiện tại' : occupant.occupantChinese || occupant.occupantCode || 'Đã có người'}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="mt-2">
                    <div
                      className={`text-[11px] font-medium ${
                        isSelected ? 'text-white' : 'text-[#506b59]'
                      }`}
                    >
                      {isSelected ? 'Ghế đã chọn' : 'Ghế trống'}
                    </div>
                    <div
                      className={`text-[10px] ${
                        isSelected ? 'text-[#dbe6df]' : 'text-[#7f8e83]'
                      }`}
                    >
                      {mode === 'select' ? 'Nhấn để chọn' : 'Chưa xếp người'}
                    </div>
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Back row label & legend */}
      <div className="mt-4 pt-3 border-t border-[#e5e1d7] flex flex-wrap items-center justify-between gap-3 text-[11px] text-[#69756d]">
        <div className="flex flex-wrap items-center gap-4">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-3 rounded bg-[#f1f5f0] border border-dashed border-[#8ca791]" />
            Ghế trống
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-3 rounded bg-[#fffefa] border border-[#cfc9ba]" />
            Đã có người ngồi
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-3 rounded bg-[#294b40]" />
            Ghế đang chọn
          </span>
        </div>
        <span className="text-[#8a948d]">Cuối lớp · Tủ đồ &amp; bảng tin</span>
      </div>
    </div>
  );
};
