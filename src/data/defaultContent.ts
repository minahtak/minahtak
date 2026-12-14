import type {
  AccentPreset,
  CareerEntry,
  CultureItem,
  SiteProfile,
  TravelLog,
} from '../types';

export const BUILTIN_GALLERY_IMAGES = [
  {
    label: '예루살렘 아치 & 여행 노트',
    path: '/src/assets/images/hero_jerusalem_terrace_1797186981801.jpg',
  },
  {
    label: '이스라엘 사해 & 유대 광야',
    path: '/src/assets/images/travel_israel_desert_1797186979100.jpg',
  },
  {
    label: '리스본 아침 트램 & 골목',
    path: '/src/assets/images/travel_europe_morning_1797186979847.jpg',
  },
  {
    label: '교토 저녁 거리',
    path: '/src/assets/images/travel_kyoto_twilight_1797186980019.jpg',
  },
  {
    label: '책 · 영화 티켓 · 에스프레소',
    path: '/src/assets/images/culture_reading_desk_1797186980374.jpg',
  },
  {
    label: '노트북 & 카메라 책상',
    path: '/src/assets/images/creator_dev_workspace_1797186980116.jpg',
  },
] as const;

export const ACCENT_PRESETS: AccentPreset[] = [
  {
    id: 'violet',
    name: '일렉트릭 바이올렛',
    hex: '#6D28D9',
    hoverHex: '#5B21B6',
    description: 'mmm.page 스타일의 톡톡 튀는 보라색 포인트',
  },
  {
    id: 'mint',
    name: '프레시 민트',
    hex: '#059669',
    hoverHex: '#047857',
    description: '산뜻하고 귀여운 다이어리 느낌의 민트 그린',
  },
  {
    id: 'cobalt',
    name: '코발트 블루',
    hex: '#2563EB',
    hoverHex: '#1D4ED8',
    description: '깔끔하고 시원한 파란색 포인트',
  },
  {
    id: 'coral',
    name: '코랄 피치',
    hex: '#E11D48',
    hoverHex: '#BE123C',
    description: '러프한 형광펜 감성의 레드·코랄 포인트',
  },
  {
    id: 'amber',
    name: '버터 앰버',
    hex: '#D97706',
    hoverHex: '#B45309',
    description: '따뜻한 옐로우·오렌지 계열 포인트',
  },
];

export const DEFAULT_SITE_PROFILE: SiteProfile = {
  brandName: 'Minahtak.com',
  ownerName: '탁민아 · Minah Tak',
  headline: '미나의 다이어리',
  subheadline:
    '히브리대학교에서 경제학과 경영학을 전공하고 있습니다.\n여행 사진과 일기, 그동안 만든 프로젝트와 책·영화 감상을 기록합니다.',
  aboutBio:
    '예루살렘에서 학교 다니면서 틈만 나면 주변 나라랑 유럽 돌아다니고 있어요. 이스라엘 한인회랑 한인학생회 임원도 하고, Spring으로 첫 웹 프로젝트도 만들어보고, 유튜브 영상 하나로 200만 뷰도 찍어보고, 한국에서는 서브웨이랑 카페 알바도 열심히 했습니다.',
  university: '히브리대학교(HUJI) 경제·경영학과 1학년',
  location: 'Jerusalem, Israel · Seoul, South Korea',
  accentColor: '#6D28D9',
  youtubeUrl: 'https://www.youtube.com',
  blogUrl: 'https://minahtak.com',
  githubUrl: 'https://github.com',
  instagramUrl: 'https://instagram.com',
};

