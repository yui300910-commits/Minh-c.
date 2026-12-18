import type { PageId, SchoolClass, SchoolSettings } from './types';

export const ADMIN_EMAIL = 'yui300910@gmail.com';
export const MAX_CLASS_CAPACITY = 20;

export const DEFAULT_AVATAR =
  'data:image/svg+xml;charset=UTF-8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160"><rect width="160" height="160" rx="80" fill="#e8ede7"/><circle cx="80" cy="57" r="28" fill="#9bad9e"/><path d="M28 145c4-31 25-48 52-48s48 17 52 48" fill="#9bad9e"/></svg>`
  );

export const DEFAULT_COVER =
  'https://oss.gooood.cn/uploads/2024/08/001-East-Shanghai-High-School-Senior-Division-by-c-d-Design-Center-tcc.jpg';

export const DEFAULT_SHOWCASE =
  'https://oss.gooood.cn/uploads/2024/08/011-East-Shanghai-High-School-Senior-Division-by-c-d-Design-Center-tcc.jpg';

export const PAGE_LABELS: Record<PageId, string> = {
  home: 'Tổng quan',
  archives: 'Lưu trữ hồ sơ',
  students: 'Học sinh & hồ sơ',
  classes: 'Lớp học & sĩ số',
  staff: 'Giáo viên & nhân sự',
  wall: 'Tường trường',
  campus: 'Khuôn viên',
  history: 'Lịch sử trường',
  rules: 'Nội quy & quy cách role',
  economy: 'NDT & tỷ giá',
  missions: 'Nhiệm vụ trường',
  leaderboard: 'Bảng xếp hạng',
  settings: 'Quản trị website',
};

export const BASE_CLASSES: SchoolClass[] = (() => {
  const result: SchoolClass[] = [];
  const grades: Array<{ grade: '高一' | '高二' | '高三'; prefix: string; roomPrefix: string; level: string }> = [
    { grade: '高一', prefix: 'g1', roomPrefix: 'A', level: 'Khối 10' },
    { grade: '高二', prefix: 'g2', roomPrefix: 'B', level: 'Khối 11' },
    { grade: '高三', prefix: 'g3', roomPrefix: 'C', level: 'Khối 12' },
  ];
  for (const g of grades) {
    for (let i = 1; i <= 6; i++) {
      result.push({
        id: `${g.prefix}-${i}`,
        name: `${g.grade}(${i})班`,
        grade: g.grade,
        section: i,
        level: g.level,
        room: `${g.roomPrefix}${100 + i}`,
        capacity: MAX_CLASS_CAPACITY,
        teacherId: '',
        note: '',
      });
    }
  }
  return result;
})();

