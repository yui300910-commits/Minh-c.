import React, { useMemo, useState } from 'react';
import { Plus, Search, Trash2, Edit3 } from 'lucide-react';
import type { AuthUserState, CharacterProfile, SchoolClass } from '../types';
import { SmartImage } from '../components/SmartImage';

interface StaffPageProps {
  profiles: CharacterProfile[];
  classes: SchoolClass[];
  user: AuthUserState | null;
  onOpenArchiveForm: () => void;
  onNavigateToArchives: () => void;
  onDeleteProfile: (profile: CharacterProfile) => Promise<void>;
}

export const StaffPage: React.FC<StaffPageProps> = ({
  profiles,
  classes,
  user,
  onOpenArchiveForm,
  onNavigateToArchives,
  onDeleteProfile,
}) => {
  const [search, setSearch] = useState('');

  const allStaff = useMemo(
    () => profiles.filter((p) => p.category !== 'student'),
    [profiles]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return allStaff;
    return allStaff.filter((t) =>
      [t.name, t.chinese, t.code, t.roleTitle, t.department, t.office]
        .join(' ')
        .toLowerCase()
        .includes(q)
    );
  }, [allStaff, search]);

  const teachersCount = allStaff.filter((t) =>
    (t.roleTitle || '').toLowerCase().includes('giáo viên')
  ).length;
  const leadersCount = allStaff.filter(
    (t) =>
      t.category === 'leadership' ||
      (t.roleTitle || '').toLowerCase().includes('hiệu trưởng') ||
      (t.roleTitle || '').toLowerCase().includes('thư ký')
  ).length;
  const homeroomCount = classes.filter(
    (c) => c.teacherId && allStaff.some((s) => s.id === c.teacherId)
  ).length;

  return (
    <div className="space-y-5 animate-page">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-[10px] tracking-[2px] uppercase text-[#c39a58] font-semibold mb-1.5">
            FACULTY &amp; STAFF · 教职员档案
          </div>
          <h1 className="font-display text-3xl font-semibold text-[#24332e]">
            Giáo viên &amp; nhân sự
          </h1>
          <p className="text-xs text-[#69756d] leading-relaxed max-w-3xl mt-1.5">
            Danh bạ ban giám hiệu (hiệu trưởng, hiệu phó, thư ký), giáo viên bộ môn, giáo viên chủ nhiệm, cố vấn học đường và nhân viên trường. Đồng bộ từ mục <b>Lưu trữ hồ sơ</b>.
          </p>
        </div>
        <span className="text-xs font-semibold text-[#294b40] tabular-nums">
          {allStaff.length} nhân sự
        </span>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="bg-[#fffefa] border border-[#e5e1d7] rounded-[14px] p-4">
          <div className="text-xs text-[#69756d]">Tổng nhân sự</div>
          <div className="font-display text-2xl mt-1 tabular-nums">{allStaff.length}</div>
          <div className="text-[11px] text-[#7c867f]">Đang được ghi nhận</div>
        </div>
        <div className="bg-[#fffefa] border border-[#e5e1d7] rounded-[14px] p-4">
          <div className="text-xs text-[#69756d]">Giáo viên bộ môn</div>
          <div className="font-display text-2xl mt-1 tabular-nums">{teachersCount}</div>
          <div className="text-[11px] text-[#7c867f]">Giảng dạy chính khóa</div>
        </div>
        <div className="bg-[#fffefa] border border-[#e5e1d7] rounded-[14px] p-4">
          <div className="text-xs text-[#69756d]">BGH &amp; Thư ký</div>
          <div className="font-display text-2xl mt-1 tabular-nums">{leadersCount}</div>
          <div className="text-[11px] text-[#7c867f]">Quản lý &amp; điều hành</div>
        </div>
        <div className="bg-[#fffefa] border border-[#e5e1d7] rounded-[14px] p-4">
          <div className="text-xs text-[#69756d]">Chủ nhiệm lớp</div>
          <div className="font-display text-2xl mt-1 tabular-nums">{homeroomCount}</div>
          <div className="text-[11px] text-[#7c867f]">Trên tổng 18 lớp</div>
        </div>
      </div>

      <div className="md-card p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <h3 className="font-display text-lg font-semibold text-[#24332e]">
            Danh bạ nhân sự
          </h3>
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-[#7c867f] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Tìm tên, môn học, chức vụ..."
                className="md-input pl-8 text-xs py-2 w-56"
              />
            </div>
            <button
              type="button"
              onClick={onOpenArchiveForm}
              className="md-btn md-btn-primary text-xs py-2"
            >
              <Plus className="w-3.5 h-3.5" />
              Thêm giáo viên / BGH
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse min-w-[680px]">
            <thead>
              <tr className="bg-[#f7f6f1] text-left text-[10px] tracking-wider uppercase text-[#7c867f]">
                <th className="py-3 px-3">Nhân sự</th>
                <th className="py-3 px-3">Chức danh</th>
                <th className="py-3 px-3">Bộ môn / phòng ban</th>
                <th className="py-3 px-3">Phòng làm việc</th>
                <th className="py-3 px-3">Lớp chủ nhiệm</th>
                <th className="py-3 px-3 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-xs text-[#69756d]">
                    <div className="font-display text-lg text-[#24332e] mb-1">
                      Chưa có giáo viên hoặc nhân viên
                    </div>
                    Danh bạ nhân sự đang trống. Hãy thêm hồ sơ hiệu trưởng, hiệu phó, thư ký hoặc giáo viên tại mục Lưu trữ hồ sơ.
                  </td>
                </tr>
              ) : (
                filtered.map((t) => {
                  const homeroom = classes.find((c) => c.teacherId === t.id || c.id === t.homeroomClassId);
                  const canEdit = Boolean(user && (user.isAdmin || t.ownerUid === user.uid));
                  return (
                    <tr key={t.id} className="border-t border-[#e8e5dc] text-xs">
                      <td className="py-3 px-3">
                        <div className="flex items-center gap-2.5 min-w-[160px]">
                          <SmartImage
                            src={t.avatar}
                            alt={t.name}
                            fallbackLabel={t.name}
                            avatarMode
                            className="w-9 h-9 rounded-full object-cover shrink-0 text-xs"
                          />
                          <div>
                            <div className="font-semibold text-[#24332e]">{t.name}</div>
                            <div className="text-[11px] text-[#7c867f] font-cn">
                              {t.chinese || t.code}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-3 font-medium text-[#294b40]">{t.roleTitle}</td>
                      <td className="py-3 px-3">{t.department || '—'}</td>
                      <td className="py-3 px-3 text-[#69756d]">{t.office || '—'}</td>
                      <td className="py-3 px-3">{homeroom ? homeroom.name : '—'}</td>
                      <td className="py-3 px-3 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={onNavigateToArchives}
                            className="md-btn py-1 px-2 text-[11px]"
                          >
                            <Edit3 className="w-3 h-3" />
                            Hồ sơ
                          </button>
                          {canEdit && (
                            <button
                              type="button"
                              onClick={() => {
                                if (window.confirm(`Xóa nhân sự "${t.name}"?`)) {
                                  void onDeleteProfile(t);
                                }
                              }}
                              className="md-btn md-btn-danger py-1 px-2 text-[11px]"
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
