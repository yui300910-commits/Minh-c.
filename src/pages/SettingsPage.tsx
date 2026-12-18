import React, { useState, useEffect } from 'react';
import { Lock, Save, Download, Database, ShieldCheck } from 'lucide-react';
import type {
  AuthUserState,
  CharacterProfile,
  Mission,
  PageId,
  SchoolClass,
  SchoolSettings,
  WallPost,
} from '../types';
import { ADMIN_EMAIL } from '../constants';
import { ImageField } from '../components/ImageField';

interface SettingsPageProps {
  settings: SchoolSettings;
  classes: SchoolClass[];
  profiles: CharacterProfile[];
  posts: WallPost[];
  missions: Mission[];
  user: AuthUserState | null;
  onSaveSettings: (next: SchoolSettings) => Promise<void>;
  onSeedClasses: () => Promise<void>;
  onNavigate: (page: PageId) => void;
  onRequestLogin: () => void;
  onToast: (msg: string) => void;
}

export const SettingsPage: React.FC<SettingsPageProps> = ({
  settings,
  classes,
  profiles,
  posts,
  missions,
  user,
  onSaveSettings,
  onSeedClasses,
  onNavigate,
  onRequestLogin,
  onToast,
}) => {
  const [draft, setDraft] = useState<SchoolSettings>(settings);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setDraft(settings);
  }, [settings]);

  // Strict admin lock: ONLY yui300910@gmail.com (email_verified === true)
  if (!user || !user.isAdmin) {
    return (
      <div className="space-y-5 animate-page">
        <div>
          <div className="text-[10px] tracking-[2px] uppercase text-[#c39a58] font-semibold mb-1.5">
            SITE ADMINISTRATION · 管理后台
          </div>
          <h1 className="font-display text-3xl font-semibold text-[#24332e]">
            Quản trị website
          </h1>
        </div>
        <div className="md-card p-10 text-center max-w-xl mx-auto">
          <div className="w-14 h-14 rounded-full bg-[#f7eae7] text-[#a94b44] grid place-items-center mx-auto mb-4">
            <Lock className="w-6 h-6" />
          </div>
          <h2 className="font-display text-2xl font-semibold text-[#24332e] mb-2">
            Khu vực giới hạn quyền truy cập
          </h2>
          <p className="text-xs text-[#69756d] leading-relaxed mb-5">
            Chỉ duy nhất tài khoản Google <b>{ADMIN_EMAIL}</b> mới được phép truy cập và sử dụng trang Quản trị website để chỉnh sửa hình ảnh, nội quy, thông tin trường, lớp học và dữ liệu.
            <br />
            {user && (
              <span className="block mt-2 text-[#a94b44]">
                Bạn đang đăng nhập bằng tài khoản: <b>{user.email}</b> (không có quyền quản trị).
              </span>
            )}
          </p>
          <button type="button" onClick={onRequestLogin} className="md-btn md-btn-primary">
            {user ? 'Đổi sang tài khoản quản trị' : 'Đăng nhập bằng Google'}
          </button>
        </div>
      </div>
    );
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSaveSettings(draft);
      onToast('Đã lưu toàn bộ thiết lập website lên Firestore.');
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Lưu thất bại.');
    } finally {
      setSaving(false);
    }
  };

  const handleExport = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      school: settings,
      classes,
      profiles,
      posts,
      missions,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `minhduc-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    onToast('Đã xuất tệp sao lưu JSON.');
  };

  return (
    <div className="space-y-5 animate-page">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-[10px] tracking-[2px] uppercase text-[#c39a58] font-semibold mb-1.5">
            SITE ADMINISTRATION · 管理后台
          </div>
          <h1 className="font-display text-3xl font-semibold text-[#24332e]">
            Quản trị website
          </h1>
          <p className="text-xs text-[#69756d] leading-relaxed max-w-2xl mt-1.5">
            Đã xác thực quyền quản trị tối cao cho <b>{user.email}</b>. Bạn có thể chỉnh sửa mọi nội dung, hình ảnh, khuôn viên, lịch sử và nội quy của toàn bộ website.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#294b40]">
          <ShieldCheck className="w-4 h-4" />
          Admin Access
        </span>
      </div>

      {/* Quick Jump Buttons */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <button
          type="button"
          onClick={() => onNavigate('campus')}
          className="md-card p-4 text-left hover:border-[#294b40] transition-colors"
        >
          <div className="font-semibold text-sm text-[#24332e]">Sửa ảnh Khuôn viên</div>
          <div className="text-[11px] text-[#7c867f] mt-0.5">6 khu vực &amp; ảnh bìa</div>
        </button>
        <button
          type="button"
          onClick={() => onNavigate('rules')}
          className="md-card p-4 text-left hover:border-[#294b40] transition-colors"
        >
          <div className="font-semibold text-sm text-[#24332e]">Sửa Nội quy role</div>
          <div className="text-[11px] text-[#7c867f] mt-0.5">Quy cách &amp; vai trò</div>
        </button>
        <button
          type="button"
          onClick={() => onNavigate('history')}
          className="md-card p-4 text-left hover:border-[#294b40] transition-colors"
        >
          <div className="font-semibold text-sm text-[#24332e]">Sửa Lịch sử trường</div>
          <div className="text-[11px] text-[#7c867f] mt-0.5">Dòng thời gian 2012–2026</div>
        </button>
        <button
          type="button"
          onClick={() => onNavigate('missions')}
          className="md-card p-4 text-left hover:border-[#294b40] transition-colors"
        >
          <div className="font-semibold text-sm text-[#24332e]">Quản lý Nhiệm vụ</div>
          <div className="text-[11px] text-[#7c867f] mt-0.5">Thưởng NDT &amp; điểm</div>
        </button>
      </div>

      {/* Main School Settings Form */}
      <form onSubmit={handleSave} className="md-card p-5 sm:p-6 space-y-5">
        <h3 className="font-display text-xl font-semibold text-[#24332e]">
          Thiết lập trường &amp; Hình ảnh trang chủ
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="md-label">Tên trường</label>
            <input
              className="md-input"
              value={draft.name}
              onChange={(e) => setDraft((p) => ({ ...p, name: e.target.value }))}
            />
          </div>
          <div>
            <label className="md-label">Tên tiếng Trung</label>
            <input
              className="md-input font-cn"
              value={draft.chinese}
              onChange={(e) => setDraft((p) => ({ ...p, chinese: e.target.value }))}
            />
          </div>
          <div>
            <label className="md-label">Địa điểm</label>
            <input
              className="md-input"
              value={draft.location}
              onChange={(e) => setDraft((p) => ({ ...p, location: e.target.value }))}
            />
          </div>
          <div>
            <label className="md-label">Năm thành lập</label>
            <input
              className="md-input"
              value={draft.founded}
              onChange={(e) => setDraft((p) => ({ ...p, founded: e.target.value }))}
            />
          </div>
          <div>
            <label className="md-label">Dòng Kicker đầu trang chủ</label>
            <input
              className="md-input"
              value={draft.kicker}
              onChange={(e) => setDraft((p) => ({ ...p, kicker: e.target.value }))}
            />
          </div>
          <div>
            <label className="md-label">Tiêu đề lớn Hero (dùng Enter để xuống dòng)</label>
            <textarea
              rows={2}
              className="md-input resize-y"
              value={draft.heroTitle}
              onChange={(e) => setDraft((p) => ({ ...p, heroTitle: e.target.value }))}
            />
          </div>
          <div className="md:col-span-2">
            <label className="md-label">Mô tả trang chủ</label>
            <textarea
              rows={3}
              className="md-input resize-y"
              value={draft.description}
              onChange={(e) => setDraft((p) => ({ ...p, description: e.target.value }))}
            />
          </div>
          <ImageField
            label="Ảnh bìa Hero trang chủ"
            value={draft.cover}
            onChange={(v) => setDraft((p) => ({ ...p, cover: v }))}
            maxDimension={960}
          />
          <ImageField
            label="Ảnh minh họa khung bên phải trang chủ"
            value={draft.showcaseImage}
            onChange={(v) => setDraft((p) => ({ ...p, showcaseImage: v }))}
            maxDimension={680}
          />
          <div>
            <label className="md-label">Tiêu đề khung ảnh bên phải</label>
            <input
              className="md-input"
              value={draft.showcaseTitle}
              onChange={(e) =>
                setDraft((p) => ({ ...p, showcaseTitle: e.target.value }))
              }
            />
          </div>
          <div>
            <label className="md-label">Mô tả khung ảnh bên phải</label>
            <input
              className="md-input"
              value={draft.showcaseDesc}
              onChange={(e) =>
                setDraft((p) => ({ ...p, showcaseDesc: e.target.value }))
              }
            />
          </div>
        </div>
        <div className="flex justify-end pt-2">
          <button type="submit" disabled={saving} className="md-btn md-btn-primary">
            <Save className="w-4 h-4" />
            {saving ? 'Đang lưu...' : 'Lưu thiết lập trường'}
          </button>
        </div>
      </form>

      {/* Database & Backup */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="md-card p-5 space-y-3">
          <div className="flex items-center gap-2">
            <Database className="w-4 h-4 text-[#294b40]" />
            <h3 className="font-display text-lg font-semibold text-[#24332e]">
              Khởi tạo 18 lớp chuẩn (20 chỗ / lớp)
            </h3>
          </div>
          <p className="text-xs text-[#69756d] leading-relaxed">
            Đồng bộ lại cấu trúc 18 lớp (高一, 高二, 高三) với sức chứa tối đa 20 chỗ ngồi mỗi lớp lên Firestore. (Không xóa hồ sơ học sinh hiện có.)
          </p>
          <button
            type="button"
            onClick={() => {
              if (window.confirm('Khởi tạo / đồng bộ lại 18 lớp chuẩn (20 chỗ/lớp) lên Firestore?')) {
                void onSeedClasses();
              }
            }}
            className="md-btn"
          >
            Đồng bộ 18 lớp học
          </button>
        </div>

        <div className="md-card p-5 space-y-3">
          <div className="flex items-center gap-2">
            <Download className="w-4 h-4 text-[#294b40]" />
            <h3 className="font-display text-lg font-semibold text-[#24332e]">
              Sao lưu dữ liệu JSON
            </h3>
          </div>
          <p className="text-xs text-[#69756d] leading-relaxed">
            Tải xuống toàn bộ bản sao dữ liệu trường học, lớp học, hồ sơ nhân vật, bài đăng tường trường và nhiệm vụ.
          </p>
          <button type="button" onClick={handleExport} className="md-btn">
            <Download className="w-3.5 h-3.5" />
            Xuất JSON sao lưu
          </button>
        </div>
      </div>
    </div>
  );
};
