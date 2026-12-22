/**
 * campus-hub.js — 靜宜國際學院「師資資訊館 × 各系公告 × 法規與榮譽」整合中心
 * 收錄經官方網站實測驗證之真實直達連結（b011 / ibap / gflep / imita / gmba / gmet .pu.edu.tw）
 */

export const HUB_UI = {
  zh: {
    btnLabel: '師資公告',
    modalTitle: '師資資訊館・各系公告與行政服務',
    modalDesc: '整合靜宜國際學院與旗下三學士、二碩士學程之官方師資成員、最新公告、榮譽榜與法規表單下載，點擊即可直達官網。',
    tabFaculty: '師資資訊館',
    tabNews: '各系公告與榮譽',
    tabService: '法規與下載中心',
    drawerHeading: '師資・公告・法規直達',
    hubMoreBtn: '開啟全院師資與公告總覽'
  },
  en: {
    btnLabel: 'Faculty & News',
    modalTitle: 'Faculty Directory, Department News & Services',
    modalDesc: 'Verified official portals for PU International College and its 3 BA & 2 MA programs—faculty rosters, announcements, honors, and regulations.',
    tabFaculty: 'Faculty House',
    tabNews: 'News & Honors',
    tabService: 'Regulations & Forms',
    drawerHeading: 'Faculty, News & Regulations',
    hubMoreBtn: 'Open Full College Directory'
  },
  ja: {
    btnLabel: '教員・お知らせ',
    modalTitle: '教員情報・各学科お知らせ＆行政サービス',
    modalDesc: '静宜大学国際学院と3学士2修士課程の公式教員一覧・最新ニュース・受賞実績・規程ダウンロードをまとめてご案内します。',
    tabFaculty: '教員情報館',
    tabNews: 'お知らせ・実績',
    tabService: '規程・ダウンロード',
    drawerHeading: '教員・お知らせ・規程リンク',
    hubMoreBtn: '全学院ディレクトリを開く'
  },
  ko: {
    btnLabel: '교수진·공지',
    modalTitle: '교수진 안내 · 학과 공지 및 행정 서비스',
    modalDesc: '정이대 국제대학 및 3학사·2석사 전공의 공식 교수진, 최신 공지사항, 수상 실적, 규정 및 서식 다운로드를 한곳에 모았습니다.',
    tabFaculty: '교수진 안내',
    tabNews: '학과 공지·영예',
    tabService: '규정·서식 다운로드',
    drawerHeading: '교수진 · 공지 · 규정 바로가기',
    hubMoreBtn: '전체 교수진·공지 보기'
  },
  vi: {
    btnLabel: 'Giảng viên & Tin',
    modalTitle: 'Giảng viên, Thông báo Khoa & Dịch vụ Hành chính',
    modalDesc: 'Tổng hợp liên kết chính thức đến đội ngũ giảng viên, thông báo mới nhất, bảng vinh danh và biểu mẫu quy chế của Học viện Quốc tế.',
    tabFaculty: 'Đội ngũ Giảng viên',
    tabNews: 'Thông báo & Vinh danh',
    tabService: 'Quy chế & Biểu mẫu',
    drawerHeading: 'Giảng viên · Thông báo · Quy chế',
    hubMoreBtn: 'Mở danh mục toàn Học viện'
  },
  id: {
    btnLabel: 'Dosen & Berita',
    modalTitle: 'Direktori Dosen, Pengumuman Prodi & Layanan',
    modalDesc: 'Akses resmi ke daftar dosen, pengumuman terbaru, prestasi, serta peraturan & formulir International College PU (3 S1 & 2 S2).',
    tabFaculty: 'Direktori Dosen',
    tabNews: 'Pengumuman & Prestasi',
    tabService: 'Peraturan & Unduhan',
    drawerHeading: 'Dosen · Pengumuman · Peraturan',
    hubMoreBtn: 'Buka Direktori Lengkap Fakultas'
  }
};

