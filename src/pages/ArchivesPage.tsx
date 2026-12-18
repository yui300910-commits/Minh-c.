import React, { useEffect, useMemo, useState } from 'react';
import {
  Plus,
  Search,
  Eye,
  Edit3,
  Trash2,
  X,
  UserCheck,
  Sparkles,
  Armchair,
} from 'lucide-react';
import type {
  ApprovalStatus,
  AuthUserState,
  CharacterProfile,
  ClassSeat,
  ProfileCategory,
  SchoolClass,
} from '../types';
import {
  DEPARTMENTS,
  LEADERSHIP_ROLES,
  STAFF_ROLES,
  STAFF_STATUSES,
  STUDENT_STATUSES,
} from '../constants';
import { SeatingChart } from '../components/SeatingChart';
import { SmartImage } from '../components/SmartImage';
import { ImageField } from '../components/ImageField';

interface ArchivesPageProps {
  profiles: CharacterProfile[];
  classes: SchoolClass[];
  seatsByClass: Record<string, ClassSeat[]>;
  user: AuthUserState | null;
  autoOpenForm?: boolean;
  onAutoFormConsumed?: () => void;
  onSaveProfile: (
    data: Omit<CharacterProfile, 'id' | 'createdAt' | 'updatedAt'> & { id?: string },
    existing?: CharacterProfile | null
  ) => Promise<void>;
  onDeleteProfile: (profile: CharacterProfile) => Promise<void>;
  onRequestLogin: () => void;
  onToast: (msg: string) => void;
}

type ArchiveFilter = 'all' | 'mine' | 'student' | 'leadership' | 'staff';

function emptyForm(ownerUid: string, ownerLabel: string, defaultClassId: string) {
  return {
    ownerUid,
    ownerLabel,
    category: 'student' as ProfileCategory,
    roleTitle: 'Học sinh',
    name: '',
    chinese: '',
    nickname: '',
    code: '',
    gender: '',
    age: 16,
    birthday: '',
    height: '',
    weight: '',
    bloodType: '',
    zodiac: '',
    origin: '',
    family: '',
    appearance: '',
    personality: '',
    hobbies: '',
    weakness: '',
    academic: '',
    department: 'Ban giám hiệu',
    office: '',
    club: '',
    status: 'Đang theo học',
    approvalStatus: 'Đã lưu trữ' as ApprovalStatus,
    classId: defaultClassId,
    homeroomClassId: '',
    seatNumber: 0,
    balance: 1000,
    points: 0,
    missionsCompleted: 0,
    bio: '',
    relations: '',
    goal: '',
    quote: '',
    tags: '',
    avatar: '',
    cover: '',
  };
}