export const DEFAULT_TRAVEL_LOGS: TravelLog[] = [
  {
    id: 'travel-israel-deadsea',
    country: 'Israel',
    countryKo: '이스라엘',
    city: '예루살렘 & 사해',
    continent: 'Middle East',
    title: '수업 끝나고 바로 사해 갔던 날 (진짜 물에 둥둥 뜸)',
    excerpt:
      '마운트 스코푸스 캠퍼스 근처만 맴돌다가 금요일 아침에 버스 타고 사해 다녀온 기록.',
    content:
      '금요일 수업 일찍 끝난 기념으로 카메라랑 물 한 병만 챙겨서 사해 가는 버스를 탔다. 예루살렘에서 한 시간 정도만 내려가는데 풍경이 갑자기 싹 다 사막으로 바뀌는 게 볼 때마다 신기하다.\n\n사해 도착해서 물에 들어갔는데 진짜 구명조끼 없이도 몸이 둥둥 떠서 한참 웃었다. 다만 눈에 물 들어가면 바로 지옥 경험하니까 절대 얼굴 만지면 안 됨.\n\n돌아오는 길에 마하네 예후다 시장 들러서 갓 나온 할라 빵 하나 사 먹고 기숙사 복귀! 유학 생활 하면서 제일 잘 다녀온 당일치기였다.',
    visitedAt: '2026-10',
    moodTag: '당일치기 · 사해 수영',
    coverImage: '/src/assets/images/travel_israel_desert_1797186979100.jpg',
    galleryImages: [
      '/src/assets/images/travel_israel_desert_1797186979100.jpg',
      '/src/assets/images/hero_jerusalem_terrace_1797186981801.jpg',
    ],
    featured: true,
    published: true,
    authorUid: 'starter',
  },
  {
    id: 'travel-portugal-lisbon',
    country: 'Portugal',
    countryKo: '포르투갈',
    city: '리스본',
    continent: 'Europe',
    title: '리스본 28번 트램 타고 에그타르트 도장 깨기',
    excerpt:
      '언덕이 진짜 많아서 다리는 아팠지만 골목마다 색감이 너무 예뻤던 여름 리스본.',
    content:
      '리스본은 아침에 자갈길 위로 28번 트램 지나가는 소리가 진짜 좋다. 아침 일찍 알파마 골목 올라가는 길에 있는 작은 카페에 앉아서 에스프레소랑 나타(에그타르트) 두 개 시켜서 먹었는데, 한국 카페 알바할 때 생각도 나고 바리스타분이 엄청 친절해서 기분 좋게 하루를 시작했다.\n\n전망대가 동네마다 있어서 아무 골목으로 걸어가도 결국 강이 내려다보이는 뷰가 나온다. 저녁에는 벨렝 지구 강가에 앉아서 바람 쐬다가 숙소 들어와서 기절함.',
    visitedAt: '2026-07',
    moodTag: '유럽 여행 · 카페 투어',
    coverImage: '/src/assets/images/travel_europe_morning_1797186979847.jpg',
    galleryImages: [
      '/src/assets/images/travel_europe_morning_1797186979847.jpg',
    ],
    featured: true,
    published: true,
    authorUid: 'starter',
  },
  {
    id: 'travel-japan-kyoto',
    country: 'Japan',
    countryKo: '일본',
    city: '교토',
    continent: 'Asia',
    title: '비 온 뒤 교토 기온 거리, 말차 아이스크림 먹으면서 산책',
    excerpt:
      '소나기 한 번 지나가고 나서 바닥에 등불 비치는 게 너무 예뻐서 사진 엄청 찍었던 밤.',
    content:
      '낮에 갑자기 비가 와서 잠깐 당황했는데 비 그치고 해 질 녘 되니까 기온 거리 분위기가 완전 살아났다. 젖은 돌바닥에 나무 집 등불이 비치는데 색감이 너무 귀여움.\n\n관광지 큰 길보다 옆 골목에 있는 작은 서점이랑 말차 집 들어가서 구경하는 게 훨씬 재밌었다. 가모강 따라 쭉 걸으면서 편의점 간식 사 먹고 하루 마무리!',
    visitedAt: '2025-12',
    moodTag: '밤 산책 · 교토 골목',
    coverImage: '/src/assets/images/travel_kyoto_twilight_1797186980019.jpg',
    galleryImages: [
      '/src/assets/images/travel_kyoto_twilight_1797186980019.jpg',
    ],
    featured: true,
    published: true,
    authorUid: 'starter',
  },
];