export const DEFAULT_SETTINGS: SchoolSettings = {
  name: 'Minh Đức tư lập',
  chinese: '明德私立中学',
  location: 'Quận Mẫn Hàng, Thượng Hải, Trung Quốc',
  founded: '2012',
  kicker: 'SHANGHAI · EST. 2012 · SCHOOL PROFILE',
  heroTitle: 'Một khởi đầu mới,\nmột ngôi trường chưa có tên người.',
  description:
    'Minh Đức là trường trung học phổ thông tư thục hư cấu tại Thượng Hải. Cổng trường đã mở, danh sách học sinh và giáo viên sẵn sàng đón nhận hồ sơ đầu tiên — mỗi lớp tối đa 20 chỗ ngồi có sơ đồ rõ ràng.',
  cover: DEFAULT_COVER,
  showcaseImage: DEFAULT_SHOWCASE,
  showcaseTitle: 'Không gian học đường hiện đại',
  showcaseDesc: 'Lấy cảm hứng từ kiến trúc trường học đương đại tại Trung Quốc.',
  campusBanner: DEFAULT_SHOWCASE,
  campusAddress: 'Đường Tử Đằng, quận Mẫn Hàng, Thượng Hải · Địa chỉ giả tưởng',
  campusArea: 'KHUÔN VIÊN 46 HECTARE',
  campusItems: [
    {
      id: 'library',
      name: 'Thư viện Minh Tâm',
      description: 'Thư viện sáu tầng, khu tự học, phòng tư liệu và không gian đọc mở.',
      image: 'https://images.unsplash.com/photo-1498243691581-b145c3f54a5a?auto=format&fit=crop&w=700&q=80',
    },
    {
      id: 'hall-a',
      name: 'Khu giảng đường A',
      description: 'Phòng học chính, phòng thí nghiệm khoa học và phòng ngoại ngữ.',
      image: 'https://edu.eastday.com/images/thumbnailimg/month_2210/202210170420281922.jpg',
    },
    {
      id: 'gym',
      name: 'Nhà thể chất',
      description: 'Sân bóng rổ, phòng thể lực, sân vận động và khu tập luyện ngoài trời.',
      image:
        'https://i.mooool.com/img/2025/03/08-%E9%B8%9F%E7%9E%B0%E4%BB%A5%E8%BF%90%E5%8A%A8%E4%B8%8E%E8%87%AA%E7%84%B6%E6%8E%A2%E7%B4%A2%E4%B8%BA%E4%B8%BB%E9%A2%98%E7%9A%84%E5%B2%9B%E4%B8%8E%E5%BE%84-%C2%A9%E6%A2%81%E5%B1%B1.jpg?x-oss-process=style%2F2048x2048_',
    },
    {
      id: 'canteen',
      name: 'Nhà ăn Tứ Quý',
      description: 'Ba tầng phục vụ các món ăn, đồ uống và khu vực nghỉ trưa.',
      image: 'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=700&q=80',
    },
    {
      id: 'square',
      name: 'Quảng trường Đông',
      description: 'Không gian tổ chức hội chợ, lễ khai giảng và hoạt động câu lạc bộ.',
      image:
        'https://oss.gooood.cn/uploads/2024/08/007-East-Shanghai-High-School-Senior-Division-by-c-d-Design-Center-hca-960x1102.jpg',
    },
    {
      id: 'medical',
      name: 'Phòng y tế & tư vấn',
      description: 'Khu tiếp nhận sơ cứu và tư vấn học đường, cạnh ký túc xá phía Tây.',
      image: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=700&q=80',
    },
  ],
  historyIntro:
    'Minh Đức tư lập được thành lập năm 2012 bởi Quỹ Giáo dục Minh Đức, với định hướng xây dựng một trường trung học phổ thông chú trọng thành tích học thuật, năng lực cá nhân và hoạt động ngoại khóa. Khuôn viên được đặt tại quận Mẫn Hàng, Thượng Hải, gần các tuyến giao thông đô thị và khu dân cư mới.',
  historyIntro2:
    'Sau đợt tái cấu trúc năm 2024, trường được quy hoạch thành ba khối 高一, 高二, 高三 với mười tám lớp (mỗi lớp tối đa 20 học sinh theo mô hình tinh gọn kèm sơ đồ chỗ ngồi riêng). Niên khóa 2026—2027 mở ra một giai đoạn khởi tạo mới: hồ sơ hiệu trưởng, hiệu phó, thư ký, giáo viên, học sinh và mọi hoạt động đều được lưu trữ công khai tại mục Lưu trữ hồ sơ.',
  historyNote: 'Mọi mốc thời gian, tổ chức, chức danh và địa danh chi tiết trong lịch sử trường là thiết lập hư cấu.',
  historyTimeline: [
    { id: 't1', year: '2012', title: 'Thành lập Minh Đức', description: 'Quỹ Giáo dục Minh Đức thành lập trường tư thục tại Thượng Hải.' },
    { id: 't2', year: '2015', title: 'Hoàn thành khu học xá Đông', description: 'Đưa vào sử dụng thư viện, giảng đường và nhà thể chất.' },
    { id: 't3', year: '2018', title: 'Mở rộng chương trình học', description: 'Bổ sung chương trình ngoại ngữ, khoa học và nghệ thuật.' },
    { id: 't4', year: '2021', title: 'Thành lập ký túc xá nội trú', description: 'Hoàn thiện khu lưu trú và dịch vụ hỗ trợ học sinh.' },
    { id: 't5', year: '2024', title: 'Tái cấu trúc toàn diện', description: 'Quy hoạch trường thành ba khối trung học phổ thông, mười tám lớp.' },
    { id: 't6', year: '2026', title: 'Khởi tạo niên khóa mới', description: 'Mở cổng lưu trữ hồ sơ đa nhân vật, sơ đồ 20 chỗ ngồi mỗi lớp, tiền tệ NDT và bảng xếp hạng.' },
  ],
  rulesNotice:
    'Bắt nạt, cô lập, đe dọa, đánh nhau, trả thù, đấu đá, cạnh tranh và các tình tiết đen tối giữa OC đều có thể xuất hiện trong cốt truyện. Website không tự động khóa nội dung hư cấu chỉ vì có xung đột. Người chơi cần phân biệt IC/OOC và không tự ý điều khiển nhân vật của người khác.',
  rulesRoles: [
    {
      id: 'r1',
      label: '01 · Quản trị viên',
      title: 'Chủ sở hữu website',
      description: 'Chỉ duy nhất tài khoản Google yui300910@gmail.com mới có quyền truy cập mục Quản trị website để chỉnh sửa hình ảnh, nội quy, thông tin trường, lớp học, nhiệm vụ và duyệt dữ liệu.',
    },
    {
      id: 'r2',
      label: '02 · Ban giám hiệu & Giáo viên',
      title: 'Nhân sự trong thế giới role',
      description: 'Hiệu trưởng, hiệu phó, thư ký, trưởng bộ môn, giáo viên và nhân viên có hồ sơ lưu trữ chi tiết tại mục Lưu trữ hồ sơ & danh bạ nhân sự.',
    },
    {
      id: 'r3',
      label: '03 · Học sinh',
      title: 'Hồ sơ OC (không giới hạn số nhân vật)',
      description: 'Một tài khoản Gmail có thể tạo 10–20 nhân vật hoặc không giới hạn. Mỗi học sinh phải xác định lớp và chọn một chỗ ngồi trống (1–20) trong sơ đồ lớp.',
    },
    {
      id: 'r4',
      label: '04 · Tường trường & Nhiệm vụ',
      title: 'Không gian diễn biến & xếp hạng',
      description: 'Bài đăng, sự kiện, nhiệm vụ thưởng NDT và Điểm năng nổ được ghi nhận liên tục để tôn vinh những nhân vật tích cực nhất.',
    },
  ],
  rulesGuidelines: [
    {
      id: 'g1',
      label: '01 · Tự do xây dựng xung đột',
      title: 'Tình tiết không bị cấm mặc định',
      description: 'Có thể khai thác bắt nạt, đánh nhau, cô lập, đe dọa, trả thù, tranh chấp, áp lực học tập và các quan hệ phức tạp.',
    },
    {
      id: 'g2',
      label: '02 · Không godmodding',
      title: 'Tôn trọng quyền điều khiển OC',
      description: 'Không quyết định thay lời thoại, suy nghĩ hoặc kết quả hành động của nhân vật thuộc người viết khác.',
    },
    {
      id: 'g3',
      label: '03 · IC và OOC',
      title: 'Phân biệt nhân vật và người chơi',
      description: 'Mâu thuẫn giữa nhân vật không đồng nghĩa với xung đột giữa người chơi ngoài đời.',
    },
    {
      id: 'g4',
      label: '04 · Tính liên tục',
      title: 'Ghi nhận diễn biến & tiền tệ NDT',
      description: 'Những sự kiện quan trọng, nhiệm vụ và giao dịch NDT cần được ghi rõ lý do để giữ nhất quán giữa các chương.',
    },
  ],
};

