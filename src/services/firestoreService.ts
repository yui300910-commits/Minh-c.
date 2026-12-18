import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  runTransaction,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import {
  auth,
  db,
  handleFirestoreError,
  isAdminEmail,
  OperationType,
} from '../firebase';
import { BASE_CLASSES, DEFAULT_SETTINGS, MAX_CLASS_CAPACITY } from '../constants';
import type {
  AuthUserState,
  CharacterProfile,
  ClassSeat,
  CurrencyTransaction,
  Mission,
  MissionSubmission,
  SchoolClass,
  SchoolSettings,
  TxType,
  WallPost,
} from '../types';

function nowIso(): string {
  return new Date().toISOString();
}

function makeSafeId(prefix = 'id'): string {
  const raw =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  return `${prefix}-${raw}`.replace(/[^a-zA-Z0-9_-]/g, '');
}

function clampStr(val: unknown, max: number): string {
  return String(val ?? '').slice(0, max);
}

function clampNum(val: unknown, min: number, max: number, fallback = 0): number {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

// ---- User Account ----
export async function syncUserAccount(user: AuthUserState): Promise<void> {
  const path = `users/${user.uid}`;
  try {
    const ref = doc(db, 'users', user.uid);
    const snap = await getDoc(ref);
    const adminFlag = isAdminEmail(user.email, user.emailVerified);
    if (!snap.exists()) {
      await setDoc(ref, {
        uid: user.uid,
        email: clampStr(user.email, 200),
        displayName: clampStr(user.displayName || user.email.split('@')[0] || 'Thành viên', 120),
        photoURL: clampStr(user.photoURL, 1000),
        isAdmin: adminFlag,
        createdAt: nowIso(),
        updatedAt: nowIso(),
      });
    } else {
      await updateDoc(ref, {
        displayName: clampStr(user.displayName || user.email.split('@')[0] || 'Thành viên', 120),
        photoURL: clampStr(user.photoURL, 1000),
        updatedAt: nowIso(),
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

// ---- School Settings ----
export async function fetchSchoolSettings(): Promise<SchoolSettings> {
  const path = 'settings/school';
  try {
    const snap = await getDoc(doc(db, 'settings', 'school'));
    if (!snap.exists()) return DEFAULT_SETTINGS;
    const data = snap.data() as Partial<SchoolSettings>;
    return {
      ...DEFAULT_SETTINGS,
      ...data,
      campusItems:
        Array.isArray(data.campusItems) && data.campusItems.length
          ? data.campusItems
          : DEFAULT_SETTINGS.campusItems,
      historyTimeline:
        Array.isArray(data.historyTimeline) && data.historyTimeline.length
          ? data.historyTimeline
          : DEFAULT_SETTINGS.historyTimeline,
      rulesRoles:
        Array.isArray(data.rulesRoles) && data.rulesRoles.length
          ? data.rulesRoles
          : DEFAULT_SETTINGS.rulesRoles,
      rulesGuidelines:
        Array.isArray(data.rulesGuidelines) && data.rulesGuidelines.length
          ? data.rulesGuidelines
          : DEFAULT_SETTINGS.rulesGuidelines,
    };
  } catch (err) {
    console.warn('Could not read settings/school, using defaults:', err);
    return DEFAULT_SETTINGS;
  }
}

export async function saveSchoolSettings(settings: SchoolSettings): Promise<void> {
  const path = 'settings/school';
  try {
    const payload = {
      name: clampStr(settings.name || 'Minh Đức tư lập', 120),
      chinese: clampStr(settings.chinese || '明德私立中学', 120),
      location: clampStr(settings.location, 200),
      founded: clampStr(settings.founded, 20),
      kicker: clampStr(settings.kicker, 160),
      heroTitle: clampStr(settings.heroTitle, 200),
      description: clampStr(settings.description, 1500),
      cover: clampStr(settings.cover, 200000),
      showcaseImage: clampStr(settings.showcaseImage, 200000),
      showcaseTitle: clampStr(settings.showcaseTitle, 160),
      showcaseDesc: clampStr(settings.showcaseDesc, 500),
      campusBanner: clampStr(settings.campusBanner, 200000),
      campusAddress: clampStr(settings.campusAddress, 240),
      campusArea: clampStr(settings.campusArea, 80),
      campusItems: (settings.campusItems || []).slice(0, 24),
      historyIntro: clampStr(settings.historyIntro, 2500),
      historyIntro2: clampStr(settings.historyIntro2, 2500),
      historyNote: clampStr(settings.historyNote, 600),
      historyTimeline: (settings.historyTimeline || []).slice(0, 40),
      rulesNotice: clampStr(settings.rulesNotice, 1500),
      rulesRoles: (settings.rulesRoles || []).slice(0, 20),
      rulesGuidelines: (settings.rulesGuidelines || []).slice(0, 20),
      updatedAt: nowIso(),
    };
    await setDoc(doc(db, 'settings', 'school'), payload);
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

// ---- Classes ----
export async function fetchClasses(): Promise<SchoolClass[]> {
  const path = 'classes';
  try {
    const q = query(collection(db, 'classes'), limit(50));
    const snap = await getDocs(q);
    if (snap.empty) return BASE_CLASSES;
    const list: SchoolClass[] = snap.docs.map((d) => {
      const data = d.data() as Omit<SchoolClass, 'id'>;
      return {
        ...data,
        id: d.id,
        capacity: Math.min(MAX_CLASS_CAPACITY, Math.max(1, Number(data.capacity || MAX_CLASS_CAPACITY))),
      };
    });
    const orderMap = new Map(BASE_CLASSES.map((c, idx) => [c.id, idx]));
    list.sort((a, b) => (orderMap.get(a.id) ?? 999) - (orderMap.get(b.id) ?? 999));
    return list;
  } catch (err) {
    console.warn('Could not fetch classes, using defaults:', err);
    return BASE_CLASSES;
  }
}

export async function saveClass(cls: SchoolClass): Promise<void> {
  const path = `classes/${cls.id}`;
  try {
    await setDoc(doc(db, 'classes', cls.id), {
      name: clampStr(cls.name, 60),
      grade: cls.grade,
      section: clampNum(cls.section, 1, 20, 1),
      level: clampStr(cls.level, 40),
      room: clampStr(cls.room, 40),
      capacity: clampNum(cls.capacity, 1, MAX_CLASS_CAPACITY, MAX_CLASS_CAPACITY),
      teacherId: clampStr(cls.teacherId, 128),
      note: clampStr(cls.note, 500),
      updatedAt: nowIso(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function seedDefaultClasses(): Promise<void> {
  const path = 'classes';
  try {
    const batch = writeBatch(db);
    for (const c of BASE_CLASSES) {
      batch.set(doc(db, 'classes', c.id), {
        name: c.name,
        grade: c.grade,
        section: c.section,
        level: c.level,
        room: c.room,
        capacity: MAX_CLASS_CAPACITY,
        teacherId: c.teacherId || '',
        note: '',
        updatedAt: nowIso(),
      });
    }
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

// ---- Seats ----
export async function fetchClassSeats(classId: string): Promise<ClassSeat[]> {
  const path = `classes/${classId}/seats`;
  try {
    const snap = await getDocs(query(collection(db, 'classes', classId, 'seats'), limit(25)));
    return snap.docs.map((d) => ({
      ...(d.data() as Omit<ClassSeat, 'id'>),
      id: d.id,
    }));
  } catch (err) {
    console.warn(`Could not fetch seats for ${classId}:`, err);
    return [];
  }
}

export async function fetchAllSeats(classIds: string[]): Promise<Record<string, ClassSeat[]>> {
  const entries = await Promise.all(
    classIds.map(async (id) => [id, await fetchClassSeats(id)] as const)
  );
  const map: Record<string, ClassSeat[]> = {};
  for (const [id, seats] of entries) {
    map[id] = seats;
  }
  return map;
}

// ---- Character Profiles / Archives ----
export async function fetchProfiles(): Promise<CharacterProfile[]> {
  const path = 'profiles';
  try {
    const snap = await getDocs(query(collection(db, 'profiles'), limit(500)));
    return snap.docs
      .map((d) => ({
        ...(d.data() as Omit<CharacterProfile, 'id'>),
        id: d.id,
      }))
      .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

/**
 * Atomically saves a character profile and claims/releases/moves its seat in
 * `/classes/{classId}/seats/seat-{seatNumber}` so no two students can occupy the
 * same seat in a 20-seat class.
 */
export async function saveCharacterProfile(
  profileInput: Omit<CharacterProfile, 'id' | 'createdAt' | 'updatedAt'> & { id?: string },
  options: {
    existingProfile?: CharacterProfile | null;
    isAdmin: boolean;
  }
): Promise<CharacterProfile> {
  const user = auth.currentUser;
  if (!user) throw new Error('Vui lòng đăng nhập Google để lưu hồ sơ.');

  const id = profileInput.id || makeSafeId('chr');
  const path = `profiles/${id}`;
  const existing = options.existingProfile || null;
  const now = nowIso();

  const ownerUid = existing ? existing.ownerUid : user.uid;
  const ownerLabel = clampStr(
    profileInput.ownerLabel || existing?.ownerLabel || user.displayName || 'Người chơi',
    80
  );

  const nextClassId = profileInput.category === 'student' ? clampStr(profileInput.classId, 40) : '';
  const nextSeatNumber =
    profileInput.category === 'student' && nextClassId
      ? Math.round(clampNum(profileInput.seatNumber, 0, MAX_CLASS_CAPACITY, 0))
      : 0;

  if (profileInput.category === 'student' && nextClassId && (nextSeatNumber < 1 || nextSeatNumber > MAX_CLASS_CAPACITY)) {
    throw new Error('Vui lòng chọn một chỗ ngồi hợp lệ (1–20) trên sơ đồ lớp.');
  }

  const cleanPayload = {
    ownerUid,
    ownerLabel,
    category: profileInput.category,
    roleTitle: clampStr(profileInput.roleTitle || 'Học sinh', 120),
    name: clampStr(profileInput.name, 120),
    chinese: clampStr(profileInput.chinese, 120),
    nickname: clampStr(profileInput.nickname, 120),
    code: clampStr(profileInput.code, 60),
    gender: clampStr(profileInput.gender, 40),
    age: clampNum(profileInput.age, 0, 120, 0),
    birthday: clampStr(profileInput.birthday, 60),
    height: clampStr(profileInput.height, 40),
    weight: clampStr(profileInput.weight, 40),
    bloodType: clampStr(profileInput.bloodType, 20),
    zodiac: clampStr(profileInput.zodiac, 40),
    origin: clampStr(profileInput.origin, 160),
    family: clampStr(profileInput.family, 300),
    appearance: clampStr(profileInput.appearance, 1000),
    personality: clampStr(profileInput.personality, 1000),
    hobbies: clampStr(profileInput.hobbies, 600),
    weakness: clampStr(profileInput.weakness, 600),
    academic: clampStr(profileInput.academic, 120),
    department: clampStr(profileInput.department, 100),
    office: clampStr(profileInput.office, 120),
    club: clampStr(profileInput.club, 160),
    status: clampStr(profileInput.status || (profileInput.category === 'student' ? 'Đang theo học' : 'Đang công tác'), 60),
    approvalStatus: profileInput.approvalStatus || 'Đã lưu trữ',
    classId: nextClassId,
    homeroomClassId: profileInput.category !== 'student' ? clampStr(profileInput.homeroomClassId, 40) : '',
    seatNumber: nextSeatNumber,
    balance: clampNum(profileInput.balance, 0, 999999999, 0),
    points: clampNum(profileInput.points, 0, 99999999, 0),
    missionsCompleted: clampNum(profileInput.missionsCompleted, 0, 100000, 0),
    bio: clampStr(profileInput.bio, 5000),
    relations: clampStr(profileInput.relations, 2000),
    goal: clampStr(profileInput.goal, 1000),
    quote: clampStr(profileInput.quote, 400),
    tags: clampStr(profileInput.tags, 300),
    avatar: clampStr(profileInput.avatar, 200000),
    cover: clampStr(profileInput.cover, 200000),
    createdAt: existing?.createdAt || now,
    updatedAt: now,
  };

  try {
    await runTransaction(db, async (tx) => {
      const profileRef = doc(db, 'profiles', id);

      const oldClassId = existing?.classId || '';
      const oldSeatNumber = existing?.seatNumber || 0;
      const seatChanged = oldClassId !== nextClassId || oldSeatNumber !== nextSeatNumber;

      // Read target seat first if claiming a seat
      if (nextClassId && nextSeatNumber >= 1) {
        const nextSeatRef = doc(db, 'classes', nextClassId, 'seats', `seat-${nextSeatNumber}`);
        const nextSeatSnap = await tx.get(nextSeatRef);
        if (nextSeatSnap.exists()) {
          const occupant = nextSeatSnap.data() as ClassSeat;
          if (occupant.profileId !== id) {
            throw new Error(
              `Ghế số ${nextSeatNumber} trong lớp đã có ${occupant.occupantName} ngồi. Vui lòng chọn ghế trống khác.`
            );
          }
        }
      }

      // Release old seat if moved or changed category
      if (seatChanged && oldClassId && oldSeatNumber >= 1) {
        const oldSeatRef = doc(db, 'classes', oldClassId, 'seats', `seat-${oldSeatNumber}`);
        const oldSeatSnap = await tx.get(oldSeatRef);
        if (oldSeatSnap.exists()) {
          const occupant = oldSeatSnap.data() as ClassSeat;
          if (occupant.profileId === id || options.isAdmin) {
            tx.delete(oldSeatRef);
          }
        }
      }

      // Save profile
      tx.set(profileRef, cleanPayload);

      // Occupy/refresh new seat
      if (nextClassId && nextSeatNumber >= 1) {
        const nextSeatRef = doc(db, 'classes', nextClassId, 'seats', `seat-${nextSeatNumber}`);
        tx.set(nextSeatRef, {
          classId: nextClassId,
          seatNumber: nextSeatNumber,
          profileId: id,
          ownerUid,
          occupantName: cleanPayload.name,
          occupantChinese: cleanPayload.chinese,
          occupantCode: cleanPayload.code,
          occupantAvatar: cleanPayload.avatar,
          updatedAt: now,
        });
      }
    });

    return {
      ...cleanPayload,
      id,
    } as CharacterProfile;
  } catch (err) {
    if (err instanceof Error && err.message.includes('Ghế số')) {
      throw err;
    }
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function deleteCharacterProfile(profile: CharacterProfile): Promise<void> {
  const path = `profiles/${profile.id}`;
  try {
    const batch = writeBatch(db);
    batch.delete(doc(db, 'profiles', profile.id));
    if (profile.classId && profile.seatNumber >= 1) {
      batch.delete(doc(db, 'classes', profile.classId, 'seats', `seat-${profile.seatNumber}`));
    }
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function assignSeatAdmin(
  classId: string,
  seatNumber: number,
  profile: CharacterProfile
): Promise<void> {
  await saveCharacterProfile(
    {
      ...profile,
      category: 'student',
      classId,
      seatNumber,
    },
    { existingProfile: profile, isAdmin: true }
  );
}

// ---- Wall Posts ----
export async function fetchWallPosts(): Promise<WallPost[]> {
  const path = 'posts';
  try {
    const snap = await getDocs(
      query(collection(db, 'posts'), orderBy('createdAt', 'desc'), limit(100))
    );
    return snap.docs.map((d) => ({
      ...(d.data() as Omit<WallPost, 'id'>),
      id: d.id,
    }));
  } catch (err) {
    console.warn('Could not fetch posts:', err);
    return [];
  }
}

export async function createWallPost(post: Omit<WallPost, 'id' | 'createdAt'>): Promise<WallPost> {
  const id = makeSafeId('post');
  const path = `posts/${id}`;
  const createdAt = nowIso();
  try {
    const payload = {
      title: clampStr(post.title, 200),
      body: clampStr(post.body, 6000),
      type: clampStr(post.type, 60),
      authorName: clampStr(post.authorName, 120),
      authorUid: clampStr(post.authorUid, 128),
      image: clampStr(post.image, 200000),
      createdAt,
    };
    await setDoc(doc(db, 'posts', id), payload);
    return { ...payload, id };
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function deleteWallPost(postId: string): Promise<void> {
  const path = `posts/${postId}`;
  try {
    await deleteDoc(doc(db, 'posts', postId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

// ---- Currency Transactions (self-update allowed for character owner!) ----
export async function fetchTransactions(): Promise<CurrencyTransaction[]> {
  const path = 'transactions';
  try {
    const snap = await getDocs(
      query(collection(db, 'transactions'), orderBy('createdAt', 'desc'), limit(150))
    );
    return snap.docs.map((d) => ({
      ...(d.data() as Omit<CurrencyTransaction, 'id'>),
      id: d.id,
    }));
  } catch (err) {
    console.warn('Could not fetch transactions:', err);
    return [];
  }
}

export async function updateCharacterCurrency(params: {
  profile: CharacterProfile;
  txType: Exclude<TxType, 'mission_reward'>;
  amount: number;
  reason: string;
}): Promise<{ newBalance: number; tx: CurrencyTransaction }> {
  const user = auth.currentUser;
  if (!user) throw new Error('Vui lòng đăng nhập Google để cập nhật tiền tệ.');
  const { profile, txType, amount, reason } = params;
  const cleanAmount = Math.max(0, Number(amount) || 0);
  const currentBalance = Number(profile.balance || 0);

  let newBalance = currentBalance;
  let delta = 0;

  if (txType === 'add') {
    delta = cleanAmount;
    newBalance = currentBalance + cleanAmount;
  } else if (txType === 'subtract') {
    delta = -cleanAmount;
    newBalance = Math.max(0, currentBalance - cleanAmount);
  } else if (txType === 'set') {
    newBalance = cleanAmount;
    delta = newBalance - currentBalance;
  }

  newBalance = Math.round(newBalance * 100) / 100;
  delta = Math.round(delta * 100) / 100;

  const txId = makeSafeId('tx');
  const createdAt = nowIso();
  const txPayload: Omit<CurrencyTransaction, 'id'> = {
    profileId: profile.id,
    profileName: clampStr(profile.name, 120),
    ownerUid: profile.ownerUid,
    txType,
    delta,
    newBalance,
    reason: clampStr(reason.trim() || 'Tự cập nhật số dư NDT', 400),
    actorUid: user.uid,
    actorLabel: clampStr(user.displayName || 'Người chơi', 120),
    createdAt,
  };

  try {
    const batch = writeBatch(db);
    batch.update(doc(db, 'profiles', profile.id), {
      balance: newBalance,
      updatedAt: createdAt,
    });
    batch.set(doc(db, 'transactions', txId), txPayload);
    await batch.commit();
    return { newBalance, tx: { ...txPayload, id: txId } };
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `profiles/${profile.id}`);
  }
}

// ---- Missions & Leaderboard ----
export async function fetchMissions(): Promise<Mission[]> {
  const path = 'missions';
  try {
    const snap = await getDocs(query(collection(db, 'missions'), limit(120)));
    return snap.docs
      .map((d) => ({
        ...(d.data() as Omit<Mission, 'id'>),
        id: d.id,
      }))
      .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
  } catch (err) {
    console.warn('Could not fetch missions:', err);
    return [];
  }
}

export async function saveMission(
  mission: Omit<Mission, 'id' | 'createdAt' | 'updatedAt'> & { id?: string }
): Promise<Mission> {
  const id = mission.id || makeSafeId('msn');
  const path = `missions/${id}`;
  const now = nowIso();
  const payload = {
    title: clampStr(mission.title, 200),
    description: clampStr(mission.description, 2000),
    category: clampStr(mission.category || 'Học tập', 60),
    rewardNdt: clampNum(mission.rewardNdt, 0, 10000000, 0),
    rewardPoints: clampNum(mission.rewardPoints, 0, 100000, 0),
    deadline: clampStr(mission.deadline, 60),
    status: mission.status || 'Đang mở',
    repeatable: Boolean(mission.repeatable),
    createdBy: clampStr(mission.createdBy, 128),
    createdAt: now,
    updatedAt: now,
  };
  try {
    await setDoc(doc(db, 'missions', id), payload);
    return { ...payload, id };
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function deleteMission(missionId: string): Promise<void> {
  const path = `missions/${missionId}`;
  try {
    await deleteDoc(doc(db, 'missions', missionId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function fetchMissionSubmissions(): Promise<MissionSubmission[]> {
  const path = 'missionSubmissions';
  try {
    const snap = await getDocs(
      query(collection(db, 'missionSubmissions'), orderBy('createdAt', 'desc'), limit(200))
    );
    return snap.docs.map((d) => ({
      ...(d.data() as Omit<MissionSubmission, 'id'>),
      id: d.id,
    }));
  } catch (err) {
    console.warn('Could not fetch missionSubmissions:', err);
    return [];
  }
}

export async function completeMission(params: {
  mission: Mission;
  profile: CharacterProfile;
  note: string;
}): Promise<{ submission: MissionSubmission; newBalance: number; newPoints: number }> {
  const user = auth.currentUser;
  if (!user) throw new Error('Vui lòng đăng nhập Google để nhận thưởng nhiệm vụ.');
  const { mission, profile, note } = params;
  const subId = makeSafeId('sub');
  const txId = makeSafeId('tx');
  const now = nowIso();

  const newBalance = Math.round((Number(profile.balance || 0) + Number(mission.rewardNdt || 0)) * 100) / 100;
  const newPoints = Number(profile.points || 0) + Number(mission.rewardPoints || 0);
  const newMissionsCompleted = Number(profile.missionsCompleted || 0) + 1;

  const submissionPayload: Omit<MissionSubmission, 'id'> = {
    missionId: mission.id,
    missionTitle: clampStr(mission.title, 200),
    profileId: profile.id,
    profileName: clampStr(profile.name, 120),
    ownerUid: profile.ownerUid,
    note: clampStr(note, 1000),
    rewardNdt: Number(mission.rewardNdt || 0),
    rewardPoints: Number(mission.rewardPoints || 0),
    createdAt: now,
  };

  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'missionSubmissions', subId), submissionPayload);
    batch.update(doc(db, 'profiles', profile.id), {
      balance: newBalance,
      points: newPoints,
      missionsCompleted: newMissionsCompleted,
      updatedAt: now,
    });
    if (mission.rewardNdt > 0) {
      batch.set(doc(db, 'transactions', txId), {
        profileId: profile.id,
        profileName: clampStr(profile.name, 120),
        ownerUid: profile.ownerUid,
        txType: 'mission_reward',
        delta: Number(mission.rewardNdt),
        newBalance,
        reason: clampStr(`Hoàn thành nhiệm vụ: ${mission.title}`, 400),
        actorUid: user.uid,
        actorLabel: clampStr(user.displayName || 'Hệ thống nhiệm vụ', 120),
        createdAt: now,
      });
    }
    await batch.commit();
    return {
      submission: { ...submissionPayload, id: subId },
      newBalance,
      newPoints,
    };
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `missionSubmissions/${subId}`);
  }
}