export const DEFAULT_CULTURE_ITEMS: CultureItem[] = [
  {
    id: 'culture-book-sapiens',
    type: 'book',
    title: '사피엔스 (Sapiens)',
    creator: '유발 하라리',
    releaseYear: '2015',
    genre: '인문 · 역사',
    rating: 5,
    quote: '',
    review:
      '화폐, 국가, 기업 같은 개념들을 인류의 약속과 협력으로 풀어낸 관점이 인상 깊었던 책.',
    consumedAt: '2026-09',
    coverImage: '/src/assets/images/culture_reading_desk_1797186980374.jpg',
    featured: true,
    published: true,
    authorUid: 'starter',
  },
  {
    id: 'culture-movie-pastlives',
    type: 'movie',
    title: '패스트 라이브즈 (Past Lives)',
    creator: '셀린 송 감독',
    releaseYear: '2023',
    genre: '드라마 · 로맨스',
    rating: 4.8,
    quote: '지금 여기 있는 나도, 떠나온 곳의 나도 결국 이어져 있다.',
    review:
      '해외 나와서 살다 보니까 한국에 두고 온 것들이랑 지금 여기 생활이 자꾸 겹쳐 보여서 괜히 과몰입하면서 봤다. 엄청 큰 사건이 터지는 영화는 아닌데 영상미랑 대사가 담백해서 보고 나면 꽤 오래 생각나는 영화.',
    consumedAt: '2026-08',
    coverImage: '',
    featured: true,
    published: true,
    authorUid: 'starter',
  },
];

