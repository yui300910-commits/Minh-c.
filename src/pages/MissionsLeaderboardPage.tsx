import React, { useMemo, useState } from 'react';
import { Trophy, Plus, CheckCircle2, Trash2, Coins, Award, X } from 'lucide-react';
import type {
  AuthUserState,
  CharacterProfile,
  Mission,
  MissionSubmission,
  SchoolClass,
} from '../types';
import { MISSION_CATEGORIES } from '../constants';
import { SmartImage } from '../components/SmartImage';

interface MissionsLeaderboardPageProps {
  initialTab: 'missions' | 'leaderboard';
  missions: Mission[];
  submissions: MissionSubmission[];
  profiles: CharacterProfile[];
  classes: SchoolClass[];
  user: AuthUserState | null;
  onSaveMission: (
    mission: Omit<Mission, 'id' | 'createdAt' | 'updatedAt'> & { id?: string }
  ) => Promise<void>;
  onDeleteMission: (missionId: string) => Promise<void>;
  onCompleteMission: (params: {
    mission: Mission;
    profile: CharacterProfile;
    note: string;
  }) => Promise<void>;
  onRequestLogin: () => void;
  onToast: (msg: string) => void;
}

type RankMode = 'points' | 'missions' | 'balance' | 'accounts';

export const MissionsLeaderboardPage: React.FC<MissionsLeaderboardPageProps> = ({
  initialTab,
  missions,
  submissions,
  profiles,
  classes,
  user,
  onSaveMission,
  onDeleteMission,
  onCompleteMission,
  onRequestLogin,
  onToast,
}) => {
  const [tab, setTab] = useState<'missions' | 'leaderboard'>(initialTab);
  const [rankMode, setRankMode] = useState<RankMode>('points');

  // Keep tab synced when user clicks separate sidebar entries
  React.useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  // Admin create mission state
  const [showCreate, setShowCreate] = useState(false);
  const [mTitle, setMTitle] = useState('');
  const [mDesc, setMDesc] = useState('');
  const [mCat, setMCat] = useState(MISSION_CATEGORIES[0]);
  const [mNdt, setMNdt] = useState(200);
  const [mPoints, setMPoints] = useState(20);
  const [mDeadline, setMDeadline] = useState('');
  const [mRepeatable, setMRepeatable] = useState(true);
  const [savingMission, setSavingMission] = useState(false);

  // Player complete mission modal
  const [completingMission, setCompletingMission] = useState<Mission | null>(null);
  const [pickedProfileId, setPickedProfileId] = useState('');
  const [submitNote, setSubmitNote] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const classMap = useMemo(() => new Map(classes.map((c) => [c.id, c])), [classes]);

  const myProfiles = useMemo(() => {
    if (!user) return [];
    return user.isAdmin ? profiles : profiles.filter((p) => p.ownerUid === user.uid);
  }, [profiles, user]);

  const handleCreateMission = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.isAdmin) return;
    if (!mTitle.trim() || !mDesc.trim()) {
      onToast('Vui lòng nhập tiêu đề và mô tả nhiệm vụ.');
      return;
    }
    setSavingMission(true);
    try {
      await onSaveMission({
        title: mTitle.trim(),
        description: mDesc.trim(),
        category: mCat,
        rewardNdt: Number(mNdt || 0),
        rewardPoints: Number(mPoints || 0),
        deadline: mDeadline.trim(),
        status: 'Đang mở',
        repeatable: mRepeatable,
        createdBy: user.uid,
      });
      setMTitle('');
      setMDesc('');
      setMDeadline('');
      setShowCreate(false);
      onToast('Đã tạo nhiệm vụ mới.');
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Không thể tạo nhiệm vụ.');
    } finally {
      setSavingMission(false);
    }
  };

  const openComplete = (mission: Mission) => {
    if (!user) {
      onToast('Vui lòng đăng nhập Google để nhận thưởng nhiệm vụ.');
      onRequestLogin();
      return;
    }
    if (myProfiles.length === 0) {
      onToast('Hãy tạo ít nhất một nhân vật tại mục Lưu trữ hồ sơ trước khi làm nhiệm vụ.');
      return;
    }
    setCompletingMission(mission);
    setPickedProfileId(myProfiles[0].id);
    setSubmitNote('');
  };

  const handleConfirmComplete = async () => {
    if (!completingMission || !pickedProfileId) return;
    const profile = profiles.find((p) => p.id === pickedProfileId);
    if (!profile) return;
    if (!completingMission.repeatable) {
      const already = submissions.some(
        (s) => s.missionId === completingMission.id && s.profileId === profile.id
      );
      if (already) {
        onToast(`${profile.name} đã hoàn thành nhiệm vụ này trước đó.`);
        return;
      }
    }
    setSubmitting(true);
    try {
      await onCompleteMission({
        mission: completingMission,
        profile,
        note: submitNote.trim(),
      });
      setCompletingMission(null);
      onToast(
        `${profile.name} đã nhận +${completingMission.rewardPoints} điểm năng nổ và +¥${completingMission.rewardNdt}!`
      );
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Không thể hoàn thành nhiệm vụ.');
    } finally {
      setSubmitting(false);
    }
  };

  // Leaderboard calculations
  const rankedCharacters = useMemo(() => {
    const list = [...profiles];
    if (rankMode === 'points') {
      list.sort(
        (a, b) =>
          Number(b.points || 0) - Number(a.points || 0) ||
          Number(b.missionsCompleted || 0) - Number(a.missionsCompleted || 0)
      );
    } else if (rankMode === 'missions') {
      list.sort(
        (a, b) =>
          Number(b.missionsCompleted || 0) - Number(a.missionsCompleted || 0) ||
          Number(b.points || 0) - Number(a.points || 0)
      );
    } else if (rankMode === 'balance') {
      list.sort((a, b) => Number(b.balance || 0) - Number(a.balance || 0));
    }
    return list;
  }, [profiles, rankMode]);

  const rankedAccounts = useMemo(() => {
    const map = new Map<
      string,
      { ownerUid: string; ownerLabel: string; count: number; totalPoints: number; totalMissions: number; totalBalance: number }
    >();
    for (const p of profiles) {
      const key = p.ownerUid;
      const cur = map.get(key) || {
        ownerUid: key,
        ownerLabel: p.ownerLabel || 'Người chơi',
        count: 0,
        totalPoints: 0,
        totalMissions: 0,
        totalBalance: 0,
      };
      cur.count += 1;
      cur.totalPoints += Number(p.points || 0);
      cur.totalMissions += Number(p.missionsCompleted || 0);
      cur.totalBalance += Number(p.balance || 0);
      map.set(key, cur);
    }
    return [...map.values()].sort(
      (a, b) => b.totalPoints - a.totalPoints || b.totalMissions - a.totalMissions
    );
  }, [profiles]);

  return (
    <div className="space-y-5 animate-page">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-[10px] tracking-[2px] uppercase text-[#c39a58] font-semibold mb-1.5">
            {tab === 'missions' ? 'CAMPUS QUESTS · 任务大厅' : 'HALL OF ACTIVITY · 活跃排行榜'}
          </div>
          <h1 className="font-display text-3xl font-semibold text-[#24332e]">
            {tab === 'missions' ? 'Nhiệm vụ trường' : 'Bảng xếp hạng năng nổ'}
          </h1>
          <p className="text-xs text-[#69756d] leading-relaxed max-w-2xl mt-1.5">
            {tab === 'missions'
              ? 'Nhận và hoàn thành các nhiệm vụ học tập, câu lạc bộ và tình tiết nhập vai để tích lũy tiền tệ NDT (¥) và Điểm năng nổ.'
              : 'Vinh danh những nhân vật và tài khoản tích cực, năng nổ nhất toàn trường Minh Đức.'}
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-[#e8e5dc] rounded-xl">
          <button
            type="button"
            onClick={() => setTab('missions')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              tab === 'missions' ? 'bg-[#fffefa] text-[#24332e] shadow-sm' : 'text-[#5c6860]'
            }`}
          >
            Nhiệm vụ ({missions.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('leaderboard')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              tab === 'leaderboard' ? 'bg-[#fffefa] text-[#24332e] shadow-sm' : 'text-[#5c6860]'
            }`}
          >
            Bảng xếp hạng
          </button>
        </div>
      </div>

      {tab === 'missions' ? (
        <div className="space-y-4">
          {user?.isAdmin && (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setShowCreate((v) => !v)}
                className="md-btn md-btn-primary"
              >
                <Plus className="w-4 h-4" />
                {showCreate ? 'Đóng biểu mẫu' : 'Tạo nhiệm vụ mới'}
              </button>
            </div>
          )}

          {showCreate && user?.isAdmin && (
            <form onSubmit={handleCreateMission} className="md-card p-5 sm:p-6 space-y-4">
              <h3 className="font-display text-xl font-semibold text-[#24332e]">
                Đăng nhiệm vụ mới
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                <div className="md:col-span-2">
                  <label className="md-label">Tên nhiệm vụ *</label>
                  <input
                    className="md-input"
                    required
                    value={mTitle}
                    onChange={(e) => setMTitle(e.target.value)}
                    placeholder="Ví dụ: Viết giới thiệu nhân vật trên Tường trường"
                  />
                </div>
                <div>
                  <label className="md-label">Loại nhiệm vụ</label>
                  <select
                    className="md-input"
                    value={mCat}
                    onChange={(e) => setMCat(e.target.value)}
                  >
                    {MISSION_CATEGORIES.map((c) => (
                      <option key={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="md-label">Hạn hoàn thành (tùy chọn)</label>
                  <input
                    className="md-input"
                    value={mDeadline}
                    onChange={(e) => setMDeadline(e.target.value)}
                    placeholder="Cuối tuần, 31/12/2026..."
                  />
                </div>
                <div>
                  <label className="md-label">Thưởng tiền tệ (NDT ¥)</label>
                  <input
                    type="number"
                    min={0}
                    className="md-input tabular-nums"
                    value={mNdt}
                    onChange={(e) => setMNdt(Number(e.target.value || 0))}
                  />
                </div>
                <div>
                  <label className="md-label">Thưởng Điểm năng nổ</label>
                  <input
                    type="number"
                    min={0}
                    className="md-input tabular-nums"
                    value={mPoints}
                    onChange={(e) => setMPoints(Number(e.target.value || 0))}
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="md-label">Mô tả yêu cầu nhiệm vụ *</label>
                  <textarea
                    rows={3}
                    required
                    className="md-input resize-y"
                    value={mDesc}
                    onChange={(e) => setMDesc(e.target.value)}
                  />
                </div>
                <label className="inline-flex items-center gap-2 text-xs text-[#546159] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={mRepeatable}
                    onChange={(e) => setMRepeatable(e.target.checked)}
                  />
                  Cho phép cùng một nhân vật làm lặp lại nhiệm vụ này
                </label>
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowCreate(false)}
                  className="md-btn"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={savingMission}
                  className="md-btn md-btn-primary"
                >
                  {savingMission ? 'Đang lưu...' : 'Đăng nhiệm vụ'}
                </button>
              </div>
            </form>
          )}

          {missions.length === 0 ? (
            <div className="md-card p-10 text-center text-xs text-[#69756d]">
              <Award className="w-7 h-7 text-[#c39a58] mx-auto mb-2.5 opacity-80" />
              <div className="font-display text-xl text-[#24332e] mb-1">
                Chưa có nhiệm vụ nào được mở
              </div>
              Quản trị viên (yui300910@gmail.com) có thể thêm các nhiệm vụ ngày, tuần, câu lạc bộ hoặc sự kiện tại đây.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {missions.map((m) => (
                <article
                  key={m.id}
                  className="md-card p-5 flex flex-col justify-between gap-4"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="text-[11px] font-semibold text-[#99763c]">
                          {m.category}
                          {m.deadline ? ` · Hạn: ${m.deadline}` : ''}
                          {m.repeatable ? ' · Lặp lại được' : ' · Một lần'}
                        </div>
                        <h3 className="font-display text-xl font-semibold text-[#24332e] mt-1">
                          {m.title}
                        </h3>
                      </div>
                      {user?.isAdmin && (
                        <button
                          type="button"
                          onClick={() => {
                            if (window.confirm(`Xóa nhiệm vụ "${m.title}"?`)) {
                              void onDeleteMission(m.id);
                            }
                          }}
                          className="text-[#a94b44] p-1 hover:bg-[#f7eae7] rounded"
                          aria-label="Xóa nhiệm vụ"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                    <p className="text-xs text-[#5c6860] leading-relaxed mt-2 whitespace-pre-wrap">
                      {m.description}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-[#ece8de] flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-4 text-xs font-semibold tabular-nums">
                      <span className="inline-flex items-center gap-1 text-[#99763c]">
                        <Coins className="w-3.5 h-3.5" />
                        +¥{Number(m.rewardNdt || 0).toLocaleString('vi-VN')}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[#294b40]">
                        <Trophy className="w-3.5 h-3.5" />
                        +{Number(m.rewardPoints || 0).toLocaleString('vi-VN')} điểm
                      </span>
                    </div>
                    <button
                      type="button"
                      disabled={m.status !== 'Đang mở'}
                      onClick={() => openComplete(m)}
                      className="md-btn md-btn-primary text-xs py-1.5 px-3.5"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {m.status === 'Đang mở' ? 'Báo hoàn thành' : 'Đã đóng'}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}

          {/* Recent Submissions */}
          {submissions.length > 0 && (
            <div className="md-card p-5 sm:p-6">
              <h3 className="font-display text-lg font-semibold text-[#24332e] mb-3">
                Nhật ký hoàn thành nhiệm vụ gần đây
              </h3>
              <div className="divide-y divide-[#ece8de]">
                {submissions.slice(0, 15).map((sub) => (
                  <div
                    key={sub.id}
                    className="py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs"
                  >
                    <div>
                      <b className="text-[#24332e]">{sub.profileName}</b> hoàn thành{' '}
                      <span className="font-semibold text-[#294b40]">{sub.missionTitle}</span>
                      {sub.note && (
                        <span className="text-[#69756d]"> — “{sub.note}”</span>
                      )}
                    </div>
                    <div className="text-[11px] text-[#7c867f] tabular-nums">
                      +{sub.rewardPoints} đ · +¥{sub.rewardNdt} ·{' '}
                      {new Date(sub.createdAt).toLocaleString('vi-VN')}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        /* LEADERBOARD VIEW */
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1 p-1 bg-[#e8e5dc] rounded-xl">
              {(
                [
                  { id: 'points', label: 'Điểm năng nổ' },
                  { id: 'missions', label: 'Nhiệm vụ hoàn thành' },
                  { id: 'balance', label: 'Tài sản NDT' },
                  { id: 'accounts', label: 'Tài khoản năng nổ nhất' },
                ] as Array<{ id: RankMode; label: string }>
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setRankMode(m.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                    rankMode === m.id
                      ? 'bg-[#fffefa] text-[#24332e] shadow-sm'
                      : 'text-[#5c6860]'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          {rankMode === 'accounts' ? (
            <div className="md-card p-5 overflow-x-auto">
              <table className="w-full border-collapse min-w-[600px]">
                <thead>
                  <tr className="bg-[#f7f6f1] text-left text-[10px] tracking-wider uppercase text-[#7c867f]">
                    <th className="py-3 px-3">Hạng</th>
                    <th className="py-3 px-3">Tài khoản / Người chơi</th>
                    <th className="py-3 px-3">Số nhân vật</th>
                    <th className="py-3 px-3">Nhiệm vụ đã làm</th>
                    <th className="py-3 px-3">Tổng NDT</th>
                    <th className="py-3 px-3 text-right">Tổng điểm năng nổ</th>
                  </tr>
                </thead>
                <tbody>
                  {rankedAccounts.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-10 text-center text-xs text-[#69756d]">
                        Chưa có dữ liệu xếp hạng.
                      </td>
                    </tr>
                  ) : (
                    rankedAccounts.map((acc, idx) => (
                      <tr key={acc.ownerUid} className="border-t border-[#e8e5dc] text-xs">
                        <td className="py-3 px-3 font-display text-lg text-[#c39a58] tabular-nums">
                          #{idx + 1}
                        </td>
                        <td className="py-3 px-3 font-semibold text-[#24332e]">
                          {acc.ownerLabel}
                        </td>
                        <td className="py-3 px-3 tabular-nums">{acc.count} nhân vật</td>
                        <td className="py-3 px-3 tabular-nums">{acc.totalMissions}</td>
                        <td className="py-3 px-3 tabular-nums">
                          ¥{acc.totalBalance.toLocaleString('vi-VN')}
                        </td>
                        <td className="py-3 px-3 text-right font-semibold text-[#294b40] tabular-nums">
                          {acc.totalPoints.toLocaleString('vi-VN')} điểm
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          ) : (
            <>
              {/* Top 3 Podium */}
              {rankedCharacters.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {rankedCharacters.slice(0, 3).map((p, idx) => {
                    const cls = classMap.get(p.classId);
                    const metric =
                      rankMode === 'points'
                        ? `${Number(p.points || 0).toLocaleString('vi-VN')} điểm`
                        : rankMode === 'missions'
                          ? `${p.missionsCompleted || 0} nhiệm vụ`
                          : `¥${Number(p.balance || 0).toLocaleString('vi-VN')}`;
                    return (
                      <div
                        key={p.id}
                        className={`rounded-2xl p-5 border text-center ${
                          idx === 0
                            ? 'bg-[#213a33] border-[#213a33] text-white'
                            : 'bg-[#fffefa] border-[#e5e1d7] text-[#24332e]'
                        }`}
                      >
                        <div
                          className={`text-[11px] uppercase tracking-[1.8px] font-semibold mb-3 ${
                            idx === 0 ? 'text-[#e5ca91]' : 'text-[#99763c]'
                          }`}
                        >
                          {idx === 0 ? 'Quán quân · #1' : idx === 1 ? 'Á quân · #2' : 'Quý quân · #3'}
                        </div>
                        <SmartImage
                          src={p.avatar}
                          alt={p.name}
                          fallbackLabel={p.name}
                          avatarMode
                          className="w-16 h-16 rounded-full object-cover mx-auto border-2 border-[#c5a66a] text-xl"
                        />
                        <h3 className="font-display text-xl font-semibold mt-3">
                          {p.name}
                        </h3>
                        <div
                          className={`text-xs mt-0.5 ${
                            idx === 0 ? 'text-[#c9d6ce]' : 'text-[#69756d]'
                          }`}
                        >
                          {p.category === 'student'
                            ? cls?.name || 'Học sinh'
                            : p.roleTitle}
                        </div>
                        <div
                          className={`font-display text-2xl font-semibold mt-3 tabular-nums ${
                            idx === 0 ? 'text-[#e5ca91]' : 'text-[#294b40]'
                          }`}
                        >
                          {metric}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Full Table */}
              <div className="md-card p-5 overflow-x-auto">
                <table className="w-full border-collapse min-w-[660px]">
                  <thead>
                    <tr className="bg-[#f7f6f1] text-left text-[10px] tracking-wider uppercase text-[#7c867f]">
                      <th className="py-3 px-3">Hạng</th>
                      <th className="py-3 px-3">Nhân vật</th>
                      <th className="py-3 px-3">Vai trò / Lớp</th>
                      <th className="py-3 px-3">Nhiệm vụ</th>
                      <th className="py-3 px-3">Số dư (NDT)</th>
                      <th className="py-3 px-3 text-right">Điểm năng nổ</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rankedCharacters.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="py-10 text-center text-xs text-[#69756d]">
                          Chưa có nhân vật nào trong bảng xếp hạng.
                        </td>
                      </tr>
                    ) : (
                      rankedCharacters.map((p, idx) => {
                        const cls = classMap.get(p.classId);
                        return (
                          <tr key={p.id} className="border-t border-[#e8e5dc] text-xs">
                            <td className="py-3 px-3 font-display text-base text-[#c39a58] tabular-nums">
                              #{idx + 1}
                            </td>
                            <td className="py-3 px-3">
                              <div className="flex items-center gap-2.5">
                                <SmartImage
                                  src={p.avatar}
                                  alt={p.name}
                                  fallbackLabel={p.name}
                                  avatarMode
                                  className="w-8 h-8 rounded-full object-cover text-xs"
                                />
                                <div>
                                  <div className="font-semibold text-[#24332e]">{p.name}</div>
                                  <div className="text-[10px] text-[#7c867f]">
                                    Tác giả: {p.ownerLabel}
                                  </div>
                                </div>
                              </div>
                            </td>
                            <td className="py-3 px-3">
                              {p.category === 'student'
                                ? `${cls?.name || 'Học sinh'}${p.seatNumber ? ` · #${p.seatNumber}` : ''}`
                                : p.roleTitle}
                            </td>
                            <td className="py-3 px-3 tabular-nums">
                              {p.missionsCompleted || 0}
                            </td>
                            <td className="py-3 px-3 tabular-nums">
                              ¥{Number(p.balance || 0).toLocaleString('vi-VN')}
                            </td>
                            <td className="py-3 px-3 text-right font-semibold text-[#294b40] tabular-nums">
                              {Number(p.points || 0).toLocaleString('vi-VN')} điểm
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      )}

      {/* Complete Mission Modal */}
      {completingMission && (
        <div
          className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4"
          onClick={() => setCompletingMission(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-[#fffefa] border border-[#e5e1d7] rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-xl font-semibold text-[#24332e]">
                Báo hoàn thành nhiệm vụ
              </h3>
              <button
                type="button"
                onClick={() => setCompletingMission(null)}
                className="text-[#7c867f]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="text-xs text-[#546159] bg-[#f7f6f1] rounded-xl p-3">
              <b className="text-[#24332e] block">{completingMission.title}</b>
              Thưởng: <b>+¥{completingMission.rewardNdt}</b> và{' '}
              <b>+{completingMission.rewardPoints} điểm năng nổ</b>
            </div>
            <div>
              <label className="md-label">Chọn nhân vật nhận thưởng</label>
              <select
                className="md-input"
                value={pickedProfileId}
                onChange={(e) => setPickedProfileId(e.target.value)}
              >
                {myProfiles.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.roleTitle})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="md-label">Ghi chú / Link tình tiết hoàn thành</label>
              <textarea
                rows={3}
                className="md-input resize-y"
                value={submitNote}
                onChange={(e) => setSubmitNote(e.target.value)}
                placeholder="Tóm tắt tình tiết roleplay hoặc dán link bài viết..."
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setCompletingMission(null)}
                className="md-btn"
              >
                Hủy
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={handleConfirmComplete}
                className="md-btn md-btn-primary"
              >
                {submitting ? 'Đang ghi nhận...' : 'Xác nhận nhận thưởng'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