export const ArchivesPage: React.FC<ArchivesPageProps> = ({
  profiles,
  classes,
  seatsByClass,
  user,
  autoOpenForm,
  onAutoFormConsumed,
  onSaveProfile,
  onDeleteProfile,
  onRequestLogin,
  onToast,
}) => {
  const [filter, setFilter] = useState<ArchiveFilter>('all');
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingProfile, setEditingProfile] = useState<CharacterProfile | null>(null);
  const [viewingProfile, setViewingProfile] = useState<CharacterProfile | null>(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(() =>
    emptyForm(user?.uid || '', user?.displayName || '', classes[0]?.id || 'g1-1')
  );

  const classMap = useMemo(() => new Map(classes.map((c) => [c.id, c])), [classes]);

  const myCount = useMemo(
    () => (user ? profiles.filter((p) => p.ownerUid === user.uid).length : 0),
    [profiles, user]
  );

  useEffect(() => {
    if (autoOpenForm) {
      openCreate();
      onAutoFormConsumed?.();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoOpenForm]);

  const openCreate = () => {
    if (!user) {
      onToast('Vui lòng đăng nhập Google trước để tạo và lưu trữ hồ sơ nhân vật.');
      setShowForm(true);
      setEditingProfile(null);
      setForm(emptyForm('', '', classes[0]?.id || 'g1-1'));
      return;
    }
    setEditingProfile(null);
    setForm(emptyForm(user.uid, user.displayName || 'Người chơi', classes[0]?.id || 'g1-1'));
    setShowForm(true);
    setTimeout(() => {
      document.getElementById('archive-form-panel')?.scrollIntoView({ behavior: 'smooth' });
    }, 60);
  };

  const openEdit = (profile: CharacterProfile) => {
    setEditingProfile(profile);
    setForm({
      ownerUid: profile.ownerUid,
      ownerLabel: profile.ownerLabel || '',
      category: profile.category,
      roleTitle: profile.roleTitle,
      name: profile.name,
      chinese: profile.chinese || '',
      nickname: profile.nickname || '',
      code: profile.code || '',
      gender: profile.gender || '',
      age: Number(profile.age || 0),
      birthday: profile.birthday || '',
      height: profile.height || '',
      weight: profile.weight || '',
      bloodType: profile.bloodType || '',
      zodiac: profile.zodiac || '',
      origin: profile.origin || '',
      family: profile.family || '',
      appearance: profile.appearance || '',
      personality: profile.personality || '',
      hobbies: profile.hobbies || '',
      weakness: profile.weakness || '',
      academic: profile.academic || '',
      department: profile.department || 'Ban giám hiệu',
      office: profile.office || '',
      club: profile.club || '',
      status: profile.status || (profile.category === 'student' ? 'Đang theo học' : 'Đang công tác'),
      approvalStatus: profile.approvalStatus || 'Đã lưu trữ',
      classId: profile.classId || classes[0]?.id || 'g1-1',
      homeroomClassId: profile.homeroomClassId || '',
      seatNumber: Number(profile.seatNumber || 0),
      balance: Number(profile.balance || 0),
      points: Number(profile.points || 0),
      missionsCompleted: Number(profile.missionsCompleted || 0),
      bio: profile.bio || '',
      relations: profile.relations || '',
      goal: profile.goal || '',
      quote: profile.quote || '',
      tags: profile.tags || '',
      avatar: profile.avatar || '',
      cover: profile.cover || '',
    });
    setShowForm(true);
    setTimeout(() => {
      document.getElementById('archive-form-panel')?.scrollIntoView({ behavior: 'smooth' });
    }, 60);
  };

  const handleCategoryChange = (cat: ProfileCategory) => {
    setForm((prev) => ({
      ...prev,
      category: cat,
      roleTitle:
        cat === 'student'
          ? 'Học sinh'
          : cat === 'leadership'
            ? 'Hiệu trưởng'
            : 'Giáo viên bộ môn',
      status: cat === 'student' ? 'Đang theo học' : 'Đang công tác',
      classId: cat === 'student' ? prev.classId || classes[0]?.id || 'g1-1' : '',
      seatNumber: cat === 'student' ? prev.seatNumber : 0,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      onToast('Bạn cần đăng nhập Google trước khi nộp hồ sơ.');
      onRequestLogin();
      return;
    }
    if (!form.name.trim()) {
      onToast('Vui lòng nhập họ và tên nhân vật.');
      return;
    }
    if (form.category === 'student') {
      if (!form.classId) {
        onToast('Vui lòng chọn lớp học cho học sinh.');
        return;
      }
      if (!form.seatNumber || form.seatNumber < 1 || form.seatNumber > 20) {
        onToast('Vui lòng chọn một chỗ ngồi trống (1–20) trên sơ đồ lớp học.');
        return;
      }
    }

    const prefix =
      form.category === 'student'
        ? 'MD'
        : form.category === 'leadership'
          ? 'MD-BGH'
          : 'MD-NV';
    const generatedCode =
      form.code.trim() ||
      `${prefix}-${new Date().getFullYear()}-${String(profiles.length + 1).padStart(4, '0')}`;

    setSaving(true);
    try {
      await onSaveProfile(
        {
          ...(editingProfile ? { id: editingProfile.id } : {}),
          ...form,
          name: form.name.trim(),
          code: generatedCode,
          ownerUid: editingProfile ? editingProfile.ownerUid : user.uid,
          ownerLabel: form.ownerLabel.trim() || user.displayName || 'Người chơi',
        },
        editingProfile
      );
      setShowForm(false);
      setEditingProfile(null);
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Không thể lưu hồ sơ.');
    } finally {
      setSaving(false);
    }
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return profiles.filter((p) => {
      if (filter === 'mine' && (!user || p.ownerUid !== user.uid)) return false;
      if (filter === 'student' && p.category !== 'student') return false;
      if (filter === 'leadership' && p.category !== 'leadership') return false;
      if (filter === 'staff' && p.category !== 'staff') return false;
      if (!q) return true;
      const clsName = classMap.get(p.classId)?.name || '';
      return [
        p.name,
        p.chinese,
        p.nickname,
        p.code,
        p.roleTitle,
        p.department,
        p.club,
        p.ownerLabel,
        clsName,
        p.tags,
      ]
        .join(' ')
        .toLowerCase()
        .includes(q);
    });
  }, [profiles, filter, search, user, classMap]);

  const currentClassObj = classMap.get(form.classId);
  const currentClassSeats = form.classId ? seatsByClass[form.classId] || [] : [];

  const categoryLabel = (cat: ProfileCategory) =>
    cat === 'student'
      ? 'Học sinh'
      : cat === 'leadership'
        ? 'Ban giám hiệu'
        : 'Giáo viên / Nhân sự';

  const canModify = (p: CharacterProfile) =>
    Boolean(user && (user.isAdmin || p.ownerUid === user.uid));

  return (
    <div className="space-y-5 animate-page">
      {/* Page Head */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-[10px] tracking-[2px] uppercase text-[#c39a58] font-semibold mb-1.5">
            PROFILE ARCHIVES · 档案库
          </div>
          <h1 className="font-display text-3xl font-semibold text-[#24332e]">
            Lưu trữ hồ sơ
          </h1>
          <p className="text-xs text-[#69756d] leading-relaxed max-w-3xl mt-1.5">
            Cổng đăng ký nhập học / nhận việc và kho lưu trữ toàn bộ hồ sơ của học sinh, hiệu trưởng, hiệu phó, thư ký, giáo viên và nhân sự. Một tài khoản Google có thể tạo <b>không giới hạn nhân vật</b> (10–20+ hồ sơ khác nhau).
          </p>
        </div>
        <button type="button" onClick={openCreate} className="md-btn md-btn-primary">
          <Plus className="w-4 h-4" />
          Nộp hồ sơ mới
        </button>
      </div>

      {/* Info strip */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="bg-[#fffefa] border border-[#e5e1d7] rounded-xl p-4">
          <div className="text-[11px] text-[#69756d]">Tổng hồ sơ lưu trữ</div>
          <div className="font-display text-2xl mt-1 tabular-nums">{profiles.length}</div>
        </div>
        <div className="bg-[#fffefa] border border-[#e5e1d7] rounded-xl p-4">
          <div className="text-[11px] text-[#69756d]">Học sinh đã xếp chỗ</div>
          <div className="font-display text-2xl mt-1 tabular-nums">
            {profiles.filter((p) => p.category === 'student' && p.seatNumber > 0).length}
          </div>
        </div>
        <div className="bg-[#fffefa] border border-[#e5e1d7] rounded-xl p-4">
          <div className="text-[11px] text-[#69756d]">BGH &amp; Thư ký / Nhân sự</div>
          <div className="font-display text-2xl mt-1 tabular-nums">
            {profiles.filter((p) => p.category !== 'student').length}
          </div>
        </div>
        <div className="bg-[#fffefa] border border-[#e5e1d7] rounded-xl p-4">
          <div className="text-[11px] text-[#69756d]">Nhân vật của bạn</div>
          <div className="font-display text-2xl mt-1 tabular-nums text-[#294b40]">
            {user ? `${myCount} (không giới hạn)` : 'Chưa đăng nhập'}
          </div>
        </div>
      </div>

      {/* Registration / Edit Form */}
      {showForm && (
        <section id="archive-form-panel" className="md-card p-5 sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5 pb-4 border-b border-[#e5e1d7]">
            <div>
              <div className="text-[10px] tracking-[1.8px] uppercase text-[#c39a58] font-semibold">
                {editingProfile ? 'CẬP NHẬT HỒ SƠ' : 'ĐĂNG KÝ ĐẦU VÀO HỌC / NHẬN VIỆC'}
              </div>
              <h2 className="font-display text-2xl font-semibold text-[#24332e] mt-0.5">
                {editingProfile ? `Chỉnh sửa: ${editingProfile.name}` : 'Tạo hồ sơ nhân vật mới'}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => {
                setShowForm(false);
                setEditingProfile(null);
              }}
              className="md-btn"
            >
              <X className="w-4 h-4" />
              Đóng biểu mẫu
            </button>
          </div>

          {!user && (
            <div className="mb-5 rounded-xl bg-[#f5f0e5] border border-[#e8dec7] p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="text-xs text-[#6e5936] leading-relaxed">
                <b>Lưu ý đăng nhập:</b> Vui lòng đăng nhập bằng tài khoản Google để hệ thống gắn hồ sơ với tài khoản của bạn (không giới hạn số nhân vật trên mỗi Gmail).
              </div>
              <button type="button" onClick={onRequestLogin} className="md-btn md-btn-primary">
                Đăng nhập Google ngay
              </button>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Category Switcher */}
            <div>
              <label className="md-label mb-2">Loại hồ sơ đăng ký</label>
              <div className="flex flex-wrap gap-2">
                {(
                  [
                    { id: 'student', label: 'Hồ sơ Học sinh (có chọn chỗ ngồi)' },
                    { id: 'leadership', label: 'Ban giám hiệu (Hiệu trưởng / Hiệu phó / Thư ký)' },
                    { id: 'staff', label: 'Giáo viên & Nhân sự trường' },
                  ] as Array<{ id: ProfileCategory; label: string }>
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => handleCategoryChange(tab.id)}
                    className={`px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors ${
                      form.category === tab.id
                        ? 'bg-[#294b40] border-[#294b40] text-white'
                        : 'bg-[#fffefa] border-[#e5e1d7] text-[#546159] hover:bg-[#f4f2ec]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-[1.35fr_0.65fr] gap-6 items-start">
              {/* Left fields */}
              <div className="space-y-5">
                {/* Media uploads */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 rounded-xl bg-[#f8f7f2] border border-[#e5e1d7]">
                  <ImageField
                    label="Ảnh đại diện nhân vật"
                    value={form.avatar}
                    onChange={(v) => setForm((p) => ({ ...p, avatar: v }))}
                    maxDimension={360}
                  />
                  <ImageField
                    label="Ảnh bìa thẻ hồ sơ"
                    value={form.cover}
                    onChange={(v) => setForm((p) => ({ ...p, cover: v }))}
                    maxDimension={760}
                  />
                </div>

                {/* Group 1: Basic Identity */}
                <div>
                  <h3 className="font-display text-base font-semibold text-[#24332e] mb-3">
                    1. Thông tin định danh cơ bản
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                    <div>
                      <label className="md-label">Họ và tên *</label>
                      <input
                        className="md-input"
                        required
                        value={form.name}
                        onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                        placeholder="Ví dụ: Lâm Tri Hứa"
                      />
                    </div>
                    <div>
                      <label className="md-label">Tên tiếng Trung</label>
                      <input
                        className="md-input font-cn"
                        value={form.chinese}
                        onChange={(e) => setForm((p) => ({ ...p, chinese: e.target.value }))}
                        placeholder="林知许"
                      />
                    </div>
                    <div>
                      <label className="md-label">Biệt danh / Pinyin</label>
                      <input
                        className="md-input"
                        value={form.nickname}
                        onChange={(e) => setForm((p) => ({ ...p, nickname: e.target.value }))}
                        placeholder="A Hứa / Lin Zhixu"
                      />
                    </div>
                    <div>
                      <label className="md-label">Mã hồ sơ (để trống tự cấp)</label>
                      <input
                        className="md-input tabular-nums"
                        value={form.code}
                        onChange={(e) => setForm((p) => ({ ...p, code: e.target.value }))}
                        placeholder="MD-2026-0001"
                      />
                    </div>
                    <div>
                      <label className="md-label">Vai trò / Chức vụ cụ thể</label>
                      {form.category === 'student' ? (
                        <input
                          className="md-input"
                          value={form.roleTitle}
                          onChange={(e) => setForm((p) => ({ ...p, roleTitle: e.target.value }))}
                          placeholder="Học sinh / Lớp trưởng / Hội trưởng HS..."
                        />
                      ) : (
                        <select
                          className="md-input"
                          value={form.roleTitle}
                          onChange={(e) => setForm((p) => ({ ...p, roleTitle: e.target.value }))}
                        >
                          {(form.category === 'leadership' ? LEADERSHIP_ROLES : STAFF_ROLES).map(
                            (role) => (
                              <option key={role} value={role}>
                                {role}
                              </option>
                            )
                          )}
                        </select>
                      )}
                    </div>
                    <div>
                      <label className="md-label">Tên người chơi / Tác giả OC</label>
                      <input
                        className="md-input"
                        value={form.ownerLabel}
                        onChange={(e) => setForm((p) => ({ ...p, ownerLabel: e.target.value }))}
                        placeholder="Hiển thị thay vì email"
                      />
                    </div>
                  </div>
                </div>

                {/* Group 2: Physical & Personal Details */}
                <div>
                  <h3 className="font-display text-base font-semibold text-[#24332e] mb-3">
                    2. Đặc điểm cá nhân &amp; Chỉ số nhân vật
                  </h3>
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5">
                    <div>
                      <label className="md-label">Giới tính</label>
                      <select
                        className="md-input"
                        value={form.gender}
                        onChange={(e) => setForm((p) => ({ ...p, gender: e.target.value }))}
                      >
                        <option value="">Chưa thiết lập</option>
                        <option>Nữ</option>
                        <option>Nam</option>
                        <option>Phi nhị nguyên</option>
                        <option>Khác</option>
                      </select>
                    </div>
                    <div>
                      <label className="md-label">Tuổi</label>
                      <input
                        type="number"
                        min={10}
                        max={99}
                        className="md-input tabular-nums"
                        value={form.age || ''}
                        onChange={(e) =>
                          setForm((p) => ({ ...p, age: Number(e.target.value || 0) }))
                        }
                      />
                    </div>
                    <div>
                      <label className="md-label">Ngày sinh</label>
                      <input
                        className="md-input"
                        value={form.birthday}
                        onChange={(e) => setForm((p) => ({ ...p, birthday: e.target.value }))}
                        placeholder="DD/MM/YYYY"
                      />
                    </div>
                    <div>
                      <label className="md-label">Cung hoàng đạo</label>
                      <input
                        className="md-input"
                        value={form.zodiac}
                        onChange={(e) => setForm((p) => ({ ...p, zodiac: e.target.value }))}
                        placeholder="Thiên Yết, Song Tử..."
                      />
                    </div>
                    <div>
                      <label className="md-label">Chiều cao</label>
                      <input
                        className="md-input"
                        value={form.height}
                        onChange={(e) => setForm((p) => ({ ...p, height: e.target.value }))}
                        placeholder="172 cm"
                      />
                    </div>
                    <div>
                      <label className="md-label">Cân nặng</label>
                      <input
                        className="md-input"
                        value={form.weight}
                        onChange={(e) => setForm((p) => ({ ...p, weight: e.target.value }))}
                        placeholder="58 kg"
                      />
                    </div>
                    <div>
                      <label className="md-label">Nhóm máu</label>
                      <select
                        className="md-input"
                        value={form.bloodType}
                        onChange={(e) => setForm((p) => ({ ...p, bloodType: e.target.value }))}
                      >
                        <option value="">—</option>
                        <option>A</option>
                        <option>B</option>
                        <option>AB</option>
                        <option>O</option>
                      </select>
                    </div>
                    <div>
                      <label className="md-label">Số dư ví ban đầu (NDT)</label>
                      <input
                        type="number"
                        min={0}
                        step="0.01"
                        className="md-input tabular-nums"
                        value={form.balance}
                        onChange={(e) =>
                          setForm((p) => ({ ...p, balance: Number(e.target.value || 0) }))
                        }
                      />
                    </div>
                  </div>
                </div>

                {/* Group 3: School / Work Details */}
                <div>
                  <h3 className="font-display text-base font-semibold text-[#24332e] mb-3">
                    3. Học tập / Công tác tại Minh Đức
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                    {form.category === 'student' ? (
                      <>
                        <div>
                          <label className="md-label">Lớp học (tối đa 20 chỗ) *</label>
                          <select
                            className="md-input"
                            value={form.classId}
                            onChange={(e) =>
                              setForm((p) => ({
                                ...p,
                                classId: e.target.value,
                                seatNumber: 0,
                              }))
                            }
                          >
                            {classes.map((c) => {
                              const occ = (seatsByClass[c.id] || []).length;
                              return (
                                <option key={c.id} value={c.id}>
                                  {c.name} · Phòng {c.room} ({occ}/{c.capacity})
                                </option>
                              );
                            })}
                          </select>
                        </div>
                        <div>
                          <label className="md-label">Câu lạc bộ / Chức vụ lớp</label>
                          <input
                            className="md-input"
                            value={form.club}
                            onChange={(e) => setForm((p) => ({ ...p, club: e.target.value }))}
                            placeholder="CLB Bóng rổ, Hội học sinh..."
                          />
                        </div>
                        <div>
                          <label className="md-label">Học lực</label>
                          <select
                            className="md-input"
                            value={form.academic}
                            onChange={(e) => setForm((p) => ({ ...p, academic: e.target.value }))}
                          >
                            <option value="">Chưa cập nhật</option>
                            <option>Xuất sắc</option>
                            <option>Giỏi</option>
                            <option>Khá</option>
                            <option>Trung bình</option>
                            <option>Yếu</option>
                          </select>
                        </div>
                      </>
                    ) : (
                      <>
                        <div>
                          <label className="md-label">Bộ môn / Phòng ban</label>
                          <select
                            className="md-input"
                            value={form.department}
                            onChange={(e) => setForm((p) => ({ ...p, department: e.target.value }))}
                          >
                            {DEPARTMENTS.map((d) => (
                              <option key={d} value={d}>
                                {d}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="md-label">Phòng làm việc</label>
                          <input
                            className="md-input"
                            value={form.office}
                            onChange={(e) => setForm((p) => ({ ...p, office: e.target.value }))}
                            placeholder="Nhà A · Phòng 301"
                          />
                        </div>
                        <div>
                          <label className="md-label">Lớp chủ nhiệm (nếu có)</label>
                          <select
                            className="md-input"
                            value={form.homeroomClassId}
                            onChange={(e) =>
                              setForm((p) => ({ ...p, homeroomClassId: e.target.value }))
                            }
                          >
                            <option value="">Không chủ nhiệm</option>
                            {classes.map((c) => (
                              <option key={c.id} value={c.id}>
                                {c.name}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="md-label">Bằng cấp / Chuyên môn</label>
                          <input
                            className="md-input"
                            value={form.academic}
                            onChange={(e) => setForm((p) => ({ ...p, academic: e.target.value }))}
                            placeholder="Thạc sĩ Giáo dục, Cử nhân..."
                          />
                        </div>
                      </>
                    )}

                    <div>
                      <label className="md-label">Trạng thái</label>
                      <select
                        className="md-input"
                        value={form.status}
                        onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))}
                      >
                        {(form.category === 'student' ? STUDENT_STATUSES : STAFF_STATUSES).map(
                          (st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          )
                        )}
                      </select>
                    </div>

                    {user?.isAdmin && (
                      <div>
                        <label className="md-label">Điểm năng nổ (Quản trị)</label>
                        <input
                          type="number"
                          min={0}
                          className="md-input tabular-nums"
                          value={form.points}
                          onChange={(e) =>
                            setForm((p) => ({ ...p, points: Number(e.target.value || 0) }))
                          }
                        />
                      </div>
                    )}

                    {user?.isAdmin && (
                      <div>
                        <label className="md-label">Trạng thái lưu trữ</label>
                        <select
                          className="md-input"
                          value={form.approvalStatus}
                          onChange={(e) =>
                            setForm((p) => ({
                              ...p,
                              approvalStatus: e.target.value as ApprovalStatus,
                            }))
                          }
                        >
                          <option value="Đã lưu trữ">Đã lưu trữ</option>
                          <option value="Đang hoạt động">Đang hoạt động</option>
                          <option value="Chờ duyệt">Chờ duyệt</option>
                          <option value="Lưu trữ nội bộ">Lưu trữ nội bộ</option>
                        </select>
                      </div>
                    )}

                    <div>
                      <label className="md-label">Quê quán</label>
                      <input
                        className="md-input"
                        value={form.origin}
                        onChange={(e) => setForm((p) => ({ ...p, origin: e.target.value }))}
                        placeholder="Thượng Hải, Bắc Kinh..."
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="md-label">Gia cảnh / Xuất thân</label>
                      <input
                        className="md-input"
                        value={form.family}
                        onChange={(e) => setForm((p) => ({ ...p, family: e.target.value }))}
                        placeholder="Gia đình kinh doanh, con nhà học thuật..."
                      />
                    </div>
                  </div>
                </div>

                {/* Group 4: Detailed Roleplay Attributes */}
                <div>
                  <h3 className="font-display text-base font-semibold text-[#24332e] mb-3">
                    4. Hồ sơ chi tiết &amp; Cốt truyện nhân vật
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="md-label">Ngoại hình &amp; Đặc điểm nhận dạng</label>
                      <textarea
                        rows={2}
                        className="md-input resize-y"
                        value={form.appearance}
                        onChange={(e) => setForm((p) => ({ ...p, appearance: e.target.value }))}
                        placeholder="Mái tóc, ánh mắt, phong cách đồng phục, vết sẹo hoặc phụ kiện..."
                      />
                    </div>
                    <div>
                      <label className="md-label">Tính cách cốt lõi</label>
                      <textarea
                        rows={2}
                        className="md-input resize-y"
                        value={form.personality}
                        onChange={(e) => setForm((p) => ({ ...p, personality: e.target.value }))}
                        placeholder="Lạnh lùng, mưu mô, ấm áp, bốc đồng, kín tiếng..."
                      />
                    </div>
                    <div>
                      <label className="md-label">Sở thích / Sở trường</label>
                      <input
                        className="md-input"
                        value={form.hobbies}
                        onChange={(e) => setForm((p) => ({ ...p, hobbies: e.target.value }))}
                        placeholder="Đánh đàn, đấu kiếm, lập trình, pha chế..."
                      />
                    </div>
                    <div>
                      <label className="md-label">Điểm yếu / Bí mật (nếu có)</label>
                      <input
                        className="md-input"
                        value={form.weakness}
                        onChange={(e) => setForm((p) => ({ ...p, weakness: e.target.value }))}
                        placeholder="Sợ bóng tối, nợ gia đình, quá khứ bí ẩn..."
                      />
                    </div>
                    <div>
                      <label className="md-label">Câu trích dẫn / Châm ngôn</label>
                      <input
                        className="md-input"
                        value={form.quote}
                        onChange={(e) => setForm((p) => ({ ...p, quote: e.target.value }))}
                        placeholder="“...”"
                      />
                    </div>
                    <div>
                      <label className="md-label">Nhãn phân loại (cách nhau dấu phẩy)</label>
                      <input
                        className="md-input"
                        value={form.tags}
                        onChange={(e) => setForm((p) => ({ ...p, tags: e.target.value }))}
                        placeholder="Học bá, Hội học sinh, Bí ẩn..."
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="md-label">Tiểu sử &amp; Quá khứ</label>
                      <textarea
                        rows={4}
                        className="md-input resize-y"
                        value={form.bio}
                        onChange={(e) => setForm((p) => ({ ...p, bio: e.target.value }))}
                        placeholder="Viết càng chi tiết càng tốt về hành trình và câu chuyện của nhân vật..."
                      />
                    </div>
                    <div>
                      <label className="md-label">Mục tiêu nhập học / nhận việc</label>
                      <textarea
                        rows={3}
                        className="md-input resize-y"
                        value={form.goal}
                        onChange={(e) => setForm((p) => ({ ...p, goal: e.target.value }))}
                        placeholder="Động cơ vào Minh Đức, tham vọng, điều mong muốn..."
                      />
                    </div>
                    <div>
                      <label className="md-label">Mối quan hệ / Ghi chú role</label>
                      <textarea
                        rows={3}
                        className="md-input resize-y"
                        value={form.relations}
                        onChange={(e) => setForm((p) => ({ ...p, relations: e.target.value }))}
                        placeholder="Bạn thân, đối thủ, đồng minh, mối thù..."
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Live Identity Card Preview */}
              <div className="space-y-4">
                <div className="rounded-2xl overflow-hidden bg-[#243f36] text-white shadow-[0_12px_30px_rgba(24,42,35,0.16)]">
                  <div className="h-28 relative bg-gradient-to-br from-[#496d5a] to-[#1d352d]">
                    {form.cover && (
                      <SmartImage
                        src={form.cover}
                        alt="Ảnh bìa thẻ"
                        className="w-full h-full object-cover"
                      />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#1a3029]/85 via-[#1a3029]/30 to-transparent" />
                    <div className="absolute top-3 left-4 right-4 flex items-center justify-between">
                      <span className="font-cn text-[11px] tracking-[2px] text-[#e5ca91]">
                        明德私立中学
                      </span>
                      <span className="text-[9px] tracking-[1.5px] uppercase text-[#d8e2dc]">
                        {form.category === 'student'
                          ? 'STUDENT ID'
                          : form.category === 'leadership'
                            ? 'EXECUTIVE ARCHIVE'
                            : 'FACULTY ID'}
                      </span>
                    </div>
                  </div>
                  <div className="px-5 pb-5">
                    <div className="flex items-end gap-3.5 -mt-9 relative z-10">
                      <SmartImage
                        src={form.avatar}
                        alt={form.name || 'Nhân vật'}
                        fallbackLabel={form.name || 'M'}
                        avatarMode
                        className="w-20 h-20 rounded-full object-cover border-2 border-[#c5a66a] shadow-md text-2xl shrink-0"
                      />
                      <div className="pb-1 min-w-0">
                        <div className="font-display text-xl font-semibold truncate">
                          {form.name || 'Chưa đặt tên'}
                        </div>
                        <div className="font-cn text-xs text-[#e5ca91] truncate">
                          {form.chinese || form.nickname || '—'}
                        </div>
                      </div>
                    </div>
                    <div className="mt-4 pt-3 border-t border-white/15 grid grid-cols-2 gap-y-2 gap-x-3 text-[11px]">
                      <div>
                        <span className="text-[#a8bbb0] block">Vai trò</span>
                        <span className="font-semibold">{form.roleTitle || '—'}</span>
                      </div>
                      <div>
                        <span className="text-[#a8bbb0] block">
                          {form.category === 'student' ? 'Lớp & Chỗ ngồi' : 'Phòng ban'}
                        </span>
                        <span className="font-semibold">
                          {form.category === 'student'
                            ? `${currentClassObj?.name || '—'} · Ghế ${form.seatNumber || '?'}`
                            : form.department || '—'}
                        </span>
                      </div>
                      <div>
                        <span className="text-[#a8bbb0] block">Số dư NDT</span>
                        <span className="font-semibold tabular-nums">
                          ¥{Number(form.balance || 0).toLocaleString('vi-VN')}
                        </span>
                      </div>
                      <div>
                        <span className="text-[#a8bbb0] block">Mã hồ sơ</span>
                        <span className="font-semibold tabular-nums">
                          {form.code || 'Tự động cấp'}
                        </span>
                      </div>
                    </div>
                    {form.quote && (
                      <div className="mt-3 pt-3 border-t border-white/15 text-xs italic text-[#e3e9e4]">
                        “{form.quote}”
                      </div>
                    )}
                  </div>
                </div>

                <div className="rounded-xl bg-[#f5f0e5] border border-[#e8dec7] p-4 text-xs text-[#6e5936] leading-relaxed">
                  <b>Quyền tự do đa nhân vật:</b> Không giới hạn số lượng nhân vật trên cùng một tài khoản Gmail. Bạn có thể tạo đồng thời học sinh, hiệu trưởng, hiệu phó, thư ký hoặc giáo viên cho các nhánh cốt truyện khác nhau.
                </div>
              </div>
            </div>

            {/* Interactive 20-Seat Selector when registering Student */}
            {form.category === 'student' && currentClassObj && (
              <div className="pt-2">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                  <div className="flex items-center gap-2 text-sm font-semibold text-[#24332e]">
                    <Armchair className="w-4 h-4 text-[#294b40]" />
                    Chọn chỗ ngồi trong lớp {currentClassObj.name} (bắt buộc)
                  </div>
                  <div className="text-xs font-semibold text-[#294b40]">
                    {form.seatNumber
                      ? `Đã chọn ghế số #${String(form.seatNumber).padStart(2, '0')}`
                      : 'Chưa chọn ghế'}
                  </div>
                </div>
                <SeatingChart
                  classNameLabel={`${currentClassObj.name} · Phòng ${currentClassObj.room}`}
                  capacity={currentClassObj.capacity}
                  seats={currentClassSeats}
                  mode="select"
                  selectedSeat={form.seatNumber}
                  currentProfileId={editingProfile?.id || ''}
                  onSelectSeat={(seatNumber) =>
                    setForm((prev) => ({ ...prev, seatNumber }))
                  }
                />
              </div>
            )}

            <div className="flex flex-wrap items-center justify-end gap-2.5 pt-3 border-t border-[#e5e1d7]">
              <button
                type="button"
                onClick={() => {
                  setShowForm(false);
                  setEditingProfile(null);
                }}
                className="md-btn"
              >
                Hủy
              </button>
              <button
                type="submit"
                disabled={saving || !user}
                className="md-btn md-btn-primary px-6"
              >
                <UserCheck className="w-4 h-4" />
                {saving
                  ? 'Đang lưu...'
                  : editingProfile
                    ? 'Lưu cập nhật hồ sơ'
                    : 'Nộp & Lưu trữ hồ sơ'}
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Filter & Search Bar */}
      <div className="md-card p-4 sm:p-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1 p-1 bg-[#f2f0e9] rounded-xl">
            {(
              [
                { id: 'all', label: `Tất cả (${profiles.length})` },
                { id: 'mine', label: `Của tôi (${myCount})` },
                {
                  id: 'student',
                  label: `Học sinh (${profiles.filter((p) => p.category === 'student').length})`,
                },
                {
                  id: 'leadership',
                  label: `BGH & Thư ký (${profiles.filter((p) => p.category === 'leadership').length})`,
                },
                {
                  id: 'staff',
                  label: `GV & Nhân sự (${profiles.filter((p) => p.category === 'staff').length})`,
                },
              ] as Array<{ id: ArchiveFilter; label: string }>
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setFilter(t.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                  filter === t.id
                    ? 'bg-[#fffefa] text-[#24332e] shadow-sm'
                    : 'text-[#69756d] hover:text-[#24332e]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="relative md:w-72">
            <Search className="w-4 h-4 text-[#7c867f] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              className="md-input pl-9 text-xs"
              placeholder="Tìm tên, chức vụ, lớp, mã hồ sơ..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* Archive Cards Grid */}
      {filtered.length === 0 ? (
        <div className="md-card p-10 text-center">
          <Sparkles className="w-7 h-7 text-[#c39a58] mx-auto mb-3 opacity-80" />
          <h3 className="font-display text-xl font-semibold text-[#24332e]">
            Kho lưu trữ chưa có hồ sơ phù hợp
          </h3>
          <p className="text-xs text-[#69756d] mt-1.5 max-w-md mx-auto leading-relaxed">
            Hãy nhấn <b>Nộp hồ sơ mới</b> để đăng ký học sinh (kèm chọn ghế ngồi 1–20), hiệu trưởng, hiệu phó, thư ký hoặc giáo viên đầu tiên.
          </p>
          <button type="button" onClick={openCreate} className="md-btn md-btn-primary mt-4">
            <Plus className="w-4 h-4" />
            Tạo hồ sơ đầu tiên
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((p) => {
            const cls = classMap.get(p.classId);
            return (
              <article
                key={p.id}
                className="md-card overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <div className="h-24 relative bg-gradient-to-br from-[#34544b] to-[#213a33]">
                    {p.cover && (
                      <SmartImage
                        src={p.cover}
                        alt={p.name}
                        fallbackLabel={p.name}
                        className="w-full h-full object-cover"
                      />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#162923]/75 via-[#162923]/20 to-transparent" />
                    <div className="absolute top-3 left-3.5 text-[10px] font-medium text-[#e5ca91] tracking-wider">
                      {categoryLabel(p.category)} · {p.code || 'MD'}
                    </div>
                  </div>
                  <div className="px-4 pb-4">
                    <div className="flex items-end gap-3 -mt-8 relative z-10">
                      <SmartImage
                        src={p.avatar}
                        alt={p.name}
                        fallbackLabel={p.name}
                        avatarMode
                        className="w-16 h-16 rounded-full object-cover border-2 border-[#fffefa] shadow-sm text-xl shrink-0"
                      />
                      <div className="pb-0.5 min-w-0">
                        <h3 className="font-display text-lg font-semibold text-[#24332e] truncate">
                          {p.name}
                        </h3>
                        <div className="text-xs text-[#69756d] truncate">
                          {p.chinese ? `${p.chinese} · ` : ''}
                          {p.roleTitle}
                        </div>
                      </div>
                    </div>

                    <div className="mt-3 pt-3 border-t border-[#ece8de] text-xs text-[#59655d] space-y-1.5">
                      <div className="flex justify-between gap-2">
                        <span className="text-[#7c867f]">
                          {p.category === 'student' ? 'Lớp & Chỗ ngồi' : 'Bộ môn / Phòng ban'}
                        </span>
                        <span className="font-semibold text-[#24332e] text-right truncate">
                          {p.category === 'student'
                            ? `${cls?.name || 'Chưa xếp lớp'}${p.seatNumber ? ` · Ghế #${p.seatNumber}` : ''}`
                            : p.department || '—'}
                        </span>
                      </div>
                      <div className="flex justify-between gap-2">
                        <span className="text-[#7c867f]">Số dư / Điểm</span>
                        <span className="font-semibold text-[#294b40] tabular-nums">
                          ¥{Number(p.balance || 0).toLocaleString('vi-VN')} · {Number(p.points || 0).toLocaleString('vi-VN')} đ
                        </span>
                      </div>
                      <div className="flex justify-between gap-2">
                        <span className="text-[#7c867f]">Trạng thái</span>
                        <span className="text-[#24332e]">
                          {p.status} · {p.approvalStatus || 'Đã lưu trữ'}
                        </span>
                      </div>
                      {p.quote && (
                        <p className="pt-1.5 text-[11px] italic text-[#69756d] line-clamp-2">
                          “{p.quote}”
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                <div className="px-4 py-3 border-t border-[#ece8de] bg-[#faf9f5] flex items-center justify-between gap-2">
                  <span className="text-[11px] text-[#7c867f] truncate">
                    Người tạo: {p.ownerLabel || 'Ẩn danh'}
                  </span>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => setViewingProfile(p)}
                      className="md-btn py-1 px-2.5 text-[11px]"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      Xem
                    </button>
                    {canModify(p) && (
                      <>
                        <button
                          type="button"
                          onClick={() => openEdit(p)}
                          className="md-btn py-1 px-2.5 text-[11px]"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          Sửa
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (window.confirm(`Xóa hồ sơ "${p.name}"? Ghế ngồi của nhân vật (nếu có) sẽ được trả về trống.`)) {
                              void onDeleteProfile(p);
                            }
                          }}
                          className="md-btn md-btn-danger py-1 px-2 text-[11px]"
                          aria-label="Xóa hồ sơ"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Full Dossier Detail Modal */}
      {viewingProfile && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={() => setViewingProfile(null)}
        >
          <div
            className="bg-[#fffefa] border border-[#e5e1d7] rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="h-36 relative bg-[#213a33]">
              {viewingProfile.cover && (
                <SmartImage
                  src={viewingProfile.cover}
                  alt={viewingProfile.name}
                  className="w-full h-full object-cover"
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-[#162923]/85 via-[#162923]/30 to-transparent" />
              <button
                type="button"
                onClick={() => setViewingProfile(null)}
                className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/40 text-white grid place-items-center hover:bg-black/60"
                aria-label="Đóng"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 sm:p-7">
              <div className="flex flex-wrap items-end justify-between gap-4 -mt-14 mb-5 relative z-10">
                <div className="flex items-end gap-4">
                  <SmartImage
                    src={viewingProfile.avatar}
                    alt={viewingProfile.name}
                    fallbackLabel={viewingProfile.name}
                    avatarMode
                    className="w-24 h-24 rounded-full object-cover border-4 border-[#fffefa] shadow-md text-3xl shrink-0"
                  />
                  <div className="pb-1">
                    <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#24332e]">
                      {viewingProfile.name}
                    </h2>
                    <div className="text-sm text-[#69756d]">
                      {viewingProfile.chinese ? `${viewingProfile.chinese} · ` : ''}
                      {viewingProfile.roleTitle} · {viewingProfile.code}
                    </div>
                  </div>
                </div>
                {canModify(viewingProfile) && (
                  <button
                    type="button"
                    onClick={() => {
                      const target = viewingProfile;
                      setViewingProfile(null);
                      openEdit(target);
                    }}
                    className="md-btn md-btn-primary"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    Chỉnh sửa hồ sơ
                  </button>
                )}
              </div>

              {viewingProfile.quote && (
                <blockquote className="py-3 px-4 mb-5 rounded-xl bg-[#f7f5ef] border border-[#e8e3d6] italic text-sm text-[#435249]">
                  “{viewingProfile.quote}”
                </blockquote>
              )}

              <dl className="grid grid-cols-2 sm:grid-cols-3 gap-x-5 gap-y-3 text-xs pb-5 border-b border-[#e5e1d7]">
                <div>
                  <dt className="text-[#7c867f]">Phân loại</dt>
                  <dd className="font-semibold text-[#24332e] mt-0.5">
                    {categoryLabel(viewingProfile.category)}
                  </dd>
                </div>
                <div>
                  <dt className="text-[#7c867f]">
                    {viewingProfile.category === 'student' ? 'Lớp & Ghế ngồi' : 'Bộ môn / Phòng ban'}
                  </dt>
                  <dd className="font-semibold text-[#24332e] mt-0.5">
                    {viewingProfile.category === 'student'
                      ? `${classMap.get(viewingProfile.classId)?.name || 'Chưa xếp lớp'}${viewingProfile.seatNumber ? ` · Ghế #${viewingProfile.seatNumber}` : ''}`
                      : viewingProfile.department || '—'}
                  </dd>
                </div>
                <div>
                  <dt className="text-[#7c867f]">Trạng thái</dt>
                  <dd className="font-semibold text-[#24332e] mt-0.5">
                    {viewingProfile.status} · {viewingProfile.approvalStatus}
                  </dd>
                </div>
                <div>
                  <dt className="text-[#7c867f]">Giới tính / Tuổi</dt>
                  <dd className="font-semibold text-[#24332e] mt-0.5">
                    {viewingProfile.gender || '—'} · {viewingProfile.age || '—'} tuổi
                  </dd>
                </div>
                <div>
                  <dt className="text-[#7c867f]">Ngày sinh / Cung</dt>
                  <dd className="font-semibold text-[#24332e] mt-0.5">
                    {viewingProfile.birthday || '—'}
                    {viewingProfile.zodiac ? ` · ${viewingProfile.zodiac}` : ''}
                  </dd>
                </div>
                <div>
                  <dt className="text-[#7c867f]">Chiều cao / Cân nặng / Máu</dt>
                  <dd className="font-semibold text-[#24332e] mt-0.5">
                    {viewingProfile.height || '—'} / {viewingProfile.weight || '—'} / {viewingProfile.bloodType || '—'}
                  </dd>
                </div>
                <div>
                  <dt className="text-[#7c867f]">Quê quán</dt>
                  <dd className="font-semibold text-[#24332e] mt-0.5">
                    {viewingProfile.origin || '—'}
                  </dd>
                </div>
                <div>
                  <dt className="text-[#7c867f]">Gia cảnh</dt>
                  <dd className="font-semibold text-[#24332e] mt-0.5">
                    {viewingProfile.family || '—'}
                  </dd>
                </div>
                <div>
                  <dt className="text-[#7c867f]">CLB / Phòng làm việc</dt>
                  <dd className="font-semibold text-[#24332e] mt-0.5">
                    {viewingProfile.category === 'student'
                      ? viewingProfile.club || '—'
                      : viewingProfile.office || '—'}
                  </dd>
                </div>
                <div>
                  <dt className="text-[#7c867f]">Số dư ví (NDT)</dt>
                  <dd className="font-semibold text-[#294b40] mt-0.5 tabular-nums">
                    ¥{Number(viewingProfile.balance || 0).toLocaleString('vi-VN')}
                  </dd>
                </div>
                <div>
                  <dt className="text-[#7c867f]">Điểm năng nổ</dt>
                  <dd className="font-semibold text-[#294b40] mt-0.5 tabular-nums">
                    {Number(viewingProfile.points || 0).toLocaleString('vi-VN')} điểm
                  </dd>
                </div>
                <div>
                  <dt className="text-[#7c867f]">Nhiệm vụ hoàn thành</dt>
                  <dd className="font-semibold text-[#24332e] mt-0.5 tabular-nums">
                    {viewingProfile.missionsCompleted || 0} nhiệm vụ
                  </dd>
                </div>
              </dl>

              <div className="space-y-4 mt-5 text-xs leading-relaxed">
                {viewingProfile.appearance && (
                  <div>
                    <div className="font-semibold text-[#24332e] mb-1">Ngoại hình &amp; Đặc điểm nhận dạng</div>
                    <p className="text-[#59655d] whitespace-pre-wrap">{viewingProfile.appearance}</p>
                  </div>
                )}
                {viewingProfile.personality && (
                  <div>
                    <div className="font-semibold text-[#24332e] mb-1">Tính cách</div>
                    <p className="text-[#59655d] whitespace-pre-wrap">{viewingProfile.personality}</p>
                  </div>
                )}
                {(viewingProfile.hobbies || viewingProfile.weakness) && (
                  <div className="grid sm:grid-cols-2 gap-4">
                    {viewingProfile.hobbies && (
                      <div>
                        <div className="font-semibold text-[#24332e] mb-1">Sở thích / Sở trường</div>
                        <p className="text-[#59655d]">{viewingProfile.hobbies}</p>
                      </div>
                    )}
                    {viewingProfile.weakness && (
                      <div>
                        <div className="font-semibold text-[#24332e] mb-1">Điểm yếu / Bí mật</div>
                        <p className="text-[#59655d]">{viewingProfile.weakness}</p>
                      </div>
                    )}
                  </div>
                )}
                {viewingProfile.bio && (
                  <div>
                    <div className="font-semibold text-[#24332e] mb-1">Tiểu sử</div>
                    <p className="text-[#59655d] whitespace-pre-wrap">{viewingProfile.bio}</p>
                  </div>
                )}
                {viewingProfile.goal && (
                  <div>
                    <div className="font-semibold text-[#24332e] mb-1">Mục tiêu nhập học / nhận việc</div>
                    <p className="text-[#59655d] whitespace-pre-wrap">{viewingProfile.goal}</p>
                  </div>
                )}
                {viewingProfile.relations && (
                  <div>
                    <div className="font-semibold text-[#24332e] mb-1">Mối quan hệ / Ghi chú role</div>
                    <p className="text-[#59655d] whitespace-pre-wrap">{viewingProfile.relations}</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