export const CAMPUS_UNITS = [
  {
    islandId: 'center',
    unitName: { zh: '靜宜國際學院（院本部）', en: 'International College (Office)', ja: '国際学院（本部）', ko: '국제대학 본부', vi: 'Học viện Quốc tế', id: 'International College' },
    room: '方濟樓 107 室',
    faculty: [
      { label: { zh: '學院成員', en: 'College Members', ja: '学院メンバー', ko: '대학 구성원', vi: 'Thành viên', id: 'Anggota Fakultas' }, url: 'https://b011.pu.edu.tw/p/412-1028-5356.php?Lang=zh-tw' },
      { label: { zh: '行政團隊', en: 'Admin Team', ja: '行政チーム', ko: '행정팀', vi: 'Đội ngũ hành chính', id: 'Tim Administrasi' }, url: 'https://b011.pu.edu.tw/p/412-1028-5237.php?Lang=zh-tw' },
      { label: { zh: '跨校合聘教師', en: 'Joint Faculty', ja: '学外兼任教員', ko: '타교 겸임교수', vi: 'Giảng viên liên kết', id: 'Dosen Bersama' }, url: 'https://b011.pu.edu.tw/p/404-1028-75154.php?Lang=zh-tw' },
      { label: { zh: '院長的話', en: 'Dean’s Message', ja: '学院長の言葉', ko: '학장 인사말', vi: 'Lời Viện trưởng', id: 'Pesan Dekan' }, url: 'https://b011.pu.edu.tw/p/412-1028-144.php?Lang=zh-tw' }
    ],
    news: [
      { label: { zh: '國際學院最新消息', en: 'College Latest News', ja: '学院最新ニュース', ko: '국제대학 최신 소식', vi: 'Tin mới Học viện', id: 'Berita Terbaru Fakultas' }, url: 'https://b011.pu.edu.tw/p/403-1028-29.php?Lang=zh-tw' }
    ],
    service: [
      { label: { zh: '學生相關法規', en: 'Student Regulations', ja: '学生関連規程', ko: '학생 관련 규정', vi: 'Quy chế sinh viên', id: 'Peraturan Mahasiswa' }, url: 'https://b011.pu.edu.tw/p/404-1028-55889.php?Lang=zh-tw' },
      { label: { zh: '教師相關辦法', en: 'Faculty Regulations', ja: '教員関連規程', ko: '교원 관련 규정', vi: 'Quy định giảng viên', id: 'Peraturan Dosen' }, url: 'https://b011.pu.edu.tw/p/404-1028-3144.php?Lang=zh-tw' },
      { label: { zh: '行政相關法規', en: 'Admin Regulations', ja: '行政関連規程', ko: '행정 관련 규정', vi: 'Quy chế hành chính', id: 'Peraturan Administrasi' }, url: 'https://b011.pu.edu.tw/p/404-1028-3146.php?Lang=zh-tw' }
    ]
  },
  {
    islandId: 'island-01',
    unitName: { zh: '01 寰宇管理學士學位學程 (IBAP)', en: '01 Global Management (IBAP)', ja: '01 グローバル経営 (IBAP)', ko: '01 글로벌경영 (IBAP)', vi: '01 Quản trị Toàn cầu (IBAP)', id: '01 Manajemen Global (IBAP)' },
    room: '方濟樓 108 室',
    faculty: [
      { label: { zh: '專任師資', en: 'Full-Time Faculty', ja: '専任教員', ko: '전임교수', vi: 'Giảng viên cơ hữu', id: 'Dosen Tetap' }, url: 'https://ibap.pu.edu.tw/p/404-1095-14149.php?Lang=zh-tw' },
      { label: { zh: '兼任師資', en: 'Adjunct Faculty', ja: '非常勤教員', ko: '겸임교수', vi: 'Giảng viên thỉnh giảng', id: 'Dosen Tidak Tetap' }, url: 'https://ibap.pu.edu.tw/p/404-1095-16277.php?Lang=zh-tw' },
      { label: { zh: '行政人員', en: 'Admin Staff', ja: '事務スタッフ', ko: '행정직원', vi: 'Nhân viên hành chính', id: 'Staf Administrasi' }, url: 'https://ibap.pu.edu.tw/p/404-1095-16580.php?Lang=zh-tw' }
    ],
    news: [
      { label: { zh: 'IBAP 系所公告', en: 'IBAP Announcements', ja: 'IBAP お知らせ', ko: 'IBAP 학과 공지', vi: 'Thông báo IBAP', id: 'Pengumuman IBAP' }, url: 'https://ibap.pu.edu.tw/#cmb_12_0' },
      { label: { zh: '實習機構公告', en: 'Internship Partners', ja: 'インターン先一覧', ko: '인턴십 기관 공지', vi: 'Đối tác thực tập', id: 'Mitra Magang' }, url: 'https://ibap.pu.edu.tw/p/404-1095-58442.php?Lang=zh-tw' }
    ],
    service: [
      { label: { zh: 'IBAP 官網與修業資訊', en: 'IBAP Portal & Guidelines', ja: 'IBAP 公式サイト', ko: 'IBAP 공식 사이트', vi: 'Cổng thông tin IBAP', id: 'Portal Resmi IBAP' }, url: 'https://ibap.pu.edu.tw/' }
    ]
  },
  {
    islandId: 'island-02',
    unitName: { zh: '02 寰宇外語教育學士學位學程 (GFLEP)', en: '02 Foreign Lang. Ed. (GFLEP)', ja: '02 外国語教育 (GFLEP)', ko: '02 외국어교육 (GFLEP)', vi: '02 Giáo dục Ngoại ngữ (GFLEP)', id: '02 Pend. Bahasa Asing (GFLEP)' },
    room: '方濟樓 210 室',
    faculty: [
      { label: { zh: '系所師資與成員', en: 'Faculty & Staff', ja: '教員・スタッフ', ko: '교수진 및 구성원', vi: 'Giảng viên & Nhân sự', id: 'Dosen & Staf' }, url: 'https://gflep.pu.edu.tw/p/412-1096-1317.php' }
    ],
    news: [
      { label: { zh: 'GFLEP 系所公告', en: 'GFLEP Announcements', ja: 'GFLEP お知らせ', ko: 'GFLEP 학과 공지', vi: 'Thông báo GFLEP', id: 'Pengumuman GFLEP' }, url: 'https://gflep.pu.edu.tw/p/412-1096-1357.php?Lang=zh-tw' },
      { label: { zh: 'GFLEP 榮譽榜', en: 'Achievements & Honors', ja: '受賞・栄誉一覧', ko: '수상 실적', vi: 'Bảng vinh danh', id: 'Prestasi & Penghargaan' }, url: 'https://gflep.pu.edu.tw/p/412-1096-1527.php?Lang=zh-tw' }
    ],
    service: [
      { label: { zh: '學生相關法規', en: 'Student Regulations', ja: '学生関連規程', ko: '학생 규정', vi: 'Quy chế sinh viên', id: 'Peraturan Mahasiswa' }, url: 'https://gflep.pu.edu.tw/p/405-1096-7813,c1319.php?Lang=zh-tw' },
      { label: { zh: '學生下載專區', en: 'Student Downloads', ja: '学生向け書類', ko: '학생 서식 다운로드', vi: 'Tải biểu mẫu SV', id: 'Unduhan Mahasiswa' }, url: 'https://gflep.pu.edu.tw/p/412-1096-1577.php?Lang=zh-tw' },
      { label: { zh: '教師相關法規', en: 'Faculty Regulations', ja: '教員関連規程', ko: '교원 규정', vi: 'Quy chế giảng viên', id: 'Peraturan Dosen' }, url: 'https://gflep.pu.edu.tw/p/405-1096-7814,c1319.php?Lang=zh-tw' }
    ]
  },
  {
    islandId: 'island-03',
    unitName: { zh: '03 智慧媒體與創新科技應用 (IMITA)', en: '03 Smart Media (IMITA)', ja: '03 スマートメディア (IMITA)', ko: '03 스마트미디어 (IMITA)', vi: '03 Truyền thông Thông minh (IMITA)', id: '03 Media Cerdas (IMITA)' },
    room: '方濟樓 106 室',
    faculty: [
      { label: { zh: 'IMITA 師資陣容', en: 'IMITA Faculty', ja: 'IMITA 教員一覧', ko: 'IMITA 교수진', vi: 'Giảng viên IMITA', id: 'Dosen IMITA' }, url: 'https://c080.pu.edu.tw/p/426-1145-7.php?Lang=zh-tw' }
    ],
    news: [
      { label: { zh: 'IMITA 最新消息', en: 'IMITA Latest News', ja: 'IMITA 最新ニュース', ko: 'IMITA 최신 소식', vi: 'Tin mới IMITA', id: 'Berita Terbaru IMITA' }, url: 'https://c080.pu.edu.tw/p/412-1145-5094.php?Lang=zh-tw' },
      { label: { zh: '榮譽佳績', en: 'Achievements', ja: '受賞実績', ko: '수상 성과', vi: 'Thành tích nổi bật', id: 'Prestasi' }, url: 'https://imita.pu.edu.tw/#cmb_12_3' }
    ],
    service: [
      { label: { zh: '規章專區', en: 'Regulations', ja: '規程一覧', ko: '규정 안내', vi: 'Quy chế đào tạo', id: 'Peraturan Prodi' }, url: 'https://imita.pu.edu.tw/p/403-1145-1609.php?Lang=zh-tw' },
      { label: { zh: '下載專區', en: 'Downloads', ja: 'ダウンロード', ko: '서식 다운로드', vi: 'Tải biểu mẫu', id: 'Unduhan Formulir' }, url: 'https://c080.pu.edu.tw/p/412-1145-5093.php?Lang=zh-tw' }
    ]
  },
  {
    islandId: 'island-04',
    unitName: { zh: '04 寰宇管理碩士學位學程 (GMBA)', en: '04 Global MBA (GMBA)', ja: '04 GMBA 修士課程', ko: '04 GMBA 석사', vi: '04 Thạc sĩ GMBA', id: '04 Magister GMBA' },
    room: '方濟樓 108 室',
    faculty: [
      { label: { zh: 'GMBA 學程成員', en: 'GMBA Faculty & Staff', ja: 'GMBA 教員・メンバー', ko: 'GMBA 교수진', vi: 'Giảng viên GMBA', id: 'Dosen GMBA' }, url: 'https://gmba.pu.edu.tw/p/404-1031-17258.php?Lang=zh-tw' }
    ],
    news: [
      { label: { zh: 'GMBA 最新消息', en: 'GMBA Latest News', ja: 'GMBA お知らせ', ko: 'GMBA 최신 공지', vi: 'Tin tức GMBA', id: 'Berita GMBA' }, url: 'https://gmba.pu.edu.tw/#cmb_199_0' }
    ],
    service: [
      { label: { zh: '相關法規', en: 'GMBA Regulations', ja: '関連規程', ko: '학사 규정', vi: 'Quy chế GMBA', id: 'Peraturan GMBA' }, url: 'https://gmba.pu.edu.tw/p/412-1031-763.php?Lang=zh-tw' },
      { label: { zh: '表單下載', en: 'Forms & Downloads', ja: '書式ダウンロード', ko: '서식 다운로드', vi: 'Biểu mẫu tải về', id: 'Formulir Unduhan' }, url: 'https://gmba.pu.edu.tw/#cmb_199_2' }
    ]
  },
  {
    islandId: 'island-05',
    unitName: { zh: '05 教育科技碩士學位學程 (GMET)', en: '05 EdTech Master’s (GMET)', ja: '05 GMET 教育工学修士', ko: '05 GMET 교육공학 석사', vi: '05 Thạc sĩ GMET', id: '05 Magister GMET' },
    room: '方濟樓 210 室',
    faculty: [
      { label: { zh: 'GMET 師資與成員', en: 'GMET Faculty & Staff', ja: 'GMET 教員・メンバー', ko: 'GMET 교수진', vi: 'Giảng viên GMET', id: 'Dosen GMET' }, url: 'https://gmet.pu.edu.tw/p/412-1171-1317.php' }
    ],
    news: [
      { label: { zh: 'GMET 系所公告', en: 'GMET Announcements', ja: 'GMET お知らせ', ko: 'GMET 학과 공지', vi: 'Thông báo GMET', id: 'Pengumuman GMET' }, url: 'https://gmet.pu.edu.tw/p/412-1171-1357.php' },
      { label: { zh: '最新訊息', en: 'Latest Updates', ja: '最新トピックス', ko: '최신 소식', vi: 'Tin tức mới nhất', id: 'Info Terbaru' }, url: 'https://gmet.pu.edu.tw/p/412-1171-1351.php' },
      { label: { zh: 'GMET 榮譽榜', en: 'Achievements', ja: '受賞・実績', ko: '수상 실적', vi: 'Bảng vinh danh', id: 'Prestasi GMET' }, url: 'https://gmet.pu.edu.tw/p/412-1171-1527.php' }
    ],
    service: [
      { label: { zh: 'GMET 官網首頁', en: 'GMET Official Portal', ja: 'GMET 公式サイト', ko: 'GMET 공식 사이트', vi: 'Trang chủ GMET', id: 'Portal Resmi GMET' }, url: 'https://gmet.pu.edu.tw/' }
    ]
  }
];

export function getHubUI(lang = 'zh') {
  return HUB_UI[lang] || HUB_UI.en || HUB_UI.zh;
}

export function getIslandQuickLinks(islandId, lang = 'zh') {
  const unit = CAMPUS_UNITS.find(u => u.islandId === islandId);
  if (!unit) return [];
  const all = [...unit.faculty, ...unit.news, ...unit.service];
  return all.map(item => ({
    label: item.label[lang] || item.label.en || item.label.zh,
    url: item.url
  }));
}
