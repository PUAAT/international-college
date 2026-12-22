/**
 * i18n.js — 靜宜國際學院島 多語系翻譯模組
 * 支援：繁體中文 (zh)、English (en)、日本語 (ja)、한국어 (ko)、Tiếng Việt (vi)、Bahasa Indonesia (id)
 */

export const SUPPORTED_LANGS = [
  { code: 'zh', label: '繁中' },
  { code: 'en', label: 'EN' },
  { code: 'ja', label: '日本語' },
  { code: 'ko', label: '한국어' },
  { code: 'vi', label: 'Tiếng Việt' },
  { code: 'id', label: 'Indonesia' }
];

export const UI_DICT = {
  zh: {
    siteTitle: '靜宜國際學院島',
    siteTagline: '臺中沙鹿・方濟樓・三學士二碩士與國際移動',
    themeAuto: '自動', themeDawn: '晨光', themeMist: '海霧', themeNight: '夜海',
    clockDay: '白天', clockDusk: '黃昏', clockNight: '夜晚',
    musicOff: '音樂', musicOn: '播放中', qaBtn: '導覽問答',
    camOverview: '全島', camFrancis: '方濟廣場', camMasters: '雙碩士峰', camBachelors: '三學士灣', camHarbor: '燈塔港',
    tourBtn: '導覽', videosBtn: '影音', hubBtn: '師資公告', hsBtn: '高中專區', passportBtn: '護照', menuBtn: '選單',
    driftBtn: '漂流信',
    navHint: '拖曳旋轉視角 · 滾輪縮放 · 點擊島嶼、人物或海面漂流瓶互動',
    mSecExplore: '探索工具', mList: '群島地點清單', mSearch: '全文搜尋', mWalk: '第一人稱漫遊', mRewards: '集章獎勵兌換室', mReset: '回到群島全景',
    mSecVisual: '視覺與氛圍', mStyle: '畫風切換', mPalette: '24 組配色主題', mWish: '夜晚流星雨', mReplay: '重播開場運鏡',
    mSecAudio: '聲音與效能', mMusic: '環境音樂', mMotion: '減少動態', mQuality: '低畫質模式', mSources: '資料來源與說明',
    on: '開', off: '關',
    secPoints: '學習重點', secTracks: '課程模組與學分學程', secUnits: '學院旗下單位', secPartners: '國際交流與合作方向',
    secGrad: '畢業門檻與規定', secCareers: '職涯發展方向', secHsFaq: '高中生最常問（ColleGo! 018073 參考）', secRelated: '相關主題子島',
    btnTalkNpc: '對話', btnWatchVid: '觀看學程官方宣傳影片', btnQuiz: '接受主題小測驗', btnCenterQuiz: '綜合測驗', btnOfficialSite: '前往官方網站', btnCollegeSite: '靜宜國際學院總覽',
    welcomeTitle: '歡迎探索靜宜國際學院島', welcomeDesc: '輸入代號即可記錄探索進度與島章，也可以先自由瀏覽 3D 地圖。',
    avatarExplorer: '探險家', avatarScholar: '學者', avatarCreator: '創作者', btnBrowse: '先自由逛逛', btnStartRpg: '開始探索',
    videoModalTitle: '系所官方宣傳影片看板', videoModalDesc: '收錄靜宜國際學院、寰宇管理、寰宇外語教育與 ColleGo! 官方公開 YouTube 影片。', videoOpenYt: '在 YouTube 開啟',
    passportTitle: '探索護照', rewardsTitle: '集章獎勵兌換室', listTitle: '群島地點總覽', searchTitle: '搜尋島嶼與課程內容', weatherTitle: '臺灣 22 縣市即時氣象', sourcesTitle: '資料來源與網站聲明',
    islands: {
      'center': '靜宜國際學院島', 'island-01': '寰宇管理學島', 'island-02': '寰宇外語教育島',
      'island-03': '智慧媒體科技島', 'island-04': '寰宇管理碩士島', 'island-05': '教育科技碩士島',
      'island-06': '國際交流島', 'island-07': '社會服務島', 'island-08': '專業訓練島',
      'island-09': '科技支持島', 'island-10': '高中生解惑島', 'weather': '氣象礁'
    }
  },
  en: {
    siteTitle: 'PU International College Isle',
    siteTagline: 'St. Francis Hall · 3 BA, 2 MA & Global Mobility',
    themeAuto: 'Auto', themeDawn: 'Day', themeMist: 'Dusk', themeNight: 'Night',
    clockDay: 'Day', clockDusk: 'Dusk', clockNight: 'Night',
    musicOff: 'Music', musicOn: 'Playing', qaBtn: 'Guide QA',
    camOverview: 'Overview', camFrancis: 'Francis Hall', camMasters: 'Grad Peaks', camBachelors: 'BA Bay', camHarbor: 'Harbor',
    tourBtn: 'Tour', videosBtn: 'Videos', hubBtn: 'Faculty & News', hsBtn: 'High School', passportBtn: 'Passport', menuBtn: 'Menu',
    driftBtn: 'Drift Mail',
    navHint: 'Drag to orbit · Scroll to zoom · Click islands, NPCs, or drift bottles',
    mSecExplore: 'Explore', mList: 'Island Directory', mSearch: 'Search', mWalk: 'Walk Mode', mRewards: 'Stamp Rewards', mReset: 'Reset View',
    mSecVisual: 'Visuals', mStyle: 'Art Style', mPalette: '24 Palettes', mWish: 'Meteor Shower', mReplay: 'Replay Intro',
    mSecAudio: 'Audio & Perf', mMusic: 'Piano BGM', mMotion: 'Reduced Motion', mQuality: 'Low Quality', mSources: 'Data Sources',
    on: 'On', off: 'Off',
    secPoints: 'Key Highlights', secTracks: 'Curriculum & Tracks', secUnits: 'College Units', secPartners: 'Global Mobility & Partners',
    secGrad: 'Graduation Requirements', secCareers: 'Career Paths', secHsFaq: 'High School Admissions FAQ', secRelated: 'Related Islands',
    btnTalkNpc: 'Talk to', btnWatchVid: 'Watch Official Video', btnQuiz: 'Take Island Quiz', btnCenterQuiz: 'Final Quiz', btnOfficialSite: 'Official Website', btnCollegeSite: 'College Overview',
    welcomeTitle: 'Welcome to PU International College Isle', welcomeDesc: 'Pick a nickname to track your stamps, or explore freely right away.',
    avatarExplorer: 'Explorer', avatarScholar: 'Scholar', avatarCreator: 'Creator', btnBrowse: 'Browse Freely', btnStartRpg: 'Start Exploring',
    videoModalTitle: 'Official Department Videos', videoModalDesc: '33 verified YouTube videos from Providence University International College & ColleGo!.', videoOpenYt: 'Open on YouTube',
    passportTitle: 'Exploration Passport', rewardsTitle: 'Stamp Rewards', listTitle: 'Archipelago Directory', searchTitle: 'Search Programs & Topics', weatherTitle: 'Taiwan Live Weather', sourcesTitle: 'Data Sources & Notice',
    islands: {
      'center': 'International College', 'island-01': 'Global Management', 'island-02': 'Foreign Lang. Ed.',
      'island-03': 'Smart Media (IMITA)', 'island-04': 'GMBA Master’s', 'island-05': 'GMET EdTech MA',
      'island-06': '411 Study Abroad', 'island-07': 'Service Learning', 'island-08': 'Language Training',
      'island-09': 'EdTech & VR Lab', 'island-10': 'High School FAQ', 'weather': 'Weather Reef'
    }
  },
  ja: {
    siteTitle: '静宜大学 国際学院アイランド',
    siteTagline: '方済楼・3学士2修士課程＆海外留学ナビ',
    themeAuto: '自動', themeDawn: '昼', themeMist: '夕方', themeNight: '夜',
    clockDay: '昼', clockDusk: '夕方', clockNight: '夜',
    musicOff: '音楽', musicOn: '再生中', qaBtn: '案内Q&A',
    camOverview: '全景', camFrancis: '方済広場', camMasters: '修士峰', camBachelors: '学士湾', camHarbor: '灯台港',
    tourBtn: 'ツアー', videosBtn: '動画', hubBtn: '教員・お知らせ', hsBtn: '高校生向け', passportBtn: 'パスポート', menuBtn: 'メニュー',
    driftBtn: 'ボトルメール',
    navHint: 'ドラッグで回転 · スクロールで拡大縮小 · 島やNPC、漂流瓶をクリック',
    mSecExplore: '探索ツール', mList: '島一覧', mSearch: '検索', mWalk: '地上散策', mRewards: 'スタンプ特典', mReset: '全景に戻る',
    mSecVisual: '表示設定', mStyle: '画風切替', mPalette: '24配色テーマ', mWish: '夜の流星群', mReplay: 'イントロ再生',
    mSecAudio: '音声・性能', mMusic: 'ピアノBGM', mMotion: '動きを減らす', mQuality: '軽量モード', mSources: '出典とご案内',
    on: 'オン', off: 'オフ',
    secPoints: '学びのポイント', secTracks: 'カリキュラム構成', secUnits: '所属プログラム', secPartners: '国際交流・ダブルディグリー',
    secGrad: '卒業要件', secCareers: '進路・キャリア', secHsFaq: '高校生によくある質問', secRelated: '関連アイランド',
    btnTalkNpc: '話す：', btnWatchVid: '公式紹介動画を見る', btnQuiz: 'クイズに挑戦', btnCenterQuiz: '総合クイズ', btnOfficialSite: '公式サイトへ', btnCollegeSite: '国際学院トップ',
    welcomeTitle: '静宜国際学院アイランドへようこそ', welcomeDesc: 'ニックネームでスタンプを記録、またはそのまま自由に探索できます。',
    avatarExplorer: '探検家', avatarScholar: '学者', avatarCreator: 'クリエイター', btnBrowse: '自由に散策', btnStartRpg: '探索を始める',
    videoModalTitle: '公式プロモーション動画', videoModalDesc: '静宜大学国際学院・各学科および ColleGo! の公式 YouTube 動画33本を収録。', videoOpenYt: 'YouTubeで開く',
    passportTitle: '探索パスポート', rewardsTitle: 'スタンプ特典', listTitle: '全島ディレクトリ', searchTitle: '学科・キーワード検索', weatherTitle: '台湾リアルタイム天気', sourcesTitle: '情報出典・免責事項',
    islands: {
      'center': '静宜国際学院島', 'island-01': 'グローバル経営 (IBAP)', 'island-02': '外国語教育 (GFLEP)',
      'island-03': 'スマートメディア (IMITA)', 'island-04': 'GMBA 修士課程', 'island-05': 'GMET 教育工学修士',
      'island-06': '411 国際交流', 'island-07': 'ボランティア・奉仕', 'island-08': '語学トレーニング',
      'island-09': 'VR・教育テック', 'island-10': '高校生Q&A島', 'weather': '気象ステーション'
    }
  },
  ko: {
    siteTitle: '정이대 국제대학 아일랜드',
    siteTagline: '프란치스코관 · 3학사 2석사 & 글로벌 교류',
    themeAuto: '자동', themeDawn: '낮', themeMist: '노을', themeNight: '밤',
    clockDay: '낮', clockDusk: '노을', clockNight: '밤',
    musicOff: '음악', musicOn: '재생 중', qaBtn: '안내 Q&A',
    camOverview: '전체', camFrancis: '프란치스코 광장', camMasters: '석사봉', camBachelors: '학사만', camHarbor: '등대항',
    tourBtn: '투어', videosBtn: '영상', hubBtn: '교수진·공지', hsBtn: '고교생 안내', passportBtn: '여권', menuBtn: '메뉴',
    driftBtn: '유리병 편지',
    navHint: '드래그 회전 · 스크롤 확대/축소 · 섬, NPC 또는 유리병 클릭',
    mSecExplore: '탐험 도구', mList: '섬 목록', mSearch: '검색', mWalk: '도보 모드', mRewards: '스탬프 보상', mReset: '전체 보기',
    mSecVisual: '시각 효과', mStyle: '아트 스타일', mPalette: '24가지 배색', mWish: '유성우 보기', mReplay: '인트로 다시보기',
    mSecAudio: '오디오·성능', mMusic: '피아노 배경음', mMotion: '동작 줄이기', mQuality: '저사양 모드', mSources: '출처 및 안내',
    on: '켜짐', off: '꺼짐',
    secPoints: '핵심 학습 포인트', secTracks: '커리큘럼 및 트랙', secUnits: '소속 학위과정', secPartners: '국제 교류 및 복수학위',
    secGrad: '졸업 요건', secCareers: '진로 분야', secHsFaq: '고등학생 자주 묻는 질문', secRelated: '관련 섬 이동',
    btnTalkNpc: '대화하기:', btnWatchVid: '공식 홍보 영상 보기', btnQuiz: '퀴즈 풀기', btnCenterQuiz: '종합 퀴즈', btnOfficialSite: '공식 웹사이트', btnCollegeSite: '국제대학 개요',
    welcomeTitle: '정이대 국제대학 아일랜드에 오신 것을 환영합니다', welcomeDesc: '닉네임을 입력해 스탬프를 모으거나 바로 자유롭게 둘러보세요.',
    avatarExplorer: '탐험가', avatarScholar: '학자', avatarCreator: '크리에이터', btnBrowse: '자유 둘러보기', btnStartRpg: '탐험 시작',
    videoModalTitle: '학과 공식 홍보 영상관', videoModalDesc: '정이대 국제대학, 각 전공 및 ColleGo! 공식 유튜브 영상 33편.', videoOpenYt: 'YouTube에서 열기',
    passportTitle: '탐험 여권', rewardsTitle: '스탬프 보상함', listTitle: '전체 섬 안내', searchTitle: '전공 및 내용 검색', weatherTitle: '대만 실시간 날씨', sourcesTitle: '자료 출처 및 고지',
    islands: {
      'center': '정이 국제대학섬', 'island-01': '글로벌경영 (IBAP)', 'island-02': '외국어교육 (GFLEP)',
      'island-03': '스마트미디어 (IMITA)', 'island-04': 'GMBA 석사', 'island-05': 'GMET 교육공학 석사',
      'island-06': '411 국제교류', 'island-07': '사회봉사', 'island-08': '외국어 훈련',
      'island-09': 'VR·에듀테크', 'island-10': '고교생 Q&A', 'weather': '기상 관측소'
    }
  },
  vi: {
    siteTitle: 'Đảo Quốc Tế ĐH Tịnh Nghi',
    siteTagline: 'Tòa Francis · 3 Cử nhân, 2 Thạc sĩ & Du học 411',
    themeAuto: 'Tự động', themeDawn: 'Ngày', themeMist: 'Hoàng hôn', themeNight: 'Đêm',
    clockDay: 'Ngày', clockDusk: 'Hoàng hôn', clockNight: 'Đêm',
    musicOff: 'Nhạc', musicOn: 'Đang phát', qaBtn: 'Hỏi đáp',
    camOverview: 'Toàn cảnh', camFrancis: 'Tòa Francis', camMasters: 'Đỉnh Thạc sĩ', camBachelors: 'Vịnh Cử nhân', camHarbor: 'Hải đăng',
    tourBtn: 'Tham quan', videosBtn: 'Video', hubBtn: 'Giảng viên', hsBtn: 'Học sinh THPT', passportBtn: 'Hộ chiếu', menuBtn: 'Menu',
    driftBtn: 'Thư chai trôi',
    navHint: 'Kéo để xoay · Cuộn để thu phóng · Chạm vào đảo, NPC hoặc chai thư',
    mSecExplore: 'Khám phá', mList: 'Danh sách đảo', mSearch: 'Tìm kiếm', mWalk: 'Đi bộ 3D', mRewards: 'Đổi quà tem', mReset: 'Xem toàn cảnh',
    mSecVisual: 'Hiển thị', mStyle: 'Phong cách vẽ', mPalette: '24 Bảng màu', mWish: 'Mưa sao băng', mReplay: 'Xem lại mở đầu',
    mSecAudio: 'Âm thanh', mMusic: 'Nhạc piano', mMotion: 'Giảm chuyển động', mQuality: 'Chế độ nhẹ', mSources: 'Nguồn dữ liệu',
    on: 'Bật', off: 'Tắt',
    secPoints: 'Điểm nổi bật', secTracks: 'Chương trình học', secUnits: 'Đơn vị trực thuộc', secPartners: 'Hợp tác quốc tế',
    secGrad: 'Điều kiện tốt nghiệp', secCareers: 'Cơ hội nghề nghiệp', secHsFaq: 'Giải đáp học sinh THPT', secRelated: 'Đảo liên quan',
    btnTalkNpc: 'Trò chuyện:', btnWatchVid: 'Xem video giới thiệu', btnQuiz: 'Làm trắc nghiệm', btnCenterQuiz: 'Thử thách tổng hợp', btnOfficialSite: 'Trang web chính thức', btnCollegeSite: 'Tổng quan Học viện',
    welcomeTitle: 'Chào mừng đến Đảo Quốc Tế Tịnh Nghi', welcomeDesc: 'Nhập biệt danh để lưu tem khám phá hoặc tham quan tự do ngay.',
    avatarExplorer: 'Nhà thám hiểm', avatarScholar: 'Học giả', avatarCreator: 'Nhà sáng tạo', btnBrowse: 'Xem tự do', btnStartRpg: 'Bắt đầu',
    videoModalTitle: 'Kênh Video Chính Thức', videoModalDesc: 'Tổng hợp 33 video YouTube chính thức từ ĐH Tịnh Nghi & ColleGo!.', videoOpenYt: 'Mở trên YouTube',
    passportTitle: 'Hộ chiếu khám phá', rewardsTitle: 'Quà tặng tem đảo', listTitle: 'Danh mục 12 đảo', searchTitle: 'Tìm kiếm ngành học', weatherTitle: 'Thời tiết Đài Loan', sourcesTitle: 'Nguồn tin & Lưu ý',
    islands: {
      'center': 'Học viện Quốc tế', 'island-01': 'Quản trị Toàn cầu', 'island-02': 'Giáo dục Ngoại ngữ',
      'island-03': 'Truyền thông Thông minh', 'island-04': 'Thạc sĩ GMBA', 'island-05': 'Thạc sĩ GMET',
      'island-06': 'Du học 411', 'island-07': 'Tình nguyện Xã hội', 'island-08': 'Đào tạo Ngoại ngữ',
      'island-09': 'Công nghệ VR/AI', 'island-10': 'Giải đáp THPT', 'weather': 'Trạm Thời tiết'
    }
  },
  id: {
    siteTitle: 'Pulau Internasional PU',
    siteTagline: 'Gedung Francis · 3 S1, 2 S2 & Mobilitas Global',
    themeAuto: 'Auto', themeDawn: 'Siang', themeMist: 'Senja', themeNight: 'Malam',
    clockDay: 'Siang', clockDusk: 'Senja', clockNight: 'Malam',
    musicOff: 'Musik', musicOn: 'Diputar', qaBtn: 'Tanya Jawab',
    camOverview: 'Semua', camFrancis: 'Gedung Francis', camMasters: 'Puncak S2', camBachelors: 'Teluk S1', camHarbor: 'Mercusuar',
    tourBtn: 'Tur', videosBtn: 'Video', hubBtn: 'Dosen & Berita', hsBtn: 'Info SMA', passportBtn: 'Paspor', menuBtn: 'Menu',
    driftBtn: 'Surat Botol',
    navHint: 'Seret untuk memutar · Gulir untuk zoom · Klik pulau, NPC, atau botol',
    mSecExplore: 'Jelajah', mList: 'Daftar Pulau', mSearch: 'Cari', mWalk: 'Mode Jalan', mRewards: 'Hadiah Stempel', mReset: 'Tampilan Penuh',
    mSecVisual: 'Visual', mStyle: 'Gaya Visual', mPalette: '24 Palet Warna', mWish: 'Hujan Meteor', mReplay: 'Putar Ulang Intro',
    mSecAudio: 'Audio & Kinerja', mMusic: 'Musik Piano', mMotion: 'Kurangi Gerak', mQuality: 'Mode Ringan', mSources: 'Sumber Data',
    on: 'Nyala', off: 'Mati',
    secPoints: 'Keunggulan Program', secTracks: 'Kurikulum & Minat', secUnits: 'Unit Fakultas', secPartners: 'Pertukaran & Mitra Global',
    secGrad: 'Syarat Kelulusan', secCareers: 'Prospek Karier', secHsFaq: 'FAQ Siswa SMA', secRelated: 'Pulau Terkait',
    btnTalkNpc: 'Bicara:', btnWatchVid: 'Tonton Video Resmi', btnQuiz: 'Ikuti Kuis', btnCenterQuiz: 'Kuis Akhir', btnOfficialSite: 'Situs Resmi', btnCollegeSite: 'Beranda Fakultas',
    welcomeTitle: 'Selamat Datang di Pulau Internasional PU', welcomeDesc: 'Masukkan nama panggilan untuk mencatat stempel, atau jelajahi langsung.',
    avatarExplorer: 'Penjelajah', avatarScholar: 'Akademisi', avatarCreator: 'Kreator', btnBrowse: 'Jelajah Bebas', btnStartRpg: 'Mulai',
    videoModalTitle: 'Video Resmi Program Studi', videoModalDesc: '33 video YouTube resmi dari International College PU & ColleGo!.', videoOpenYt: 'Buka di YouTube',
    passportTitle: 'Paspor Jelajah', rewardsTitle: 'Hadiah Stempel', listTitle: 'Direktori Pulau', searchTitle: 'Cari Program & Topik', weatherTitle: 'Cuaca Taiwan', sourcesTitle: 'Sumber & Catatan',
    islands: {
      'center': 'International College', 'island-01': 'Manajemen Global', 'island-02': 'Pend. Bahasa Asing',
      'island-03': 'Media Cerdas (IMITA)', 'island-04': 'Magister GMBA', 'island-05': 'Magister GMET',
      'island-06': 'Pertukaran 411', 'island-07': 'Pengabdian Sosial', 'island-08': 'Pelatihan Bahasa',
      'island-09': 'Lab VR & EdTech', 'island-10': 'Info Siswa SMA', 'weather': 'Stasiun Cuaca'
    }
  }
};