export const LEADERSHIP_ROLES = [
  'Hiệu trưởng',
  'Phó hiệu trưởng',
  'Thư ký hiệu trưởng',
  'Thư ký văn phòng',
  'Trưởng ban giám thị',
  'Trưởng bộ môn',
  'Cố vấn cấp cao',
];

export const STAFF_ROLES = [
  'Giáo viên chủ nhiệm',
  'Giáo viên bộ môn',
  'Cố vấn học đường',
  'Nhân viên hành chính',
  'Nhân viên y tế',
  'Thủ thư',
  'Bảo vệ / Quản sinh',
  'Huấn luyện viên CLB',
  'Nhân sự khác',
];

export const DEPARTMENTS = [
  'Ban giám hiệu',
  'Văn phòng & Thư ký',
  'Ngữ văn',
  'Toán học',
  'Tiếng Anh',
  'Tiếng Trung',
  'Vật lý',
  'Hóa học',
  'Sinh học',
  'Lịch sử',
  'Địa lý',
  'Chính trị',
  'Thể dục',
  'Âm nhạc',
  'Mỹ thuật',
  'Tâm lý học đường',
  'Hành chính',
  'Y tế học đường',
  'Thư viện',
  'Ký túc xá',
  'Khác',
];

export const STUDENT_STATUSES = [
  'Đang theo học',
  'Bảo lưu',
  'Đình chỉ',
  'Đã chuyển trường',
  'Đã tốt nghiệp',
];

export const STAFF_STATUSES = [
  'Đang công tác',
  'Tạm nghỉ phép',
  'Kiêm nhiệm',
  'Đã thôi việc',
];

export const POST_TYPES = [
  'Thông báo',
  'Sự kiện',
  'Confession',
  'Role / Tình tiết',
  'Nhật ký trường',
];

export const MISSION_CATEGORIES = [
  'Hàng ngày',
  'Hàng tuần',
  'Học tập',
  'Nhập vai / Roleplay',
  'Sự kiện trường',
  'Câu lạc bộ',
  'Nhiệm vụ đặc biệt',
];
