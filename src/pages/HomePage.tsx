import React from 'react';
import { ArrowUpRight, Users, GraduationCap, LayoutGrid, Armchair } from 'lucide-react';
import type {
  CharacterProfile,
  PageId,
  SchoolClass,
  SchoolSettings,
  WallPost,
} from '../types';
import { DEFAULT_COVER, DEFAULT_SHOWCASE } from '../constants';
import { SmartImage } from '../components/SmartImage';
import { ImageField } from '../components/ImageField';

interface HomePageProps {
  settings: SchoolSettings;
  classes: SchoolClass[];
  profiles: CharacterProfile[];
  posts: WallPost[];
  isAdmin: boolean;
  onNavigate: (page: PageId, openArchiveForm?: boolean) => void;
  onUpdateCover: (url: string) => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  settings,
  classes,
  profiles,
  posts,
  isAdmin,
  onNavigate,
  onUpdateCover,
}) => {
  const activeStudents = profiles.filter(
    (p) =>
      p.category === 'student' &&
      p.status !== 'Đã tốt nghiệp' &&
      p.status !== 'Đã chuyển trường'
  );
  const staffAndLeaders = profiles.filter((p) => p.category !== 'student');
  const totalCapacity = classes.reduce((sum, c) => sum + Number(c.capacity || 20), 0);

  const classMap = new Map(classes.map((c) => [c.id, c]));

  const gradeStats = (['高一', '高二', '高三'] as const).map((grade) => {
    const gradeClasses = classes.filter((c) => c.grade === grade);
    const cap = gradeClasses.reduce((sum, c) => sum + Number(c.capacity || 20), 0);
    const count = activeStudents.filter((s) => classMap.get(s.classId)?.grade === grade).length;
    return { grade, count, cap };
  });

  const topActive = [...profiles]
    .sort((a, b) => Number(b.points || 0) - Number(a.points || 0))
    .slice(0, 3);

  const heroLines = (settings.heroTitle || 'Một khởi đầu mới,\nmột ngôi trường chưa có tên người.').split('\n');

  return (
    <div className="space-y-5 animate-page">
      {/* Hero Banner */}
      <section className="relative min-h-[340px] rounded-[20px] overflow-hidden bg-[#213a33] text-white shadow-[0_14px_40px_rgba(34,48,40,0.09)] flex items-end">
        <div className="absolute inset-0">
          <SmartImage
            src={settings.cover || DEFAULT_COVER}
            alt={settings.name}
            fallbackLabel={settings.name}
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#12251f]/90 via-[#12251f]/55 to-[#12251f]/25" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#12251f]/70 via-transparent to-transparent" />
        </div>

        {isAdmin && (
          <div className="absolute top-4 right-4 z-10 bg-[#142721]/85 backdrop-blur-sm border border-white/20 rounded-xl p-2.5 w-64">
            <ImageField
              label="Đổi ảnh bìa trường (Quản trị)"
              value={settings.cover}
              onChange={onUpdateCover}
              maxDimension={960}
              helperText="Tự động lưu khi bạn nhấn Lưu ảnh bìa."
            />
          </div>
        )}

        <div className="relative z-[2] p-7 sm:p-10 max-w-3xl">
          <div className="text-[10px] tracking-[2.2px] uppercase text-[#e5ca91] font-semibold">
            {settings.kicker || `SHANGHAI · EST. ${settings.founded} · SCHOOL PROFILE`}
          </div>
          <div className="font-cn text-base tracking-[5px] text-[#e6d7b6] mt-2">
            {settings.chinese}
          </div>
          <h1 className="font-display text-3xl sm:text-[42px] leading-[1.12] font-semibold mt-3 mb-3 text-balance">
            {heroLines.map((line, i) => (
              <React.Fragment key={i}>
                {line}
                {i < heroLines.length - 1 && <br />}
              </React.Fragment>
            ))}
          </h1>
          <p className="text-[13px] text-[#e1e7e1] leading-relaxed max-w-xl mb-5">
            {settings.description}
          </p>
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => onNavigate('archives', true)}
              className="md-btn md-btn-gold"
            >
              Đăng ký hồ sơ nhập học / nhận việc
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('students')}
              className="md-btn bg-white/15 border-white/40 text-white hover:bg-white/25"
            >
              Xem danh bạ học sinh
            </button>
            <button
              type="button"
              onClick={() => onNavigate('history')}
              className="md-btn bg-white/10 border-white/30 text-white hover:bg-white/20"
            >
              Khám phá lịch sử trường
            </button>
          </div>
        </div>
      </section>

      {/* 4 KPI Stats */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="bg-[#fffefa] border border-[#e5e1d7] rounded-[14px] p-4 sm:p-5">
          <div className="flex items-start justify-between gap-2">
            <span className="text-xs text-[#69756d]">Học sinh đang ghi danh</span>
            <Users className="w-4 h-4 text-[#c39a58] shrink-0" />
          </div>
          <div className="font-display text-3xl text-[#24332e] mt-2 tabular-nums">
            {activeStudents.length.toLocaleString('vi-VN')}
          </div>
          <div className="text-[11px] text-[#7c867f] mt-1">
            {activeStudents.length ? 'Đã có hồ sơ ghi danh' : 'Chưa có hồ sơ nào'}
          </div>
        </div>

        <div className="bg-[#fffefa] border border-[#e5e1d7] rounded-[14px] p-4 sm:p-5">
          <div className="flex items-start justify-between gap-2">
            <span className="text-xs text-[#69756d]">Giáo viên &amp; nhân sự</span>
            <GraduationCap className="w-4 h-4 text-[#c39a58] shrink-0" />
          </div>
          <div className="font-display text-3xl text-[#24332e] mt-2 tabular-nums">
            {staffAndLeaders.length.toLocaleString('vi-VN')}
          </div>
          <div className="text-[11px] text-[#7c867f] mt-1">
            {staffAndLeaders.length ? 'Bao gồm BGH & thư ký' : 'Chưa bổ nhiệm nhân sự'}
          </div>
        </div>

        <div className="bg-[#fffefa] border border-[#e5e1d7] rounded-[14px] p-4 sm:p-5">
          <div className="flex items-start justify-between gap-2">
            <span className="text-xs text-[#69756d]">Lớp học được mở</span>
            <LayoutGrid className="w-4 h-4 text-[#c39a58] shrink-0" />
          </div>
          <div className="font-display text-3xl text-[#24332e] mt-2 tabular-nums">
            {classes.length}
          </div>
          <div className="text-[11px] text-[#7c867f] mt-1">3 khối · 6 lớp mỗi khối</div>
        </div>

        <div className="bg-[#fffefa] border border-[#e5e1d7] rounded-[14px] p-4 sm:p-5">
          <div className="flex items-start justify-between gap-2">
            <span className="text-xs text-[#69756d]">Tổng sức chứa</span>
            <Armchair className="w-4 h-4 text-[#c39a58] shrink-0" />
          </div>
          <div className="font-display text-3xl text-[#24332e] mt-2 tabular-nums">
            {totalCapacity}
          </div>
          <div className="text-[11px] text-[#7c867f] mt-1">Tối đa 20 chỗ ngồi / lớp</div>
        </div>
      </section>

      {/* Main 2-column content */}
      <section className="grid grid-cols-1 lg:grid-cols-[1.25fr_0.85fr] gap-4 items-start">
        <div className="space-y-4">
          {/* Tình hình tuyển sinh */}
          <div className="md-card p-5 sm:p-6">
            <div className="flex items-baseline justify-between gap-3 mb-4">
              <h3 className="font-display text-xl font-semibold text-[#24332e]">
                Tình hình tuyển sinh
              </h3>
              <span className="text-[11px] text-[#7c867f] font-cn tracking-wider">
                招生概况
              </span>
            </div>
            <div className="grid grid-cols-3 gap-4">
              {gradeStats.map((g) => (
                <div key={g.grade}>
                  <div className="text-xs text-[#69756d]">Khối {g.grade}</div>
                  <div className="font-display text-2xl sm:text-[28px] text-[#24332e] mt-1 tabular-nums">
                    {g.count} / {g.cap}
                  </div>
                  <div className="h-1.5 rounded-full bg-[#edf0ea] mt-2 overflow-hidden">
                    <div
                      className="h-full bg-[#3d6658] rounded-full transition-all"
                      style={{ width: `${g.cap ? Math.min(100, (g.count / g.cap) * 100) : 0}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
            <hr className="border-0 border-t border-[#e5e1d7] my-4" />
            <div className="bg-[#f5f0e5] border border-[#e8dec7] rounded-xl p-3.5 text-xs text-[#6e5936] leading-relaxed">
              Mỗi lớp học tại Minh Đức có giới hạn <b>20 học sinh</b> kèm sơ đồ chỗ ngồi 4×5 trực quan. Một tài khoản Google có thể tạo <b>không giới hạn nhân vật</b> (10–20+ hồ sơ) tại mục Lưu trữ hồ sơ.
            </div>
          </div>

          {/* Hoạt động gần đây */}
          <div className="md-card p-5 sm:p-6">
            <div className="flex items-baseline justify-between gap-3 mb-3">
              <h3 className="font-display text-xl font-semibold text-[#24332e]">
                Hoạt động gần đây
              </h3>
              <button
                type="button"
                onClick={() => onNavigate('wall')}
                className="text-xs text-[#294b40] font-semibold hover:underline"
              >
                Xem tường trường
              </button>
            </div>
            {posts.length === 0 ? (
              <div className="py-7 text-center text-[#69756d] text-xs leading-relaxed">
                <div className="font-display text-lg text-[#24332e] mb-1">
                  Chưa có hoạt động
                </div>
                Thông báo, bài viết và sự kiện sẽ xuất hiện ở đây sau khi quản trị viên đăng tải.
              </div>
            ) : (
              <div className="divide-y divide-[#ece8de]">
                {posts.slice(0, 4).map((p) => (
                  <div key={p.id} className="py-3">
                    <div className="font-semibold text-sm text-[#24332e]">{p.title}</div>
                    <div className="text-[11px] text-[#7c867f] mt-1">
                      {p.type} · {new Date(p.createdAt).toLocaleString('vi-VN')}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Mini leaderboard preview */}
          <div className="md-card p-5 sm:p-6">
            <div className="flex items-baseline justify-between gap-3 mb-3">
              <h3 className="font-display text-xl font-semibold text-[#24332e]">
                Nhân vật năng nổ nhất
              </h3>
              <button
                type="button"
                onClick={() => onNavigate('leaderboard')}
                className="text-xs text-[#294b40] font-semibold hover:underline"
              >
                Bảng xếp hạng đầy đủ
              </button>
            </div>
            {topActive.length === 0 ? (
              <div className="py-4 text-xs text-[#69756d]">
                Chưa có nhân vật nào ghi điểm hoạt động. Hãy tạo hồ sơ và hoàn thành nhiệm vụ để lên bảng xếp hạng.
              </div>
            ) : (
              <div className="divide-y divide-[#ece8de]">
                {topActive.map((p, idx) => (
                  <div key={p.id} className="py-2.5 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="font-display text-lg text-[#c39a58] w-6 text-center tabular-nums">
                        {idx + 1}
                      </span>
                      <SmartImage
                        src={p.avatar}
                        alt={p.name}
                        fallbackLabel={p.name}
                        avatarMode
                        className="w-8 h-8 rounded-full object-cover shrink-0 text-xs"
                      />
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-[#24332e] truncate">
                          {p.name}
                        </div>
                        <div className="text-[11px] text-[#7c867f] truncate">
                          {p.roleTitle} · {p.missionsCompleted || 0} nhiệm vụ
                        </div>
                      </div>
                    </div>
                    <div className="text-sm font-semibold text-[#294b40] tabular-nums shrink-0">
                      {Number(p.points || 0).toLocaleString('vi-VN')} điểm
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right rail */}
        <div className="space-y-4">
          <div className="md-card p-5 sm:p-6">
            <div className="flex items-baseline justify-between gap-3 mb-4">
              <h3 className="font-display text-xl font-semibold text-[#24332e]">
                Thông tin trường
              </h3>
              <span className="text-[10px] tracking-wider uppercase text-[#7c867f]">
                Minh Đức
              </span>
            </div>
            <div className="space-y-3 text-xs leading-relaxed">
              <div>
                <div className="text-[#7c867f] mb-0.5">Địa điểm</div>
                <div className="font-semibold text-[#24332e]">{settings.location}</div>
              </div>
              <hr className="border-0 border-t border-[#e5e1d7]" />
              <div>
                <div className="text-[#7c867f] mb-0.5">Mô hình</div>
                <div className="font-semibold text-[#24332e]">
                  Trung học phổ thông tư thục · 高中
                </div>
              </div>
              <hr className="border-0 border-t border-[#e5e1d7]" />
              <div>
                <div className="text-[#7c867f] mb-0.5">Niên khóa</div>
                <div className="font-semibold text-[#24332e]">2026—2027</div>
              </div>
              <hr className="border-0 border-t border-[#e5e1d7]" />
              <div>
                <div className="text-[#7c867f] mb-0.5">Quy mô lớp học</div>
                <div className="font-semibold text-[#24332e]">
                  18 lớp · 20 chỗ ngồi / lớp (có sơ đồ)
                </div>
              </div>
            </div>
            <div className="mt-5 grid gap-2">
              <button
                type="button"
                onClick={() => onNavigate('classes')}
                className="md-btn md-btn-primary w-full"
              >
                Xem 18 lớp &amp; sơ đồ chỗ ngồi
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('missions')}
                className="md-btn w-full"
              >
                Xem nhiệm vụ trường
              </button>
            </div>
          </div>

          <div className="md-card overflow-hidden">
            <SmartImage
              src={settings.showcaseImage || DEFAULT_SHOWCASE}
              alt={settings.showcaseTitle}
              fallbackLabel={settings.showcaseTitle}
              className="w-full h-44 object-cover"
            />
            <div className="p-5">
              <div className="font-display text-lg font-semibold text-[#24332e]">
                {settings.showcaseTitle || 'Không gian học đường hiện đại'}
              </div>
              <p className="text-xs text-[#69756d] leading-relaxed mt-1.5">
                {settings.showcaseDesc ||
                  'Lấy cảm hứng từ kiến trúc trường học đương đại tại Trung Quốc.'}
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