let currentLang = localStorage.getItem('puisle_lang') || 'zh';
if (!UI_DICT[currentLang]) currentLang = 'zh';

export function getLang() { return currentLang; }
export function t(key) { return (UI_DICT[currentLang] && UI_DICT[currentLang][key]) || UI_DICT.zh[key] || key; }
export function getIslandLabel(id) {
  return (UI_DICT[currentLang]?.islands?.[id]) || UI_DICT.zh.islands[id] || id;
}

export function setLang(code) {
  if (!UI_DICT[code]) return;
  currentLang = code;
  localStorage.setItem('puisle_lang', code);
  document.documentElement.lang = code === 'zh' ? 'zh-Hant' : code;
  document.documentElement.setAttribute('data-lang', code);
  applyTranslations();
  window.dispatchEvent(new CustomEvent('lang-changed', { detail: code }));
}

export function applyTranslations() {
  const pack = UI_DICT[currentLang] || UI_DICT.zh;
  document.querySelectorAll('[data-i18n]').forEach(node => {
    const k = node.getAttribute('data-i18n');
    if (pack[k] != null) node.textContent = pack[k];
  });
  // 更新全部 12 座 3D 島嶼標籤
  document.querySelectorAll('.island-label[data-island]').forEach(el => {
    const id = el.getAttribute('data-island');
    const nameEl = el.querySelector('.label-name');
    if (nameEl && pack.islands && pack.islands[id]) {
      nameEl.textContent = pack.islands[id];
    }
  });
  // 更新海面漂流信浮動按鈕文字
  const gbBtn = document.querySelector('.gb-open');
  if (gbBtn && pack.driftBtn) gbBtn.textContent = pack.driftBtn;
}
