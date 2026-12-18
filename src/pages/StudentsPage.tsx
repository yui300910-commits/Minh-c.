import React, { useMemo, useState } from 'react';
import { Plus, Search, Edit3, Trash2 } from 'lucide-react';
import type { AuthUserState, CharacterProfile, SchoolClass } from '../types';
import { SmartImage } from '../components/SmartImage';

interface StudentsPageProps {
  profiles: CharacterProfile[];
  classes: SchoolClass[];
  user: AuthUserState | null;
  onOpenArchiveForm: () => void;
  onDeleteProfile: (profile: CharacterProfile) => Promise<void>;
  onUpdateStudentQuick?: () => void;
  onNavigateToArchives: () => void;
}

export const StudentsPage: React.FC<StudentsPageProps> = ({
  profiles,
  classes,
  user,
  onOpenArchiveForm,
  onDeleteProfile,
  onNavigateToArchives,
}) => {
  const [search, setSearch] = useState('');
  const [classFilter, setClassFilter] = useState('all');

  const classMap = useMemo(() => new Map(classes.map((c) => [c.id, c])), [classes]);

  const students = useMemo(() => {
    const q = search.trim().toLowerCase();
    return profiles.filter((p) => {
      if (p.category !== 'student') return false;
      if (classFilter !== 'all' && p.classId !== classFilter) return false;
      if (!q) return true;
      const clsName = classMap.get(p.classId)?.name || '';
      return [p.name, p.chinese, p.code, clsName, p.club, p.roleTitle]
        .join(' ')
        .toLowerCase()
        .includes(q);
    });
  }, [profiles, search, classFilter, classMap]);

  const totalStudents = profiles.filter((p) => p.category === 'student').length;

  return (
    <div className="space-y-5 animate-page">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-[10px] tracking-[2px] uppercase text-[#c39a58] font-semibold mb-1.5">
            STUDENT DIRECTORY · 学生档案
          </div>
          <h1 className="font-display text-3xl font-semibold text-[#24332e]">
            Học sinh &amp; hồ sơ
          </h1>
          <p className="text-xs text-[#69756d] leading-relaxed max-w-2xl mt-1.5">
            Danh bạ học sinh toàn trường đồng bộ trực tiếp từ kho <b>Lưu trữ hồ sơ</b>. Mỗi học sinh gắn với một lớp và số ghế ngồi cố định (1–20) trên sơ đồ lớp.
          </p>
        </div>
        <div className="text-xs font-semibold text-[#294b40] tabular-nums">
          {totalStudents} học sinh
        </div>
      </div>

      {!user?.isAdmin && (
        <div className="bg-[#f1f2ee] border border-[#e3e5df] rounded-xl px-4 py-3 text-xs text-[#59655d] leading-relaxed">
          Người chơi có thể tạo hồ sơ học sinh mới và tự quản lý nhân vật của mình tại mục{' '}
          <button
            type="button"
            onClick={onNavigateToArchives}
            className="font-semibold text-[#294b40] underline"
          >
            Lưu trữ hồ sơ
          </button>
          . Quản trị viên ({'yui300910@gmail.com'}) có toàn quyền chỉnh sửa hoặc xóa mọi hồ sơ.
        </div>
      )}

      <div className="md-card p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <h3 className="font-display text-lg font-semibold text-[#24332e]">
            Danh sách học sinh
          </h3>
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={classFilter}
              onChange={(e) => setClassFilter(e.target.value)}
              className="md-input text-xs py-2 w-auto min-w-[140px]"
            >
              <option value="all">Tất cả 18 lớp</option>
              {classes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-[#7c867f] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Tìm tên, mã số, lớp..."
                className="md-input pl-8 text-xs py-2 w-52"
              />
            </div>
            <button
              type="button"
              onClick={onOpenArchiveForm}
              className="md-btn md-btn-primary text-xs py-2"
            >
              <Plus className="w-3.5 h-3.5" />
              Thêm học sinh
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse min-w-[740px]">
            <thead>
              <tr className="bg-[#f7f6f1] text-left text-[10px] tracking-wider uppercase text-[#7c867f]">
                <th className="py-3 px-3">Học sinh</th>
                <th className="py-3 px-3">Mã số</th>
                <th className="py-3 px-3">Lớp / Ghế</th>
                <th className="py-3 px-3">Tuổi</th>
                <th className="py-3 px-3">Số dư (NDT)</th>
                <th className="py-3 px-3">Điểm</th>
                <th className="py-3 px-3">Trạng thái</th>
                <th className="py-3 px-3 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {students.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-10 text-center text-xs text-[#69756d]">
                    <div className="font-display text-lg text-[#24332e] mb-1">
                      Chưa có hồ sơ học sinh
                    </div>
                    Danh bạ đang trống. Hãy đăng ký hồ sơ học sinh đầu tiên tại mục Lưu trữ hồ sơ.
                  </td>
                </tr>
              ) : (
                students.map((s) => {
                  const cls = classMap.get(s.classId);
                  const canEdit = Boolean(user && (user.isAdmin || s.ownerUid === user.uid));
                  return (
                    <tr key={s.id} className="border-t border-[#e8e5dc] text-xs">
                      <td className="py-3 px-3">
                        <div className="flex items-center gap-2.5 min-w-[160px]">
                          <SmartImage
                            src={s.avatar}
                            alt={s.name}
                            fallbackLabel={s.name}
                            avatarMode
                            className="w-9 h-9 rounded-full object-cover shrink-0 text-xs"
                          />
                          <div>
                            <div className="font-semibold text-[#24332e]">{s.name}</div>
                            <div className="text-[11px] text-[#7c867f] font-cn">
                              {s.chinese || s.roleTitle}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-3 tabular-nums text-[#59655d]">{s.code || '—'}</td>
                      <td className="py-3 px-3">
                        <span className="font-semibold text-[#24332e]">
                          {cls?.name || 'Chưa xếp lớp'}
                        </span>
                        <span className="text-[#7c867f]">
                          {s.seatNumber ? ` · Ghế #${String(s.seatNumber).padStart(2, '0')}` : ''}
                        </span>
                      </td>
                      <td className="py-3 px-3 tabular-nums">{s.age || '—'}</td>
                      <td className="py-3 px-3 tabular-nums font-medium text-[#294b40]">
                        ¥{Number(s.balance || 0).toLocaleString('vi-VN')}
                      </td>
                      <td className="py-3 px-3 tabular-nums font-medium">
                        {Number(s.points || 0).toLocaleString('vi-VN')}
                      </td>
                      <td className="py-3 px-3 text-[#456254]">{s.status}</td>
                      <td className="py-3 px-3 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={onNavigateToArchives}
                            className="md-btn py-1 px-2 text-[11px]"
                            title="Xem / Sửa trong Lưu trữ hồ sơ"
                          >
                            <Edit3 className="w-3 h-3" />
                            Hồ sơ
                          </button>
                          {canEdit && (
                            <button
                              type="button"
                              onClick={() => {
                                if (window.confirm(`Xóa học sinh "${s.name}"?`)) {
                                  void onDeleteProfile(s);
                                }
                              }}
                              className="md-btn md-btn-danger py-1 px-2 text-[11px]"
                              aria-label="Xóa"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
