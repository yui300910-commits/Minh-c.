import React, { useMemo, useState } from 'react';
import { Settings2, Users, X, Check } from 'lucide-react';
import type {
  AuthUserState,
  CharacterProfile,
  ClassSeat,
  SchoolClass,
} from '../types';
import { MAX_CLASS_CAPACITY } from '../constants';
import { SeatingChart } from '../components/SeatingChart';
import { SmartImage } from '../components/SmartImage';

interface ClassesPageProps {
  classes: SchoolClass[];
  profiles: CharacterProfile[];
  seatsByClass: Record<string, ClassSeat[]>;
  user: AuthUserState | null;
  onSaveClass: (cls: SchoolClass) => Promise<void>;
  onAssignSeatAdmin: (
    classId: string,
    seatNumber: number,
    profile: CharacterProfile
  ) => Promise<void>;
  onOpenArchiveForm: () => void;
  onToast: (msg: string) => void;
}

export const ClassesPage: React.FC<ClassesPageProps> = ({
  classes,
  profiles,
  seatsByClass,
  user,
  onSaveClass,
  onAssignSeatAdmin,
  onOpenArchiveForm,
  onToast,
}) => {
  const [selectedClassId, setSelectedClassId] = useState(classes[0]?.id || 'g1-1');
  const [gradeFilter, setGradeFilter] = useState<'all' | '高一' | '高二' | '高三'>('all');
  const [editingClass, setEditingClass] = useState<SchoolClass | null>(null);
  const [savingClass, setSavingClass] = useState(false);

  // Admin seat assignment modal
  const [assignSeatModal, setAssignSeatModal] = useState<{
    seatNumber: number;
    occupant?: ClassSeat;
  } | null>(null);
  const [pickedStudentId, setPickedStudentId] = useState('');

  const staffList = useMemo(
    () => profiles.filter((p) => p.category !== 'student'),
    [profiles]
  );
  const staffMap = useMemo(() => new Map(staffList.map((s) => [s.id, s])), [staffList]);

  const activeStudents = useMemo(
    () =>
      profiles.filter(
        (p) =>
          p.category === 'student' &&
          p.status !== 'Đã tốt nghiệp' &&
          p.status !== 'Đã chuyển trường'
      ),
    [profiles]
  );

  const selectedClass = classes.find((c) => c.id === selectedClassId) || classes[0];
  const selectedSeats = selectedClass ? seatsByClass[selectedClass.id] || [] : [];
  const selectedRoster = selectedClass
    ? activeStudents
        .filter((s) => s.classId === selectedClass.id)
        .sort((a, b) => (a.seatNumber || 99) - (b.seatNumber || 99))
    : [];

  const visibleClasses =
    gradeFilter === 'all' ? classes : classes.filter((c) => c.grade === gradeFilter);

  const totalCapacity = classes.reduce((s, c) => s + Number(c.capacity || MAX_CLASS_CAPACITY), 0);
  const homeroomFilled = classes.filter((c) => c.teacherId && staffMap.has(c.teacherId)).length;

  const handleSaveClass = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingClass || !user?.isAdmin) return;
    const cap = Number(editingClass.capacity);
    if (!Number.isInteger(cap) || cap < 1 || cap > MAX_CLASS_CAPACITY) {
      onToast(`Sức chứa mỗi lớp chỉ được phép từ 1 đến ${MAX_CLASS_CAPACITY} học sinh.`);
      return;
    }
    setSavingClass(true);
    try {
      await onSaveClass({ ...editingClass, capacity: cap });
      setEditingClass(null);
      onToast('Đã lưu thiết lập lớp học.');
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Không lưu được lớp học.');
    } finally {
      setSavingClass(false);
    }
  };

  const handleSeatClick = (seatNumber: number, occupant?: ClassSeat) => {
    if (user?.isAdmin) {
      setAssignSeatModal({ seatNumber, occupant });
      setPickedStudentId(occupant?.profileId || '');
    } else if (occupant) {
      onToast(`Ghế #${String(seatNumber).padStart(2, '0')}: ${occupant.occupantName}`);
    } else {
      onToast(`Ghế #${String(seatNumber).padStart(2, '0')} đang trống. Vào Lưu trữ hồ sơ để đăng ký ngồi chỗ này!`);
    }
  };

  const handleAssignSubmit = async () => {
    if (!assignSeatModal || !selectedClass || !pickedStudentId) return;
    const target = profiles.find((p) => p.id === pickedStudentId);
    if (!target) return;
    try {
      await onAssignSeatAdmin(selectedClass.id, assignSeatModal.seatNumber, target);
      setAssignSeatModal(null);
      onToast(`Đã xếp ${target.name} vào ghế #${assignSeatModal.seatNumber} lớp ${selectedClass.name}.`);
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Không thể xếp chỗ.');
    }
  };

  return (
    <div className="space-y-5 animate-page">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-[10px] tracking-[2px] uppercase text-[#c39a58] font-semibold mb-1.5">
            ACADEMIC STRUCTURE · 班级编制
          </div>
          <h1 className="font-display text-3xl font-semibold text-[#24332e]">
            Lớp học &amp; sĩ số
          </h1>
          <p className="text-xs text-[#69756d] leading-relaxed max-w-3xl mt-1.5">
            Ba khối trung học phổ thông Trung Quốc: 高一 (lớp 10), 高二 (lớp 11), 高三 (lớp 12). Mỗi khối có 6 lớp; <b>mỗi lớp tối đa 20 học sinh</b> và đi kèm sơ đồ chỗ ngồi 4×5 riêng.
          </p>
        </div>
        <span className="text-xs font-semibold text-[#294b40]">18 lớp · 20 chỗ / lớp</span>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="bg-[#fffefa] border border-[#e5e1d7] rounded-[14px] p-4">
          <div className="text-xs text-[#69756d]">Số lớp</div>
          <div className="font-display text-2xl mt-1 tabular-nums">{classes.length}</div>
          <div className="text-[11px] text-[#7c867f]">6 lớp mỗi khối</div>
        </div>
        <div className="bg-[#fffefa] border border-[#e5e1d7] rounded-[14px] p-4">
          <div className="text-xs text-[#69756d]">Sĩ số hiện tại</div>
          <div className="font-display text-2xl mt-1 tabular-nums">{activeStudents.length}</div>
          <div className="text-[11px] text-[#7c867f]">Toàn trường</div>
        </div>
        <div className="bg-[#fffefa] border border-[#e5e1d7] rounded-[14px] p-4">
          <div className="text-xs text-[#69756d]">Chỉ tiêu toàn trường</div>
          <div className="font-display text-2xl mt-1 tabular-nums">{totalCapacity}</div>
          <div className="text-[11px] text-[#7c867f]">Tối đa 20 học sinh / lớp</div>
        </div>
        <div className="bg-[#fffefa] border border-[#e5e1d7] rounded-[14px] p-4">
          <div className="text-xs text-[#69756d]">Giáo viên chủ nhiệm</div>
          <div className="font-display text-2xl mt-1 tabular-nums">
            {homeroomFilled} / {classes.length}
          </div>
          <div className="text-[11px] text-[#7c867f]">Đã phân công</div>
        </div>
      </div>

      {/* Selected Class Seating Chart & Roster */}
      {selectedClass && (
        <section className="md-card p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-[11px] text-[#7c867f]">
                {selectedClass.level} · Phòng {selectedClass.room} · GVCN:{' '}
                <b className="text-[#24332e]">
                  {staffMap.get(selectedClass.teacherId)?.name || 'Chưa phân công'}
                </b>
              </div>
              <h2 className="font-display text-2xl font-semibold text-[#24332e]">
                Lớp {selectedClass.name}
              </h2>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onOpenArchiveForm}
                className="md-btn md-btn-primary text-xs"
              >
                Đăng ký vào lớp này
              </button>
              {user?.isAdmin && (
                <button
                  type="button"
                  onClick={() => setEditingClass({ ...selectedClass })}
                  className="md-btn text-xs"
                >
                  <Settings2 className="w-3.5 h-3.5" />
                  Điều chỉnh lớp
                </button>
              )}
            </div>
          </div>

          <SeatingChart
            classNameLabel={`${selectedClass.name} · Phòng ${selectedClass.room}`}
            capacity={selectedClass.capacity}
            seats={selectedSeats}
            mode="view"
            onSelectSeat={handleSeatClick}
          />

          {/* Roster Table */}
          <div>
            <div className="flex items-center justify-between gap-2 mb-3">
              <h3 className="font-display text-lg font-semibold text-[#24332e] flex items-center gap-2">
                <Users className="w-4 h-4 text-[#294b40]" />
                Danh sách học sinh · {selectedClass.name}
              </h3>
              <span className="text-xs text-[#69756d] tabular-nums">
                {selectedRoster.length} / {selectedClass.capacity} học sinh
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse min-w-[600px]">
                <thead>
                  <tr className="bg-[#f7f6f1] text-left text-[10px] tracking-wider uppercase text-[#7c867f]">
                    <th className="py-2.5 px-3">Ghế</th>
                    <th className="py-2.5 px-3">Học sinh</th>
                    <th className="py-2.5 px-3">Mã số</th>
                    <th className="py-2.5 px-3">Chức vụ / CLB</th>
                    <th className="py-2.5 px-3">Điểm năng nổ</th>
                    <th className="py-2.5 px-3">Trạng thái</th>
                  </tr>
                </thead>
                <tbody>
                  {selectedRoster.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-xs text-[#69756d]">
                        Lớp chưa có học sinh. Sĩ số hiện tại: 0 / {selectedClass.capacity}.
                      </td>
                    </tr>
                  ) : (
                    selectedRoster.map((s) => (
                      <tr key={s.id} className="border-t border-[#e8e5dc] text-xs">
                        <td className="py-2.5 px-3 font-semibold text-[#294b40] tabular-nums">
                          #{String(s.seatNumber || 0).padStart(2, '0')}
                        </td>
                        <td className="py-2.5 px-3">
                          <div className="flex items-center gap-2.5">
                            <SmartImage
                              src={s.avatar}
                              alt={s.name}
                              fallbackLabel={s.name}
                              avatarMode
                              className="w-7 h-7 rounded-full object-cover text-[11px]"
                            />
                            <div>
                              <div className="font-semibold text-[#24332e]">{s.name}</div>
                              <div className="text-[10px] text-[#7c867f] font-cn">{s.chinese}</div>
                            </div>
                          </div>
                        </td>
                        <td className="py-2.5 px-3 tabular-nums">{s.code || '—'}</td>
                        <td className="py-2.5 px-3">{s.club || s.roleTitle || '—'}</td>
                        <td className="py-2.5 px-3 tabular-nums font-medium">
                          {Number(s.points || 0).toLocaleString('vi-VN')}
                        </td>
                        <td className="py-2.5 px-3 text-[#456254]">{s.status}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}

      {/* 18 Classes Grid */}
      <section className="md-card p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <h3 className="font-display text-xl font-semibold text-[#24332e]">
              Sơ đồ lớp theo khối
            </h3>
            <span className="text-[11px] text-[#7c867f] font-cn">班级名单</span>
          </div>
          <div className="flex items-center gap-1 p-1 bg-[#f2f0e9] rounded-xl">
            {(['all', '高一', '高二', '高三'] as const).map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => setGradeFilter(g)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  gradeFilter === g
                    ? 'bg-[#fffefa] text-[#24332e] shadow-sm'
                    : 'text-[#69756d] hover:text-[#24332e]'
                }`}
              >
                {g === 'all' ? 'Tất cả (18)' : `Khối ${g}`}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {visibleClasses.map((c) => {
            const count = activeStudents.filter((s) => s.classId === c.id).length;
            const teacher = staffMap.get(c.teacherId);
            const pct = c.capacity ? Math.min(100, Math.round((count / c.capacity) * 100)) : 0;
            const isActive = c.id === selectedClass?.id;

            return (
              <div
                key={c.id}
                className={`rounded-2xl border p-4 transition-all ${
                  isActive
                    ? 'bg-[#f1f5f0] border-[#294b40]'
                    : 'bg-[#fffefa] border-[#e5e1d7] hover:border-[#b9c2b8]'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h4 className="font-display text-xl font-semibold text-[#24332e]">
                      {c.name}
                    </h4>
                    <p className="text-[11px] text-[#69756d] mt-1">
                      {c.level} · Phòng {c.room}
                      <br />
                      GVCN: {teacher ? teacher.name : 'Chưa phân công'}
                    </p>
                  </div>
                  <span className="font-cn text-xs text-[#99763c] font-semibold">
                    {c.grade}
                  </span>
                </div>

                <div className="flex justify-between text-[11px] text-[#69756d] mt-3.5 pt-3 border-t border-[#e5e1d7] tabular-nums">
                  <span>
                    {count} / {c.capacity} học sinh
                  </span>
                  <span>{pct}%</span>
                </div>
                <div className="h-1.5 rounded-full bg-[#e9ede7] mt-1.5 overflow-hidden">
                  <div
                    className="h-full bg-[#3d6658] rounded-full transition-all"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <div className="flex items-center gap-2 mt-3.5">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedClassId(c.id);
                      window.scrollTo({ top: 140, behavior: 'smooth' });
                    }}
                    className="md-btn text-[11px] py-1.5 px-3"
                  >
                    Xem sơ đồ 20 chỗ
                  </button>
                  {user?.isAdmin && (
                    <button
                      type="button"
                      onClick={() => setEditingClass({ ...c })}
                      className="md-btn text-[11px] py-1.5 px-3"
                    >
                      Điều chỉnh
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Admin Edit Class Modal */}
      {editingClass && user?.isAdmin && (
        <div
          className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4"
          onClick={() => setEditingClass(null)}
        >
          <form
            onSubmit={handleSaveClass}
            onClick={(e) => e.stopPropagation()}
            className="bg-[#fffefa] border border-[#e5e1d7] rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-xl font-semibold text-[#24332e]">
                Điều chỉnh lớp {editingClass.name}
              </h3>
              <button
                type="button"
                onClick={() => setEditingClass(null)}
                className="text-[#7c867f] hover:text-[#24332e]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div>
              <label className="md-label">Phòng học</label>
              <input
                className="md-input"
                value={editingClass.room}
                onChange={(e) =>
                  setEditingClass({ ...editingClass, room: e.target.value })
                }
              />
            </div>
            <div>
              <label className="md-label">Sức chứa (tối đa 20 chỗ)</label>
              <input
                type="number"
                min={1}
                max={MAX_CLASS_CAPACITY}
                className="md-input tabular-nums"
                value={editingClass.capacity}
                onChange={(e) =>
                  setEditingClass({
                    ...editingClass,
                    capacity: Number(e.target.value || MAX_CLASS_CAPACITY),
                  })
                }
              />
            </div>
            <div>
              <label className="md-label">Giáo viên chủ nhiệm</label>
              <select
                className="md-input"
                value={editingClass.teacherId || ''}
                onChange={(e) =>
                  setEditingClass({ ...editingClass, teacherId: e.target.value })
                }
              >
                <option value="">Chưa phân công</option>
                {staffList.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name} · {t.roleTitle}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingClass(null)}
                className="md-btn"
              >
                Đóng
              </button>
              <button
                type="submit"
                disabled={savingClass}
                className="md-btn md-btn-primary"
              >
                <Check className="w-4 h-4" />
                {savingClass ? 'Đang lưu...' : 'Lưu lớp học'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Admin Quick Seat Assignment Modal */}
      {assignSeatModal && selectedClass && user?.isAdmin && (
        <div
          className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4"
          onClick={() => setAssignSeatModal(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-[#fffefa] border border-[#e5e1d7] rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4"
          >
            <h3 className="font-display text-xl font-semibold text-[#24332e]">
              Xếp chỗ ghế #{String(assignSeatModal.seatNumber).padStart(2, '0')} · {selectedClass.name}
            </h3>
            <p className="text-xs text-[#69756d]">
              Hiện tại:{' '}
              <b>
                {assignSeatModal.occupant
                  ? assignSeatModal.occupant.occupantName
                  : 'Ghế đang trống'}
              </b>
            </p>
            <div>
              <label className="md-label">Chọn học sinh xếp vào ghế này</label>
              <select
                className="md-input"
                value={pickedStudentId}
                onChange={(e) => setPickedStudentId(e.target.value)}
              >
                <option value="">— Chọn học sinh —</option>
                {activeStudents.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.code || 'HS'})
                  </option>
                ))}
              </select>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setAssignSeatModal(null)}
                className="md-btn"
              >
                Đóng
              </button>
              <button
                type="button"
                disabled={!pickedStudentId}
                onClick={handleAssignSubmit}
                className="md-btn md-btn-primary"
              >
                Xác nhận xếp ghế
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