export const DEFAULT_CAREER_ENTRIES: CareerEntry[] = [
  {
    id: 'career-huji-econ',
    category: 'education',
    title: '히브리대학교 경제·경영학과 1학년',
    organization: 'The Hebrew University of Jerusalem',
    role: 'Economics & Business Administration',
    period: '2026 — 현재',
    metric: '1학년 재학',
    summary:
      '이스라엘 예루살렘 히브리대학교에서 경제학과 경영학을 공부하고 있는 1학년입니다.',
    details:
      '영어로 거시/미시 경제랑 경영 기초 수업을 들으면서 다양한 나라 친구들과 팀 프로젝트를 진행하고 있습니다. 타지 생활 적응력 하나는 확실히 늘었습니다.',
    linkUrl: '',
    coverImage: '/src/assets/images/hero_jerusalem_terrace_1797186981801.jpg',
    sortOrder: 1,
    published: true,
    authorUid: 'starter',
  },
  {
    id: 'career-korean-community',
    category: 'leadership',
    title: '이스라엘 한인회 & 한인학생회 임원',
    organization: '이스라엘 한인회 · 한인학생회',
    role: '학생회 임원 · 교민 행사 지원',
    period: '2025 — 현재',
    metric: '학생회 임원',
    summary:
      '이스라엘 한인회와 한인학생회 임원으로 활동하면서 유학생 행사랑 교민 커뮤니티 소통을 도왔습니다.',
    details:
      '신입생 정착 안내, 한인회 공지 및 행사 진행 스태프, 유학생 네트워킹 모임 기획 등을 맡았습니다. 여러 사람 일정 맞추고 조율하는 실무 감각을 많이 배웠습니다.',
    linkUrl: '',
    coverImage: '',
    sortOrder: 2,
    published: true,
    authorUid: 'starter',
  },
  {
    id: 'career-youtube-2m',
    category: 'youtube',
    title: '유튜브 채널 운영 & 단일 영상 200만 뷰 달성',
    organization: 'YouTube',
    role: '기획 · 촬영 · 편집',
    period: '2024 — 현재',
    metric: '200만+ 조회수',
    summary:
      '직접 기획하고 편집한 유튜브 영상이 단일 영상 기준 200만 뷰를 넘겼습니다.',
    details:
      '사람들이 초반 3초에 딱 멈춰서 보게 만드는 편집 템포, 썸네일/제목 테스트, 조회수 터질 때 알고리즘 반응 보는 재미가 쏠쏠했습니다. 데이터 보면서 콘텐츠 만드는 법을 몸으로 익힌 경험.',
    linkUrl: 'https://www.youtube.com',
    coverImage: '/src/assets/images/creator_dev_workspace_1797186980116.jpg',
    sortOrder: 3,
    published: true,
    authorUid: 'starter',
  },
  {
    id: 'career-minahtak-web',
    category: 'project',
    title: 'Minahtak.com 개인 홈페이지 & 여행 블로그',
    organization: 'Personal Web · Minahtak.com',
    role: '기획 · 디자인 · 풀스택 개발',
    period: '2026 — 현재',
    metric: 'minahtak.com',
    summary:
      '다녀온 나라들을 세계 지도 핀으로 모아보고, 여행 일기·이력·책/영화 기록을 직접 관리할 수 있는 개인 웹사이트입니다.',
    details:
      '직접 도메인(Minahtak.com)을 연결해 운영하는 개인 공간입니다. d3-geo 기반 세계 지도 핀 탐색, 페이지 내 인라인 편집, Firebase 기반 인증 및 데이터 관리를 직접 구성했습니다.',
    linkUrl: 'https://minahtak.com',
    coverImage: '/src/assets/images/hero_jerusalem_terrace_1797186981801.jpg',
    sortOrder: 4,
    published: true,
    authorUid: 'starter',
  },
  {
    id: 'career-ska-israel',
    category: 'project',
    title: '이스라엘 한인학생회 웹사이트 (skaisrael.com)',
    organization: 'SKA Israel',
    role: '웹사이트 기획 · 개발',
    period: '2025 — 현재',
    metric: 'skaisrael.com',
    summary:
      '이스라엘 한인 유학생들을 위한 공지, 학교 안내 및 유학 생활 정보 웹사이트입니다.',
    details:
      '유학생 커뮤니티 소통과 신입생 정착 정보 공유를 위해 직접 기획하고 제작한 웹사이트입니다.',
    linkUrl: 'https://skaisrael.com',
    coverImage: '/src/assets/images/hero_jerusalem_terrace_1797186981801.jpg',
    sortOrder: 5,
    published: true,
    authorUid: 'starter',
  },
  {
    id: 'career-israel-hanin',
    category: 'project',
    title: '이스라엘 한인회 웹사이트 (israelhanin.net)',
    organization: '이스라엘 한인회',
    role: '웹사이트 기획 · 개발',
    period: '2025 — 현재',
    metric: 'israelhanin.net',
    summary:
      '이스라엘 교민과 유학생들을 위한 한인회 공식 안내 및 커뮤니티 웹사이트입니다.',
    details:
      '이스라엘 한인회 소식, 행사 안내, 교민 커뮤니티 정보 제공을 위해 제작한 웹사이트입니다.',
    linkUrl: 'http://israelhanin.net/',
    coverImage: '/src/assets/images/travel_israel_desert_1797186979100.jpg',
    sortOrder: 6,
    published: true,
    authorUid: 'starter',
  },
  {
    id: 'career-spring-project',
    category: 'project',
    title: '첫 Spring Boot 웹 애플리케이션 프로젝트',
    organization: 'Backend Study Project',
    role: '백엔드 · 웹 개발',
    period: '2025',
    metric: 'Java · Spring Boot',
    summary:
      'Java와 Spring Boot로 처음부터 설계하고 데이터베이스까지 연동해 완주한 첫 웹 백엔드 프로젝트입니다.',
    details:
      'Spring MVC 패턴, REST API 설계, JPA/DB 연동을 직접 구현하며 웹 서비스의 요청-응답 흐름과 백엔드 아키텍처의 기초를 탄탄하게 익혔습니다.',
    linkUrl: 'https://github.com',
    coverImage: '/src/assets/images/creator_dev_workspace_1797186980116.jpg',
    sortOrder: 7,
    published: true,
    authorUid: 'starter',
  },
  {
    id: 'career-parttime-work',
    category: 'work',
    title: '서브웨이(Subway) & 카페 아르바이트',
    organization: '서브웨이 · 개인 카페',
    role: '스태프 · 바리스타',
    period: '2023 — 2025',
    metric: '현장 알바 경력',
    summary:
      '피크타임 주문 폭주 속에서도 손발 빠르게 맞추는 서브웨이랑, 커피 내리고 손님 응대하던 카페 알바 경험.',
    details:
      '서브웨이에서는 점심시간 줄 길 때 빠르게 샌드위치 싸고 야채·빵 재고 맞추는 멀티태스킹을 익혔고, 카페에서는 에스프레소 추출, 음료 제조, 마감 정산까지 책임감 있게 일했습니다.',
    linkUrl: '',
    coverImage: '',
    sortOrder: 8,
    published: true,
    authorUid: 'starter',
  },
];

export function getStarterSeedData() {
  return {
    profile: DEFAULT_SITE_PROFILE,
    travelLogs: DEFAULT_TRAVEL_LOGS.slice(0, 3),
    cultureItems: DEFAULT_CULTURE_ITEMS.slice(0, 2),
    careerEntries: DEFAULT_CAREER_ENTRIES,
  };
}
