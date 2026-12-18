import React, { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import {
  Home,
  FolderArchive,
  Users,
  LayoutGrid,
  GraduationCap,
  Newspaper,
  MapPin,
  Clock,
  BookOpen,
  Coins,
  ClipboardCheck,
  Trophy,
  Settings,
  Menu,
  X,
  Lock,
  LogOut,
  UserPlus,
} from 'lucide-react';
import {
  auth,
  formatErrorMessage,
  isAdminEmail,
  signInWithGoogle,
  signOutUser,
  testConnection,
} from './firebase';
import {
  ADMIN_EMAIL,
  BASE_CLASSES,
  DEFAULT_SETTINGS,
  PAGE_LABELS,
} from './constants';
import {
  assignSeatAdmin,
  completeMission,
  createWallPost,
  deleteCharacterProfile,
  deleteMission,
  deleteWallPost,
  fetchAllSeats,
  fetchClasses,
  fetchMissions,
  fetchMissionSubmissions,
  fetchProfiles,
  fetchSchoolSettings,
  fetchTransactions,
  fetchWallPosts,
  saveCharacterProfile,
  saveClass,
  saveMission,
  saveSchoolSettings,
  seedDefaultClasses,
  syncUserAccount,
  updateCharacterCurrency,
} from './services/firestoreService';
import type {
  AuthUserState,
  CharacterProfile,
  ClassSeat,
  CurrencyTransaction,
  Mission,
  MissionSubmission,
  PageId,
  SchoolClass,
  SchoolSettings,
  TxType,
  WallPost,
} from './types';
import { HomePage } from './pages/HomePage';
import { ArchivesPage } from './pages/ArchivesPage';
import { StudentsPage } from './pages/StudentsPage';
import { ClassesPage } from './pages/ClassesPage';
import { StaffPage } from './pages/StaffPage';
import { WallPage } from './pages/WallPage';
import { CampusPage } from './pages/CampusPage';
import { HistoryPage } from './pages/HistoryPage';
import { RulesPage } from './pages/RulesPage';
import { EconomyPage } from './pages/EconomyPage';
import { MissionsLeaderboardPage } from './pages/MissionsLeaderboardPage';
import { SettingsPage } from './pages/SettingsPage';

export default function App() {
  const [activePage, setActivePage] = useState<PageId>('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [autoOpenArchiveForm, setAutoOpenArchiveForm] = useState(false);

  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<AuthUserState | null>(null);

  const [settings, setSettings] = useState<SchoolSettings>(DEFAULT_SETTINGS);
  const [classes, setClasses] = useState<SchoolClass[]>(BASE_CLASSES);
  const [seatsByClass, setSeatsByClass] = useState<Record<string, ClassSeat[]>>({});
  const [profiles, setProfiles] = useState<CharacterProfile[]>([]);
  const [posts, setPosts] = useState<WallPost[]>([]);
  const [transactions, setTransactions] = useState<CurrencyTransaction[]>([]);
  const [missions, setMissions] = useState<Mission[]>([]);
  const [submissions, setSubmissions] = useState<MissionSubmission[]>([]);
  const [loadingData, setLoadingData] = useState(true);

  const [toastMsg, setToastMsg] = useState('');
  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
  }, []);

  useEffect(() => {
    if (!toastMsg) return;
    const t = window.setTimeout(() => setToastMsg(''), 3400);
    return () => window.clearTimeout(t);
  }, [toastMsg]);

  // Initial Firestore connection validation + Auth subscription
  useEffect(() => {
    void testConnection();
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      if (fbUser) {
        const nextUser: AuthUserState = {
          uid: fbUser.uid,
          email: fbUser.email || '',
          displayName: fbUser.displayName || fbUser.email?.split('@')[0] || 'Thành viên',
          photoURL: fbUser.photoURL || '',
          emailVerified: fbUser.emailVerified,
          isAdmin: isAdminEmail(fbUser.email, fbUser.emailVerified),
        };
        setUser(nextUser);
        setAuthReady(true);
        try {
          await syncUserAccount(nextUser);
        } catch (err) {
          console.warn('User sync skipped:', err);
        }
      } else {
        setUser(null);
        setAuthReady(true);
      }
    });
    return unsub;
  }, []);

  const loadAllData = useCallback(async () => {
    setLoadingData(true);
    try {
      const [s, cList, pList, wList, txList, mList, subList] = await Promise.all([
        fetchSchoolSettings(),
        fetchClasses(),
        fetchProfiles(),
        fetchWallPosts(),
        fetchTransactions(),
        fetchMissions(),
        fetchMissionSubmissions(),
      ]);
      setSettings(s);
      setClasses(cList);
      setProfiles(pList);
      setPosts(wList);
      setTransactions(txList);
      setMissions(mList);
      setSubmissions(subList);
      const seatMap = await fetchAllSeats(cList.map((c) => c.id));
      setSeatsByClass(seatMap);
      document.title = `${s.name} · ${s.chinese}`;
    } catch (err) {
      showToast(formatErrorMessage(err));
    } finally {
      setLoadingData(false);
    }
  }, [showToast]);

  useEffect(() => {
    void loadAllData();
  }, [loadAllData]);

  const navigate = useCallback((page: PageId, openArchiveForm = false) => {
    setActivePage(page);
    setMobileMenuOpen(false);
    if (page === 'archives' && openArchiveForm) {
      setAutoOpenArchiveForm(true);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleLogin = async () => {
    try {
      const res = await signInWithGoogle();
      const email = res.user.email || '';
      const admin = isAdminEmail(email, res.user.emailVerified);
      showToast(
        admin
          ? `Đã đăng nhập quyền quản trị: ${email}`
          : `Xin chào ${res.user.displayName || email}! Bạn có thể tạo hồ sơ nhân vật không giới hạn.`
      );
      await loadAllData();
    } catch (err) {
      showToast('Đăng nhập không thành công: ' + formatErrorMessage(err));
    }
  };

  const handleLogout = async () => {
    try {
      await signOutUser();
      showToast('Đã đăng xuất tài khoản.');
    } catch (err) {
      showToast('Lỗi đăng xuất: ' + formatErrorMessage(err));
    }
  };

  // Click "Đăng ký" -> redirect straight to Lưu trữ hồ sơ with registration form open
  const handleRegisterClick = () => {
    navigate('archives', true);
    if (!user) {
      showToast('Chuyển tới Lưu trữ hồ sơ — hãy đăng nhập Google để nộp hồ sơ.');
    }
  };

  // Mutations
  const handleSaveSettings = async (next: SchoolSettings) => {
    await saveSchoolSettings(next);
    setSettings(next);
    document.title = `${next.name} · ${next.chinese}`;
  };

  const handleUpdateCoverQuick = async (coverUrl: string) => {
    if (!user?.isAdmin) return;
    const next = { ...settings, cover: coverUrl };
    await handleSaveSettings(next);
    showToast('Đã cập nhật ảnh bìa trường.');
  };

  const handleSaveClass = async (cls: SchoolClass) => {
    await saveClass(cls);
    setClasses((prev) => prev.map((c) => (c.id === cls.id ? cls : c)));
  };

  const handleSeedClasses = async () => {
    await seedDefaultClasses();
    const cList = await fetchClasses();
    setClasses(cList);
    showToast('Đã đồng bộ 18 lớp chuẩn (20 chỗ ngồi/lớp).');
  };

  const handleSaveProfile = async (
    data: Omit<CharacterProfile, 'id' | 'createdAt' | 'updatedAt'> & { id?: string },
    existing?: CharacterProfile | null
  ) => {
    const saved = await saveCharacterProfile(data, {
      existingProfile: existing || null,
      isAdmin: Boolean(user?.isAdmin),
    });
    const [nextProfiles, nextSeats] = await Promise.all([
      fetchProfiles(),
      fetchAllSeats(classes.map((c) => c.id)),
    ]);
    setProfiles(nextProfiles);
    setSeatsByClass(nextSeats);
    showToast(
      existing
        ? `Đã cập nhật hồ sơ ${saved.name}.`
        : `Đã lưu trữ hồ sơ ${saved.name}${saved.seatNumber ? ` · Ghế #${saved.seatNumber}` : ''}!`
    );
  };

  const handleDeleteProfile = async (profile: CharacterProfile) => {
    await deleteCharacterProfile(profile);
    const [nextProfiles, nextSeats] = await Promise.all([
      fetchProfiles(),
      fetchAllSeats(classes.map((c) => c.id)),
    ]);
    setProfiles(nextProfiles);
    setSeatsByClass(nextSeats);
    showToast(`Đã xóa hồ sơ ${profile.name}.`);
  };

  const handleAssignSeatAdmin = async (
    classId: string,
    seatNumber: number,
    profile: CharacterProfile
  ) => {
    await assignSeatAdmin(classId, seatNumber, profile);
    const [nextProfiles, nextSeats] = await Promise.all([
      fetchProfiles(),
      fetchAllSeats(classes.map((c) => c.id)),
    ]);
    setProfiles(nextProfiles);
    setSeatsByClass(nextSeats);
  };

  const handleCreatePost = async (post: Omit<WallPost, 'id' | 'createdAt'>) => {
    const created = await createWallPost(post);
    setPosts((prev) => [created, ...prev]);
  };

  const handleDeletePost = async (id: string) => {
    await deleteWallPost(id);
    setPosts((prev) => prev.filter((p) => p.id !== id));
    showToast('Đã xóa bài viết.');
  };

  const handleUpdateCurrency = async (params: {
    profile: CharacterProfile;
    txType: Exclude<TxType, 'mission_reward'>;
    amount: number;
    reason: string;
  }) => {
    const { newBalance, tx } = await updateCharacterCurrency(params);
    setProfiles((prev) =>
      prev.map((p) => (p.id === params.profile.id ? { ...p, balance: newBalance } : p))
    );
    setTransactions((prev) => [tx, ...prev]);
  };

  const handleSaveMission = async (
    mission: Omit<Mission, 'id' | 'createdAt' | 'updatedAt'> & { id?: string }
  ) => {
    const saved = await saveMission(mission);
    setMissions((prev) => {
      const idx = prev.findIndex((m) => m.id === saved.id);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = saved;
        return copy;
      }
      return [saved, ...prev];
    });
  };

  const handleDeleteMission = async (id: string) => {
    await deleteMission(id);
    setMissions((prev) => prev.filter((m) => m.id !== id));
    showToast('Đã xóa nhiệm vụ.');
  };

  const handleCompleteMission = async (params: {
    mission: Mission;
    profile: CharacterProfile;
    note: string;
  }) => {
    const res = await completeMission(params);
    setSubmissions((prev) => [res.submission, ...prev]);
    setProfiles((prev) =>
      prev.map((p) =>
        p.id === params.profile.id
          ? {
              ...p,
              balance: res.newBalance,
              points: res.newPoints,
              missionsCompleted: Number(p.missionsCompleted || 0) + 1,
            }
          : p
      )
    );
    if (params.mission.rewardNdt > 0) {
      const txList = await fetchTransactions();
      setTransactions(txList);
    }
  };

  const mainNavItems: Array<{ id: PageId; label: string; icon: React.ReactNode }> = [
    { id: 'home', label: 'Tổng quan', icon: <Home className="w-4 h-4" /> },
    { id: 'archives', label: 'Lưu trữ hồ sơ', icon: <FolderArchive className="w-4 h-4" /> },
    { id: 'students', label: 'Học sinh & hồ sơ', icon: <Users className="w-4 h-4" /> },
    { id: 'classes', label: 'Lớp học & sĩ số', icon: <LayoutGrid className="w-4 h-4" /> },
    { id: 'staff', label: 'Giáo viên & nhân sự', icon: <GraduationCap className="w-4 h-4" /> },
    { id: 'wall', label: 'Tường trường', icon: <Newspaper className="w-4 h-4" /> },
    { id: 'campus', label: 'Khuôn viên', icon: <MapPin className="w-4 h-4" /> },
  ];

  const utilNavItems: Array<{
    id: PageId;
    label: string;
    icon: React.ReactNode;
    adminOnlyLock?: boolean;
  }> = [
    { id: 'missions', label: 'Nhiệm vụ trường', icon: <ClipboardCheck className="w-4 h-4" /> },
    { id: 'leaderboard', label: 'Bảng xếp hạng', icon: <Trophy className="w-4 h-4" /> },
    { id: 'economy', label: 'NDT & tỷ giá', icon: <Coins className="w-4 h-4" /> },
    { id: 'history', label: 'Lịch sử trường', icon: <Clock className="w-4 h-4" /> },
    { id: 'rules', label: 'Nội quy & quy cách role', icon: <BookOpen className="w-4 h-4" /> },
    {
      id: 'settings',
      label: 'Quản trị website',
      icon: <Settings className="w-4 h-4" />,
      adminOnlyLock: true,
    },
  ];

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-[256px_minmax(0,1fr)]">
      {/* Mobile Drawer Backdrop */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/45 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-40 h-screen w-[256px] bg-[#213a33] text-[#e9eee8] p-4 sm:py-6 sm:px-4 flex flex-col overflow-y-auto sidebar-scroll transition-transform duration-200 ${
          mobileMenuOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="flex items-center justify-between gap-2 px-2 pb-5 border-b border-white/15">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-10 h-10 rounded-full border border-[#d9c18d]/60 grid place-items-center text-[#e5ca91] font-cn text-lg shrink-0">
              明
            </div>
            <div className="min-w-0">
              <strong className="block font-display text-[15px] tracking-wide truncate">
                {settings.name.replace(/ tư lập$/i, '').toUpperCase()}
              </strong>
              <small className="block text-[#aebdb4] text-[9px] tracking-[1.3px] mt-0.5 truncate">
                PRIVATE HIGH SCHOOL · 上海
              </small>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            className="lg:hidden text-[#c4d0c8] p-1"
            aria-label="Đóng menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="text-[9px] tracking-[1.8px] uppercase text-[#8ea49a] px-3 pt-5 pb-2">
          Không gian trường
        </div>
        <nav className="grid gap-1">
          {mainNavItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => navigate(item.id)}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-[12.5px] text-left transition-colors ${
                activePage === item.id
                  ? 'bg-white/15 text-white font-semibold'
                  : 'text-[#c4d0c8] hover:bg-white/10 hover:text-white'
              }`}
            >
              <span className="opacity-90 shrink-0">{item.icon}</span>
              <span className="truncate">{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="text-[9px] tracking-[1.8px] uppercase text-[#8ea49a] px-3 pt-5 pb-2">
          Thông tin &amp; tiện ích
        </div>
        <nav className="grid gap-1">
          {utilNavItems.map((item) => {
            const locked = item.adminOnlyLock && !user?.isAdmin;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  if (locked) {
                    showToast(`Chỉ Gmail ${ADMIN_EMAIL} mới được phép truy cập Quản trị website.`);
                  }
                  navigate(item.id);
                }}
                className={`flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-[12.5px] text-left transition-colors ${
                  activePage === item.id
                    ? 'bg-white/15 text-white font-semibold'
                    : 'text-[#c4d0c8] hover:bg-white/10 hover:text-white'
                }`}
              >
                <span className="flex items-center gap-3 min-w-0">
                  <span className="opacity-90 shrink-0">{item.icon}</span>
                  <span className="truncate">{item.label}</span>
                </span>
                {locked && <Lock className="w-3.5 h-3.5 text-[#a4b6ac] shrink-0" />}
              </button>
            );
          })}
        </nav>

        <div className="mt-auto pt-4 px-2.5 border-t border-white/15 text-[10px] text-[#9caf9f] leading-relaxed">
          NIÊN KHÓA 2026—2027
          <br />
          <b className="text-[#e4c98e] font-cn">{settings.chinese}</b>
          <br />
          Thượng Hải, Trung Quốc · Bối cảnh hư cấu
        </div>
      </aside>

      {/* Main Content */}
      <main className="min-w-0 flex flex-col">
        {/* Topbar */}
        <header className="sticky top-0 z-20 min-h-[68px] flex items-center justify-between gap-3 px-4 sm:px-8 py-2.5 border-b border-[#e5e1d7] bg-[#fffefa]/90 backdrop-blur-md">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden md-btn py-2 px-2.5"
              aria-label="Mở menu"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="text-xs text-[#69756d] truncate">
              MINH ĐỨC / <b className="text-[#24332e]">{PAGE_LABELS[activePage]}</b>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className="hidden xl:inline text-[11px] text-[#69756d] max-w-[240px] truncate mr-1">
              {!authReady
                ? 'Đang kiểm tra tài khoản...'
                : user?.isAdmin
                  ? `Quản trị · ${user.email}`
                  : user
                    ? `${user.displayName}`
                    : 'Chưa đăng nhập · Chế độ xem'}
            </span>

            <button
              type="button"
              onClick={handleRegisterClick}
              className="md-btn md-btn-gold text-xs py-2 px-3"
            >
              <UserPlus className="w-3.5 h-3.5" />
              Đăng ký
            </button>

            {user ? (
              <button
                type="button"
                onClick={handleLogout}
                className="md-btn text-xs py-2 px-3"
              >
                <LogOut className="w-3.5 h-3.5" />
                Đăng xuất
              </button>
            ) : (
              <button
                type="button"
                onClick={handleLogin}
                className="md-btn md-btn-primary text-xs py-2 px-3"
              >
                Đăng nhập Google
              </button>
            )}
          </div>
        </header>

        {/* Page Content Container */}
        <div className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-8 py-6 sm:py-8">
          {loadingData && profiles.length === 0 ? (
            <div className="py-16 text-center text-xs text-[#69756d]">
              <div className="w-10 h-10 rounded-full border-2 border-[#e5e1d7] border-t-[#294b40] animate-spin mx-auto mb-3" />
              Đang tải dữ liệu Minh Đức...
            </div>
          ) : (
            <>
              {activePage === 'home' && (
                <HomePage
                  settings={settings}
                  classes={classes}
                  profiles={profiles}
                  posts={posts}
                  isAdmin={Boolean(user?.isAdmin)}
                  onNavigate={navigate}
                  onUpdateCover={handleUpdateCoverQuick}
                />
              )}

              {activePage === 'archives' && (
                <ArchivesPage
                  profiles={profiles}
                  classes={classes}
                  seatsByClass={seatsByClass}
                  user={user}
                  autoOpenForm={autoOpenArchiveForm}
                  onAutoFormConsumed={() => setAutoOpenArchiveForm(false)}
                  onSaveProfile={handleSaveProfile}
                  onDeleteProfile={handleDeleteProfile}
                  onRequestLogin={handleLogin}
                  onToast={showToast}
                />
              )}

              {activePage === 'students' && (
                <StudentsPage
                  profiles={profiles}
                  classes={classes}
                  user={user}
                  onOpenArchiveForm={() => navigate('archives', true)}
                  onDeleteProfile={handleDeleteProfile}
                  onNavigateToArchives={() => navigate('archives')}
                />
              )}

              {activePage === 'classes' && (
                <ClassesPage
                  classes={classes}
                  profiles={profiles}
                  seatsByClass={seatsByClass}
                  user={user}
                  onSaveClass={handleSaveClass}
                  onAssignSeatAdmin={handleAssignSeatAdmin}
                  onOpenArchiveForm={() => navigate('archives', true)}
                  onToast={showToast}
                />
              )}

              {activePage === 'staff' && (
                <StaffPage
                  profiles={profiles}
                  classes={classes}
                  user={user}
                  onOpenArchiveForm={() => navigate('archives', true)}
                  onNavigateToArchives={() => navigate('archives')}
                  onDeleteProfile={handleDeleteProfile}
                />
              )}

              {activePage === 'wall' && (
                <WallPage
                  posts={posts}
                  user={user}
                  onCreatePost={handleCreatePost}
                  onDeletePost={handleDeletePost}
                  onToast={showToast}
                />
              )}

              {activePage === 'campus' && (
                <CampusPage
                  settings={settings}
                  isAdmin={Boolean(user?.isAdmin)}
                  onSaveSettings={handleSaveSettings}
                  onToast={showToast}
                />
              )}

              {activePage === 'history' && (
                <HistoryPage
                  settings={settings}
                  isAdmin={Boolean(user?.isAdmin)}
                  onSaveSettings={handleSaveSettings}
                  onToast={showToast}
                />
              )}

              {activePage === 'rules' && (
                <RulesPage
                  settings={settings}
                  isAdmin={Boolean(user?.isAdmin)}
                  onSaveSettings={handleSaveSettings}
                  onToast={showToast}
                />
              )}

              {activePage === 'economy' && (
                <EconomyPage
                  profiles={profiles}
                  transactions={transactions}
                  user={user}
                  onUpdateCurrency={handleUpdateCurrency}
                  onRequestLogin={handleLogin}
                  onToast={showToast}
                />
              )}

              {(activePage === 'missions' || activePage === 'leaderboard') && (
                <MissionsLeaderboardPage
                  initialTab={activePage}
                  missions={missions}
                  submissions={submissions}
                  profiles={profiles}
                  classes={classes}
                  user={user}
                  onSaveMission={handleSaveMission}
                  onDeleteMission={handleDeleteMission}
                  onCompleteMission={handleCompleteMission}
                  onRequestLogin={handleLogin}
                  onToast={showToast}
                />
              )}

              {activePage === 'settings' && (
                <SettingsPage
                  settings={settings}
                  classes={classes}
                  profiles={profiles}
                  posts={posts}
                  missions={missions}
                  user={user}
                  onSaveSettings={handleSaveSettings}
                  onSeedClasses={handleSeedClasses}
                  onNavigate={(p) => navigate(p)}
                  onRequestLogin={handleLogin}
                  onToast={showToast}
                />
              )}
            </>
          )}

          {/* Footer */}
          <footer className="mt-8 pt-4 border-t border-[#e5e1d7] flex flex-wrap justify-between gap-2 text-[10px] tracking-wider text-[#8a948d]">
            <span>
              © 2026 {settings.name.toUpperCase()} · {settings.chinese}
            </span>
            <span>THẾ GIỚI HƯ CẤU · ROLEPLAY SANDBOX</span>
          </footer>
        </div>
      </main>

      {/* Toast Notification */}
      <div
        className={`fixed right-5 bottom-5 z-50 max-w-sm bg-[#213a33] text-white px-4 py-3 rounded-xl shadow-xl text-xs leading-relaxed transition-all duration-200 ${
          toastMsg
            ? 'opacity-100 translate-y-0 pointer-events-auto'
            : 'opacity-0 translate-y-2 pointer-events-none'
        }`}
        role="status"
        aria-live="polite"
      >
        {toastMsg}
      </div>
    </div>
  );
}
