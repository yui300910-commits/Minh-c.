export type PageId =
  | 'home'
  | 'archives'
  | 'students'
  | 'classes'
  | 'staff'
  | 'wall'
  | 'campus'
  | 'history'
  | 'rules'
  | 'economy'
  | 'missions'
  | 'leaderboard'
  | 'settings';

export type ProfileCategory = 'student' | 'staff' | 'leadership';

export interface CampusItem {
  id: string;
  name: string;
  description: string;
  image: string;
}

export interface TimelineItem {
  id: string;
  year: string;
  title: string;
  description: string;
}

export interface RuleEntry {
  id: string;
  label: string;
  title: string;
  description: string;
}

export interface SchoolSettings {
  name: string;
  chinese: string;
  location: string;
  founded: string;
  kicker: string;
  heroTitle: string;
  description: string;
  cover: string;
  showcaseImage: string;
  showcaseTitle: string;
  showcaseDesc: string;
  campusBanner: string;
  campusAddress: string;
  campusArea: string;
  campusItems: CampusItem[];
  historyIntro: string;
  historyIntro2: string;
  historyNote: string;
  historyTimeline: TimelineItem[];
  rulesNotice: string;
  rulesRoles: RuleEntry[];
  rulesGuidelines: RuleEntry[];
  updatedAt?: string;
}

export interface SchoolClass {
  id: string;
  name: string;
  grade: '高一' | '高二' | '高三';
  section: number;
  level: string;
  room: string;
  capacity: number; // strictly max 20
  teacherId: string;
  note?: string;
  updatedAt?: string;
}

export interface ClassSeat {
  id: string; // seat-1 .. seat-20
  classId: string;
  seatNumber: number; // 1 .. 20
  profileId: string;
  ownerUid: string;
  occupantName: string;
  occupantChinese?: string;
  occupantCode?: string;
  occupantAvatar?: string;
  updatedAt?: string;
}

export type ApprovalStatus =
  | 'Đã lưu trữ'
  | 'Chờ duyệt'
  | 'Đang hoạt động'
  | 'Lưu trữ nội bộ';

export interface CharacterProfile {
  id: string;
  ownerUid: string;
  ownerLabel: string;
  category: ProfileCategory;
  roleTitle: string;
  name: string;
  chinese: string;
  nickname: string;
  code: string;
  gender: string;
  age: number;
  birthday: string;
  height: string;
  weight: string;
  bloodType: string;
  zodiac: string;
  origin: string;
  family: string;
  appearance: string;
  personality: string;
  hobbies: string;
  weakness: string;
  academic: string;
  department: string;
  office: string;
  club: string;
  status: string;
  approvalStatus: ApprovalStatus;
  classId: string;
  homeroomClassId: string;
  seatNumber: number; // 0 = unassigned, 1..20 = seated
  balance: number; // NDT
  points: number; // Active points
  missionsCompleted: number;
  bio: string;
  relations: string;
  goal: string;
  quote: string;
  tags: string;
  avatar: string;
  cover: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface WallPost {
  id: string;
  title: string;
  body: string;
  type: string;
  authorName: string;
  authorUid: string;
  image?: string;
  createdAt: string;
}

export type TxType = 'add' | 'subtract' | 'set' | 'mission_reward';

export interface CurrencyTransaction {
  id: string;
  profileId: string;
  profileName: string;
  ownerUid: string;
  txType: TxType;
  delta: number;
  newBalance: number;
  reason: string;
  actorUid: string;
  actorLabel: string;
  createdAt: string;
}

export interface Mission {
  id: string;
  title: string;
  description: string;
  category: string;
  rewardNdt: number;
  rewardPoints: number;
  deadline: string;
  status: 'Đang mở' | 'Đã đóng';
  repeatable: boolean;
  createdBy: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface MissionSubmission {
  id: string;
  missionId: string;
  missionTitle: string;
  profileId: string;
  profileName: string;
  ownerUid: string;
  note: string;
  rewardNdt: number;
  rewardPoints: number;
  createdAt: string;
}

export interface AuthUserState {
  uid: string;
  email: string;
  displayName: string;
  photoURL: string;
  emailVerified: boolean;
  isAdmin: boolean;
}
