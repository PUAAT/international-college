/**
 * npc-i18n.js — 全 6 語系角色情境對話、角色職稱、動物互動與對話框介面翻譯
 * 支援：zh (繁中)、en (English)、ja (日本語)、ko (한국어)、vi (Tiếng Việt)、id (Bahasa Indonesia)
 */

export const BUBBLE_UI = {
  zh: {
    voiceOn: '語音 開', voiceOff: '語音 關', chatMore: '再聊聊',
    tradePrefix: '交換', tradeSuccess: (to) => `交換完成，獲得 ${to}！已放入隨身背包。`,
    tradeNeed: (from) => `目前背包裡沒有 ${from}，可以先到海邊撿拾貝殼或與其他島民交換喔！`,
    quizBtn: '開始挑戰', liveInteract: '實境互動', animalTag: '極地島嶼夥伴',
    turtleTag: '群島外海接駁', turtleName: '海龜接駁嚮導',
    turtleLine: (stop) => `沿群島外海航行中，下一站預計靠岸：${stop}。`,
    defaultWelcome: '歡迎來到靜宜國際學院島！'
  },
  en: {
    voiceOn: 'Voice On', voiceOff: 'Voice Off', chatMore: 'Chat More',
    tradePrefix: 'Trade', tradeSuccess: (to) => `Trade complete! You received ${to} in your backpack.`,
    tradeNeed: (from) => `You don't have ${from} yet. Collect shells along the shore or trade on another island!`,
    quizBtn: 'Take Quiz', liveInteract: 'Campus Story', animalTag: 'Island Companion',
    turtleTag: 'Archipelago Shuttle', turtleName: 'Sea Turtle Guide',
    turtleLine: (stop) => `Cruising around the archipelago—next docking stop: ${stop}.`,
    defaultWelcome: 'Welcome to Providence University International College Isle!'
  },
  ja: {
    voiceOn: '音声 オン', voiceOff: '音声 オフ', chatMore: 'もっと話す',
    tradePrefix: '交換', tradeSuccess: (to) => `交換完了！${to} をバッグに入れました。`,
    tradeNeed: (from) => `バッグに ${from} がありません。浜辺で貝殻を拾うか、別の島で交換してみてください！`,
    quizBtn: 'クイズに挑戦', liveInteract: 'キャンパス案内', animalTag: '島のなかま',
    turtleTag: '外海シャトル', turtleName: 'ウミガメ案内人',
    turtleLine: (stop) => `群島の外海を航行中です。次の寄港先は ${stop} です。`,
    defaultWelcome: '静宜大学国際学院アイランドへようこそ！'
  },
  ko: {
    voiceOn: '음성 켜짐', voiceOff: '음성 꺼짐', chatMore: '더 대화하기',
    tradePrefix: '교환', tradeSuccess: (to) => `교환 완료! ${to} 아이템을 가방에 담았습니다.`,
    tradeNeed: (from) => `가방에 ${from} 이(가) 없습니다. 해변에서 조개를 줍거나 다른 섬에서 교환해 보세요!`,
    quizBtn: '퀴즈 풀기', liveInteract: '캠퍼스 대화', animalTag: '섬의 동물 친구',
    turtleTag: '외해 셔틀 안내', turtleName: '바다거북 가이드',
    turtleLine: (stop) => `군도 외해를 항해 중입니다. 다음 정박지는 ${stop} 입니다.`,
    defaultWelcome: '정이대학교 국제대학 아일랜드에 오신 것을 환영합니다!'
  },
  vi: {
    voiceOn: 'Giọng Bật', voiceOff: 'Giọng Tắt', chatMore: 'Nói thêm',
    tradePrefix: 'Đổi', tradeSuccess: (to) => `Trao đổi xong! Bạn nhận được ${to} vào ba lô.`,
    tradeNeed: (from) => `Bạn chưa có ${from}. Hãy nhặt vỏ sò ven biển hoặc đổi ở đảo khác nhé!`,
    quizBtn: 'Làm trắc nghiệm', liveInteract: 'Tương tác thực tế', animalTag: 'Bạn đồng hành',
    turtleTag: 'Tàu rùa đưa đón', turtleName: 'Rùa Biển Dẫn Đường',
    turtleLine: (stop) => `Đang bơi quanh quần đảo, điểm dừng tiếp theo: ${stop}.`,
    defaultWelcome: 'Chào mừng bạn đến Đảo Học viện Quốc tế ĐH Tịnh Nghi!'
  },
  id: {
    voiceOn: 'Suara Nyala', voiceOff: 'Suara Mati', chatMore: 'Ngobrol Lagi',
    tradePrefix: 'Tukar', tradeSuccess: (to) => `Pertukaran selesai! Kamu mendapatkan ${to} di ransel.`,
    tradeNeed: (from) => `Kamu belum punya ${from}. Kumpulkan kerang di pantai atau tukar di pulau lain!`,
    quizBtn: 'Ikuti Kuis', liveInteract: 'Cerita Kampus', animalTag: 'Teman Pulau',
    turtleTag: 'Antar-Jemput Laut', turtleName: 'Pemandu Penyu Laut',
    turtleLine: (stop) => `Berlayar mengelilingi kepulauan—pemberhentian berikutnya: ${stop}.`,
    defaultWelcome: 'Selamat datang di Pulau International College PU!'
  }
};

export const EXTRA_RESIDENTS_I18N = {
  Bella: {
    zh: { role: '行銷模組同學', lines: ['我們這學期正在用全英語做永續品牌行銷簡報！', '方濟樓一樓常有跨國小組討論，氣氛很棒。'] },
    en: { role: 'Marketing Track Student', lines: ['Our team is preparing an English pitch on sustainable brand marketing this semester!', 'Francis Hall is always buzzing with international group discussions.'] },
    ja: { role: 'マーケティング専攻生', lines: ['今学期は英語でサステナブル・ブランドのマーケティング発表を準備しています！', '方済楼の1階ではいつも多国籍チームが議論していますよ。'] },
    ko: { role: '마케팅 트랙 학생', lines: ['이번 학기에는 영어로 지속가능 브랜드 마케팅 발표를 준비 중이에요!', '프란치스코관 1층은 늘 다국적 팀 토론으로 활기차요.'] },
    vi: { role: 'Sinh viên Marketing', lines: ['Học kỳ này nhóm mình đang thuyết trình bằng tiếng Anh về thương hiệu bền vững!', 'Tầng 1 tòa Francis lúc nào cũng sôi nổi thảo luận quốc tế.'] },
    id: { role: 'Mahasiswa Pemasaran', lines: ['Semester ini tim kami sedang menyiapkan presentasi pemasaran berkelanjutan dalam bahasa Inggris!', 'Lantai 1 Gedung Francis selalu ramai dengan diskusi kelompok internasional.'] }
  },
  Kai: {
    zh: { role: '雙語教學助教', lines: ['我們在寰宇外語教育島常演練雙語教案與數位教材設計。', '歡迎隨時來體驗英語角與模擬課堂！'] },
    en: { role: 'Bilingual Teaching TA', lines: ['On the Foreign Language Education island, we design bilingual lesson plans and digital learning kits.', 'Drop by our mock classrooms anytime!'] },
    ja: { role: 'バイリンガル教育TA', lines: ['外国語教育島ではバイリンガル指導案やデジタル教材づくりを実践しています。', '模擬授業にもぜひ遊びに来てください！'] },
    ko: { role: '이중언어 교육 조교', lines: ['외국어교육 섬에서는 이중언어 수업안과 디지털 교재를 직접 설계해 봐요.', '모의 수업에도 언제든 놀러 오세요!'] },
    vi: { role: 'Trợ giảng Song ngữ', lines: ['Ở đảo Giáo dục Ngoại ngữ, chúng mình thực hành giáo án song ngữ và học liệu số.', 'Mời bạn ghé thăm lớp học mô phỏng bất cứ lúc nào!'] },
    id: { role: 'Asisten Pengajar Bilingual', lines: ['Di pulau Pendidikan Bahasa Asing, kami merancang rencana ajar bilingual dan materi digital.', 'Mampirlah ke kelas simulasi kami kapan saja!'] }
  },
  Nova: {
    zh: { role: '數據視覺化同學', lines: ['把龐大的資料做成互動圖表與故事，是智慧媒體最有趣的地方！', '我們也跟外籍同學一起拍短片、做社群企劃。'] },
    en: { role: 'Data Viz Student', lines: ['Turning complex datasets into interactive visual stories is the coolest part of Smart Media!', 'We also shoot short films and run social campaigns with international classmates.'] },
    ja: { role: 'データ可視化専攻生', lines: ['膨大なデータをインタラクティブな図解ストーリーにするのがスマートメディアの醍醐味です！', '留学生と一緒にショート動画制作もしています。'] },
    ko: { role: '데이터 시각화 전공생', lines: ['방대한 데이터를 인터랙티브 시각 스토리로 만드는 게 스마트미디어의 매력이에요!', '유학생 친구들과 숏폼 영상 기획도 함께 해요.'] },
    vi: { role: 'Sinh viên Trực quan hóa Dữ liệu', lines: ['Biến dữ liệu lớn thành câu chuyện trực quan tương tác là điều thú vị nhất của Truyền thông Thông minh!', 'Bọn mình còn quay phim ngắn cùng sinh viên quốc tế nữa.'] },
    id: { role: 'Mahasiswa Visualisasi Data', lines: ['Mengubah data besar menjadi cerita visual interaktif adalah bagian terseru di Media Cerdas!', 'Kami juga membuat film pendek bersama teman internasional.'] }
  },
  Tom: {
    zh: { role: '廣場市集管理員', lines: ['方濟廣場可以撿貝殼、跟居民交換特色小物喔！', '記得點開右上角探索護照看看集章進度。'] },
    en: { role: 'Plaza Market Keeper', lines: ['Collect shells along the shore and trade them for campus keepsakes right here!', 'Check your Exploration Passport to track your stamps.'] },
    ja: { role: '広場マーケット管理人', lines: ['浜辺で貝殻を拾って、島の住民と記念アイテムを交換できますよ！', '右上のパスポートでスタンプ進捗を確認してみてくださいね。'] },
    ko: { role: '광장 마켓 관리인', lines: ['해변에서 조개를 주워 주민들과 특별한 기념품으로 교환해 보세요!', '탐험 여권에서 스탬프 수집 현황을 확인할 수 있어요.'] },
    vi: { role: 'Quản lý Chợ Quảng trường', lines: ['Bạn có thể nhặt vỏ sò ven biển để đổi lấy vật phẩm kỷ niệm cùng cư dân đảo!', 'Nhớ mở Hộ chiếu để xem tiến độ sưu tầm tem nhé.'] },
    id: { role: 'Pengelola Pasar Plaza', lines: ['Kumpulkan kerang di pantai dan tukarkan dengan suvenir kampus di sini!', 'Cek Paspor Jelajah untuk melihat progres stempelmu.'] }
  }
};

export const NPC_SCENARIOS_I18N = {
  Hana: {
    color: '#b85e36', voice: 'bright',
    zh: {
      role: '高中生解惑學姊',
      tag: '情境：高中生備審健檢・方濟樓新生服務站',
      greeting: '嗨！歡迎來到高中生解惑島，我是 Hana 學姊。申請國際學院前有什麼最擔心的問題，都可以直接問我：',
      choices: [
        { q: '英文還不夠流利，念全英語會不會跟不上？', a: '完全不用怕！大一入學就有外語教學中心（FLC）的「英檢加強班」、每週 7 位中外師帶領的「英語角」跟 LiveABC 線上題庫，學長姐也會在自學社群陪你練習，一步步銜接起來。' },
        { q: '學習歷程檔案只寫「我喜歡英文」夠嗎？', a: '參考 ColleGo!（018073）的建議，千萬別只寫喜歡英文！可以放上簡報視覺化、短片剪輯、AI／VR 探索，或是英文演講、志工服務與 SDGs 專題反思，會非常加分。' },
        { q: '三個學士學程我該怎麼挑選？', a: '喜歡商管貿易與 2+2 雙聯選「01 寰宇管理」；對雙語教育結合 AI／VR 數位學習有興趣選「02 寰宇外語教育（116 更名教育科技與語言應用）」；想玩影音敘事與大數據選「03 智慧媒體」。' }
      ]
    },
    en: {
      role: 'Admissions Peer Mentor',
      tag: 'Scene: Portfolio Clinic · St. Francis Hall Welcome Desk',
      greeting: 'Hi! Welcome to the High School FAQ Island—I’m Hana. Nervous about applying to an all-English college? Ask me anything:',
      choices: [
        { q: 'My English isn’t fluent yet—will I fall behind in EMI?', a: 'Not at all! Freshmen get free FLC exam prep courses, weekly English Corner sessions with 7 local & international instructors, LiveABC practice banks, and peer study groups to help you transition smoothly.' },
        { q: 'Is writing "I like English" enough for my portfolio?', a: 'Based on ColleGo! (018073), go beyond "I like English"! Showcase visual slides, short video edits, AI/VR projects, English speeches, volunteering, or SDGs reflections to really stand out.' },
        { q: 'How do I choose among the 3 bachelor’s programs?', a: 'Pick 01 Global Management (IBAP) for business & 2+2 dual degrees; 02 Foreign Language Ed. (renaming to EdTech & Language Applications) for bilingual teaching + AI/VR; or 03 Smart Media (IMITA) for video storytelling & data.' }
      ]
    },
    ja: {
      role: '高校生進路相談メンター',
      tag: 'シーン：入試ポートフォリオ相談・方済楼案内デスク',
      greeting: 'こんにちは！高校生Q&A島へようこそ、先輩のHanaです。英語学位プログラムへの出願で不安なことは何でも聞いてね：',
      choices: [
        { q: '英語がまだ流暢ではなくても授業についていけますか？', a: '大丈夫！1年次から外国語教育センター（FLC）の検定対策講座、週7名の講師によるイングリッシュコーナー、オンライン教材や先輩の学習コミュニティがしっかりサポートします。' },
        { q: '志望理由に「英語が好き」だけでは足りませんか？', a: 'ColleGo!（018073）の助言通り、英語が好きだけだと弱いです。プレゼン資料作成、動画編集、AI/VR体験、ボランティアやSDGs探究の振り返りを載せると高評価につながります。' },
        { q: '3つの学士課程はどう選べばいいですか？', a: '国際経営や2+2ダブルディグリーなら「01 グローバル経営」、バイリンガル教育＋AI/VRなら「02 外国語教育（教育工学・言語応用）」、映像制作やデータ分析なら「03 スマートメディア」がおすすめです。' }
      ]
    },
    ko: {
      role: '고교생 입학 멘토',
      tag: '상황: 학생부·포트폴리오 상담 · 프란치스코관 안내실',
      greeting: '안녕하세요! 고교생 Q&A 섬에 오신 걸 환영해요. 저는 Hana 선배입니다. 국제대학 지원 전 궁금한 점을 편하게 물어보세요:',
      choices: [
        { q: '영어가 아직 유창하지 않은데 전 영어 수업을 따라갈 수 있을까요?', a: '걱정 마세요! 1학년부터 외국어교육센터(FLC) 어학 강화반, 매주 7명의 교수진이 이끄는 잉글리시 코너, 온라인 문제은행과 선배 스터디가 단계별로 도와줍니다.' },
        { q: '포트폴리오에 "영어를 좋아한다"고만 쓰면 충분할까요?', a: 'ColleGo!(018073) 가이드처럼 단순 흥미보다 PPT 시각화, 영상 편집, AI/VR 탐구, 영어 스피치, 봉사활동이나 SDGs 프로젝트 성찰을 담으면 훨씬 유리해요.' },
        { q: '3개 학사 전공 중 어떻게 고르면 좋을까요?', a: '경영·무역과 2+2 복수학위는 "01 글로벌경영", 이중언어 교육+AI/VR은 "02 외국어교육(교육공학·언어응용)", 영상 스토리텔링과 빅데이터는 "03 스마트미디어"를 추천해요.' }
      ]
    },
    vi: {
      role: 'Cố vấn Tuyển sinh THPT',
      tag: 'Bối cảnh: Tư vấn hồ sơ · Quầy đón tân sinh viên Tòa Francis',
      greeting: 'Chào bạn! Mình là chị Hana tại Đảo Giải đáp THPT. Bạn có điều gì băn khoăn trước khi đăng ký Học viện Quốc tế không?',
      choices: [
        { q: 'Tiếng Anh chưa thật trôi chảy liệu có theo kịp lớp toàn tiếng Anh không?', a: 'Đừng lo nhé! Ngay từ năm nhất bạn có lớp luyện thi chứng chỉ của FLC, English Corner hàng tuần với 7 giảng viên bản ngữ & Đài Loan, kho đề LiveABC và nhóm tự học cùng anh chị.' },
        { q: 'Hồ sơ học tập chỉ viết "em thích tiếng Anh" có đủ không?', a: 'Theo gợi ý ColleGo! (018073), đừng chỉ viết thích tiếng Anh! Hãy thêm slide trực quan, dựng video ngắn, trải nghiệm AI/VR, hùng biện, tình nguyện hoặc dự án SDGs sẽ ghi điểm rất cao.' },
        { q: 'Nên chọn ngành nào trong 3 chương trình cử nhân?', a: 'Thích kinh doanh & bằng kép 2+2 chọn "01 Quản trị Toàn cầu"; thích sư phạm song ngữ + AI/VR chọn "02 Giáo dục Ngoại ngữ"; thích làm phim & dữ liệu lớn chọn "03 Truyền thông Thông minh".' }
      ]
    },
    id: {
      role: 'Mentor Calon Mahasiswa',
      tag: 'Situasi: Klinik Portofolio · Meja Informasi Gedung Francis',
      greeting: 'Hai! Selamat datang di Pulau Info SMA, aku Hana. Ada yang bikin ragu sebelum daftar International College? Tanya saja:',
      choices: [
        { q: 'Bahasa Inggrisku belum lancar, apa bisa mengikuti kelas full English?', a: 'Tenang saja! Sejak tahun pertama ada kelas penguatan FLC, English Corner mingguan bersama 7 pengajar lokal & asing, bank soal LiveABC, serta kelompok belajar bersama senior.' },
        { q: 'Apakah menulis "saya suka bahasa Inggris" saja cukup di portofolio?', a: 'Menurut panduan ColleGo! (018073), jangan hanya tulis suka bahasa Inggris! Tambahkan karya slide visual, edit video, eksplorasi AI/VR, pidato, relawan, atau refleksi proyek SDGs.' },
        { q: 'Bagaimana memilih di antara 3 program sarjana?', a: 'Suka bisnis & gelar ganda 2+2 pilih "01 Manajemen Global"; minat pendidikan bilingual + AI/VR pilih "02 Pendidikan Bahasa Asing"; suka video & big data pilih "03 Media Cerdas".' }
      ]
    }
  },
  Marco: {
    color: '#1e5347', voice: 'warm',
    zh: {
      role: '寰宇管理學長',
      tag: '情境：方濟樓 108 室・選課與雙聯諮詢',
      greeting: '你好，我是寰宇管理（IBAP）的 Marco。剛從方濟樓 108 室開完英文專題會，想了解商管雙聯或出國研修嗎？',
      choices: [
        { q: '大三真的每個人都會出國研修一年嗎？', a: '是的！我們畢業前須赴非華語大學研修一學年，除了歐美日姊妹校交換，也可以申請美國、德國、英國的 2+2 或 3+1 雙聯學位。' },
        { q: '除了商管，還能跨修什麼領域？', a: '學程設有六大跨領域學分學程，包含國際貿易行銷、永續管理、數位商務與品牌策略，而且是全英語小班授課。' }
      ]
    },
    en: {
      role: 'IBAP Senior Student',
      tag: 'Scene: St. Francis Hall Rm. 108 · Dual Degree Advising',
      greeting: 'Hey there, I’m Marco from Global Management (IBAP). Just wrapped up an English capstone meeting in Rm. 108—curious about our dual degrees or year abroad?',
      choices: [
        { q: 'Does everyone really study abroad for a full year?', a: 'Yes! Completing one academic year at a non-Chinese-speaking university is built into graduation—via sister-school exchange or 2+2 / 3+1 dual degrees in the US, Germany, or the UK.' },
        { q: 'What interdisciplinary tracks can we take beyond business?', a: 'We offer 6 cross-disciplinary credit modules—including global trade marketing, sustainability management, digital commerce, and brand strategy—all in small English-taught classes.' }
      ]
    },
    ja: {
      role: 'グローバル経営 先輩',
      tag: 'シーン：方済楼 108号室・履修＆ダブルディグリー相談',
      greeting: 'こんにちは、グローバル経営（IBAP）のMarcoです。108号室で英語プロジェクト会議を終えたところ。海外留学やダブルディグリーに興味がありますか？',
      choices: [
        { q: '本当に全員が1年間海外の大学で学ぶのですか？', a: 'はい！卒業要件に非中華圏大学での1年間の海外研修が含まれており、交換留学のほか米・独・英の2+2や3+1ダブルディグリーにも挑戦できます。' },
        { q: '経営以外にどんな分野を学べますか？', a: '国際貿易マーケティング、サステナブル経営、デジタルビジネス、ブランド戦略など6つの横断モジュールを英語少人数クラスで履修できます。' }
      ]
    },
    ko: {
      role: '글로벌경영 선배',
      tag: '상황: 프란치스코관 108호 · 복수학위 상담',
      greeting: '안녕하세요, 글로벌경영(IBAP) 전공 Marco입니다. 방금 108호에서 영어 프로젝트 회의를 마쳤어요. 복수학위나 해외 연수가 궁금하신가요?',
      choices: [
        { q: '정말 모든 학생이 1년 동안 해외 대학에서 수학하나요?', a: '네! 졸업 전 비중국어권 대학 1년 연수가 필수 과정이며, 교환학생뿐만 아니라 미국·독일·영국 2+2 또는 3+1 복수학위도 지원할 수 있습니다.' },
        { q: '경영 외에 어떤 융합 트랙을 들을 수 있나요?', a: '국제무역 마케팅, 지속가능 경영, 디지털 비즈니스, 브랜드 전략 등 6대 융합 학점 트랙을 소규모 영어 강의로 수강합니다.' }
      ]
    },
    vi: {
      role: 'Sinh viên năm cuối IBAP',
      tag: 'Bối cảnh: Phòng 108 Tòa Francis · Tư vấn Bằng kép',
      greeting: 'Xin chào, mình là Marco ngành Quản trị Toàn cầu (IBAP). Mình vừa họp dự án tiếng Anh ở phòng 108 xong, bạn muốn tìm hiểu bằng kép hay năm du học không?',
      choices: [
        { q: 'Có thật là ai cũng đi du học một năm ở nước ngoài không?', a: 'Đúng vậy! Yêu cầu tốt nghiệp gồm 1 năm học tại đại học không nói tiếng Hoa—bạn có thể đi trao đổi hoặc học bằng kép 2+2, 3+1 tại Mỹ, Đức, Anh.' },
        { q: 'Ngoài kinh doanh còn được học liên ngành nào khác không?', a: 'Chương trình có 6 học phần liên ngành gồm marketing quốc tế, quản trị bền vững, thương mại số và chiến lược thương hiệu—học hoàn toàn bằng tiếng Anh.' }
      ]
    },
    id: {
      role: 'Senior Manajemen Global',
      tag: 'Situasi: Gedung Francis R. 108 · Konsultasi Gelar Ganda',
      greeting: 'Halo, aku Marco dari Manajemen Global (IBAP). Baru selesai rapat proyek bahasa Inggris di R. 108—mau tahu soal gelar ganda atau kuliah ke luar negeri?',
      choices: [
        { q: 'Apa benar semua mahasiswa wajib kuliah 1 tahun di luar negeri?', a: 'Benar! Syarat lulus mencakup 1 tahun studi di universitas non-Mandarin—bisa lewat pertukaran pelajar atau gelar ganda 2+2 / 3+1 di AS, Jerman, dan Inggris.' },
        { q: 'Selain bisnis, bidang lintas disiplin apa saja yang tersedia?', a: 'Ada 6 modul lintas disiplin termasuk pemasaran global, manajemen berkelanjutan, bisnis digital, dan strategi merek dalam kelas kecil berbahasa Inggris.' }
      ]
    }
  },
  Pixel: {
    color: '#c9943e', voice: 'chirpy',
    zh: {
      role: '智慧媒體創作者',
      tag: '情境：方濟樓 106 室・影音與 AI 專題現場',
      greeting: '哈囉！我是智慧媒體（IMITA）的 Pixel，剛剛才拍完校園短片！想聽聽中部唯一媒體全英語學程平常都在做什麼嗎？',
      choices: [
        { q: '平常怎麼跟外籍生一起做媒體專題？', a: '我們採小班與外籍生共學，從分鏡腳本、數位影音創作到社群整合行銷都一起腦力激盪，簡報跟討論全用英文，很有跨國團隊感！' },
        { q: '也會學到 AI 大數據跟物聯網嗎？', a: '會喔！課程橫跨新媒體創作、人工智慧與大數據分析、資訊視覺化與物聯網設計應用，畢業前還能選交換、雙聯或企業實習一學期。' }
      ]
    },
    en: {
      role: 'Smart Media Creator',
      tag: 'Scene: St. Francis Hall Rm. 106 · Video & AI Studio',
      greeting: 'Hey! I’m Pixel from Smart Media (IMITA)—just finished filming a campus reel! Want to hear what Central Taiwan’s only all-English media program actually does?',
      choices: [
        { q: 'How do you collaborate with international students on media projects?', a: 'In small multicultural studios! We brainstorm storyboards, shoot digital videos, and pitch social campaigns completely in English—just like a real global agency.' },
        { q: 'Do we also learn AI, big data, and IoT?', a: 'Definitely! Courses span new media storytelling, AI & big data analytics, data visualization, and IoT design—plus an exchange, dual degree, or semester-long internship.' }
      ]
    },
    ja: {
      role: 'スマートメディア制作者',
      tag: 'シーン：方済楼 106号室・映像＆AIスタジオ',
      greeting: 'やあ！スマートメディア（IMITA）のPixelだよ、さっきキャンパス動画を撮り終えたばかり！台湾中部唯一の英語メディア課程の毎日を聞いてみる？',
      choices: [
        { q: '留学生とは普段どうやって制作プロジェクトを進めますか？', a: '少人数クラスで絵コンテ、映像撮影、SNSキャンペーン企画まで全て英語でブレストして発表するので、国際制作チームそのものです！' },
        { q: 'AIやビッグデータ、IoTも学べますか？', a: 'もちろん！新メディア制作に加え、AI・ビッグデータ分析、情報可視化、IoTデザインまで横断し、卒業前に交換留学や企業インターンも選べます。' }
      ]
    },
    ko: {
      role: '스마트미디어 크리에이터',
      tag: '상황: 프란치스코관 106호 · 영상·AI 스튜디오',
      greeting: '안녕! 스마트미디어(IMITA) 전공 Pixel이야, 방금 캠퍼스 숏폼 촬영을 마쳤어! 대만 중부 유일의 영어 미디어 전공에서 뭘 하는지 들어볼래?',
      choices: [
        { q: '유학생 친구들과 미디어 프로젝트는 어떻게 협업하나요?', a: '소규모 팀으로 스토리보드부터 영상 제작, SNS 마케팅까지 전부 영어로 회의하고 발표해서 글로벌 제작사 같은 분위기예요!' },
        { q: 'AI, 빅데이터, IoT도 함께 배우나요?', a: '네! 뉴미디어 제작, AI·빅데이터 분석, 데이터 시각화, IoT 디자인까지 배우고 졸업 전 교환학생·복수학위 또는 기업 인턴십을 선택할 수 있어요.' }
      ]
    },
    vi: {
      role: 'Nhà sáng tạo IMITA',
      tag: 'Bối cảnh: Phòng 106 Tòa Francis · Xưởng Phim & AI',
      greeting: 'Chào bạn! Mình là Pixel ngành Truyền thông Thông minh (IMITA), vừa quay xong clip trường! Bạn muốn nghe bọn mình học gì mỗi ngày không?',
      choices: [
        { q: 'Thường ngày làm dự án truyền thông cùng sinh viên quốc tế thế nào?', a: 'Lớp học quy mô nhỏ đa quốc tịch—từ lên kịch bản, quay dựng phim số đến chiến dịch mạng xã hội đều thảo luận và thuyết trình hoàn toàn bằng tiếng Anh!' },
        { q: 'Có học thêm về AI, dữ liệu lớn và IoT không?', a: 'Có chứ! Chương trình kết hợp sáng tạo truyền thông mới, phân tích AI & Big Data, trực quan hóa thông tin và thiết kế IoT, kèm kỳ trao đổi hoặc thực tập doanh nghiệp.' }
      ]
    },
    id: {
      role: 'Kreator Media Cerdas',
      tag: 'Situasi: Gedung Francis R. 106 · Studio Video & AI',
      greeting: 'Halo! Aku Pixel dari Media Cerdas (IMITA), baru selesai syuting video kampus! Mau tahu keseharian program media full-English satu-satunya di Taiwan Tengah?',
      choices: [
        { q: 'Bagaimana cara kolaborasi proyek media dengan mahasiswa asing?', a: 'Di kelas kecil multikultural! Mulai dari storyboard, produksi video, sampai kampanye media sosial semuanya didiskusikan dan dipresentasikan dalam bahasa Inggris.' },
        { q: 'Apakah belajar AI, big data, dan IoT juga?', a: 'Tentu! Mata kuliah mencakup produksi media baru, AI & analitik big data, visualisasi data, serta desain IoT—plus pilihan pertukaran atau magang industri satu semester.' }
      ]
    }
  },
  Iris: {
    color: '#45688a', voice: 'gentle',
    zh: {
      role: 'GMET 碩士研究員',
      tag: '情境：方濟樓 210 室・GMET 教育科技實驗室',
      greeting: '你好，我是教育科技碩士（GMET）的 Iris。我們實驗室就在方濟樓 210 室，歡迎聊聊數位學習與 AI 教育研究。',
      choices: [
        { q: 'GMET 跟一般傳統教育所有什麼不同？', a: 'GMET 打破教育與資訊科系藩籬，聚焦 AI 學習環境、電腦輔助語言學習（CALL）、數位學習設計與學習科學，且同時招收本地生與國際研究生共學。' },
        { q: '非資訊本科背景也能申請 GMET 嗎？', a: '可以！只要對語言教學、數位教材設計或教育科技有熱忱，審查會看重歷年成績、自傳、研究計畫與面試表現。' }
      ]
    },
    en: {
      role: 'GMET Master’s Researcher',
      tag: 'Scene: St. Francis Hall Rm. 210 · EdTech Research Lab',
      greeting: 'Hello, I’m Iris from the Master’s in Educational Technology (GMET). Our lab is right here in Rm. 210—let’s talk AI learning and digital pedagogy.',
      choices: [
        { q: 'How is GMET different from traditional education master’s programs?', a: 'GMET bridges education and computing—focusing on AI-assisted learning environments, CALL, digital instructional design, and learning sciences with both local and international cohorts.' },
        { q: 'Can non-CS majors apply to GMET?', a: 'Yes! Anyone passionate about language teaching, digital curricula, or EdTech is welcome. Admissions weigh your transcripts, statement of purpose, research proposal, and interview.' }
      ]
    },
    ja: {
      role: 'GMET 教育工学修士研究員',
      tag: 'シーン：方済楼 210号室・教育工学ラボ',
      greeting: 'こんにちは、教育工学修士（GMET）のIrisです。研究室は方済楼210号室にあります。AI教育やデジタル学習研究についてお話ししましょう。',
      choices: [
        { q: 'GMETは従来の教育学研究科とどう違いますか？', a: '教育と情報技術の壁を越え、AI学習環境、CALL（コンピュータ支援語学学習）、デジタル教材設計、学習科学を留学生と共に探究する実践的プログラムです。' },
        { q: '情報系以外の出身でも出願できますか？', a: 'もちろんです！語学教育やデジタル教材開発に意欲があれば歓迎され、成績・志望書・研究計画・面接を総合評価します。' }
      ]
    },
    ko: {
      role: 'GMET 교육공학 석사연구원',
      tag: '상황: 프란치스코관 210호 · 에듀테크 연구실',
      greeting: '안녕하세요, 교육공학 석사과정(GMET)의 Iris입니다. 저희 연구실은 210호에 있어요. AI 학습과 디지털 교육 연구에 대해 이야기해 볼까요?',
      choices: [
        { q: 'GMET은 일반 교육대학원과 무엇이 다른가요?', a: '교육과 IT의 경계를 넘어 AI 학습환경, 컴퓨터 보조 언어학습(CALL), 디지털 교수설계, 학습과학을 국내외 대학원생이 함께 연구합니다.' },
        { q: '컴퓨터 비전공자도 지원할 수 있나요?', a: '네! 언어 교육이나 디지털 콘텐츠·에듀테크에 열정이 있다면 환영하며, 학부 성적, 자기소개서, 연구계획서와 면접을 종합 평가합니다.' }
      ]
    },
    vi: {
      role: 'Nghiên cứu viên Thạc sĩ GMET',
      tag: 'Bối cảnh: Phòng 210 Tòa Francis · Lab Công nghệ Giáo dục',
      greeting: 'Chào bạn, mình là Iris thuộc chương trình Thạc sĩ Công nghệ Giáo dục (GMET). Phòng lab ở phòng 210—cùng trao đổi về học tập số và AI nhé!',
      choices: [
        { q: 'GMET khác gì với cao học giáo dục truyền thống?', a: 'GMET kết nối giáo dục và công nghệ thông tin—tập trung vào môi trường học tập AI, CALL, thiết kế học liệu số và khoa học học tập cùng học viên quốc tế.' },
        { q: 'Không học ngành CNTT có đăng ký GMET được không?', a: 'Được nhé! Chỉ cần bạn đam mê giảng dạy ngôn ngữ, học liệu số hoặc EdTech—hội đồng xét bảng điểm, kế hoạch nghiên cứu và phỏng vấn.' }
      ]
    },
    id: {
      role: 'Peneliti Magister GMET',
      tag: 'Situasi: Gedung Francis R. 210 · Lab Teknologi Pendidikan',
      greeting: 'Halo, aku Iris dari Magister Teknologi Pendidikan (GMET). Lab kami di R. 210—mari ngobrol soal pembelajaran digital dan AI pendidikan.',
      choices: [
        { q: 'Apa bedanya GMET dengan program magister pendidikan biasa?', a: 'GMET memadukan pendidikan dan teknologi—fokus pada lingkungan belajar AI, CALL, desain pembelajaran digital, dan ilmu pembelajaran bersama mahasiswa lokal & internasional.' },
        { q: 'Apakah lulusan non-IT bisa mendaftar GMET?', a: 'Bisa! Selama punya minat di pengajaran bahasa, materi digital, atau EdTech. Seleksi menilai transkrip, esai, proposal riset, dan wawancara.' }
      ]
    }
  },
  Leo: {
    color: '#214a46', voice: 'deep',
    zh: {
      role: '411 遊留學領航員',
      tag: '情境：411 燈塔港・海外交換行前說明',
      greeting: '歡迎來到 411 燈塔港！我是領航員 Leo。靜宜最招牌的「411 遊留學」與 ISEP 交換網，你想先了解哪一塊？',
      choices: [
        { q: '411 與 ISEP 交換學費會不會很貴？', a: '透過靜宜 411 與 ISEP 國際交換網絡，交換期間可繳交靜宜母校相關費用，並搭配教育部學海飛颺／惜珠／築夢獎學金，大幅減輕出國負擔。' },
        { q: '如果先想短期體驗，有海外見習團嗎？', a: '有的！例如 2025 年就有泰國曼谷與清邁兩週產業暨社區見習團，實地走訪跨國機構與社區，非常適合作為第一次海外移動的起點。' }
      ]
    },
    en: {
      role: '411 Study Abroad Navigator',
      tag: 'Scene: 411 Lighthouse Harbor · Pre-Departure Briefing',
      greeting: 'Welcome to 411 Lighthouse Harbor! I’m Leo. Curious about Providence University’s signature 411 Study Abroad or the global ISEP network?',
      choices: [
        { q: 'Is studying abroad through 411 & ISEP expensive?', a: 'Through 411 and ISEP, you pay Providence University’s tuition rate while studying overseas—and you can apply for Taiwan MOE scholarships to further lighten the cost.' },
        { q: 'Are there short-term international trips to try first?', a: 'Yes! For example, our two-week Thailand (Bangkok & Chiang Mai) industry and community field study is a great first step before a full-year exchange.' }
      ]
    },
    ja: {
      role: '411 留学ナビゲーター',
      tag: 'シーン：411灯台港・海外交換留学ガイダンス',
      greeting: '411灯台港へようこそ！ナビゲーターのLeoです。静宜大学名物の「411留学」やISEP国際交換ネットワーク、どこから知りたいですか？',
      choices: [
        { q: '411やISEPの交換留学は学費が高くなりませんか？', a: '411やISEP経由なら静宜大学の学費水準で海外協定校に留学でき、台湾教育部の留学奨学金も併用できるので経済的負担を大きく抑えられます。' },
        { q: 'まずは短期の海外研修プログラムもありますか？', a: 'はい！タイ（バンコク・チェンマイ）2週間の産業・地域フィールド研修などがあり、初めての海外経験にぴったりです。' }
      ]
    },
    ko: {
      role: '411 해외연수 내비게이터',
      tag: '상황: 411 등대항 · 해외 교환학생 설명회',
      greeting: '411 등대항에 오신 걸 환영합니다! 내비게이터 Leo예요. 정이대의 대표 제도인 "411 해외연수"와 ISEP 교환 네트워크 중 무엇이 궁금하세요?',
      choices: [
        { q: '411이나 ISEP 교환학생은 등록금이 많이 비싼가요?', a: '411 및 ISEP 네트워크를 이용하면 본교 등록금 수준으로 해외 대학에서 수학할 수 있고, 대만 교육부 해외연수 장학금도 지원할 수 있어 부담이 크게 줄어요.' },
        { q: '먼저 단기로 체험할 수 있는 해외 견학도 있나요?', a: '네! 태국 방콕·치앙마이 2주 산업·커뮤니티 현장 견학단 같은 단기 프로그램이 있어 첫 해외 경험으로 아주 좋아요.' }
      ]
    },
    vi: {
      role: 'Người dẫn đường Du học 411',
      tag: 'Bối cảnh: Cảng Hải đăng 411 · Hướng dẫn Trao đổi Quốc tế',
      greeting: 'Chào mừng đến Cảng Hải đăng 411! Mình là Leo. Bạn muốn tìm hiểu phần nào về chương trình Du học 411 và mạng lưới ISEP trứ danh của trường?',
      choices: [
        { q: 'Học phí đi trao đổi qua 411 và ISEP có đắt không?', a: 'Qua 411 và ISEP, bạn chỉ đóng mức học phí tại trường Tịnh Nghi khi học ở nước ngoài, lại có thể xin thêm học bổng Bộ Giáo dục để giảm đáng kể chi phí.' },
        { q: 'Có chuyến trải nghiệm ngắn hạn ở nước ngoài không?', a: 'Có nhé! Ví dụ đoàn kiến tập 2 tuần tại Bangkok & Chiang Mai (Thái Lan) giúp bạn tham quan doanh nghiệp và cộng đồng trước khi đi trao đổi dài hạn.' }
      ]
    },
    id: {
      role: 'Navigator Studi 411',
      tag: 'Situasi: Pelabuhan Mercusuar 411 · Briefing Pertukaran',
      greeting: 'Selamat datang di Pelabuhan 411! Aku Leo. Mau tahu lebih dulu tentang program unggulan 411 Study Abroad atau jaringan pertukaran ISEP?',
      choices: [
        { q: 'Apakah biaya kuliah pertukaran 411 dan ISEP mahal?', a: 'Melalui 411 dan ISEP, kamu tetap membayar biaya kuliah setara PU saat belajar di luar negeri, ditambah peluang beasiswa Kementerian Pendidikan Taiwan.' },
        { q: 'Apakah ada program kunjungan luar negeri jangka pendek dulu?', a: 'Ada! Misalnya kunjungan industri & komunitas 2 minggu di Bangkok dan Chiang Mai, Thailand—cocok sebagai langkah pertama mobilitas internasional.' }
      ]
    }
  },
  'Nova-Bot': {
    color: '#23594d', voice: 'robot',
    zh: {
      role: '智慧教室 AI 助教',
      tag: '情境：方濟樓智慧教室・VR / AR 體驗站',
      greeting: '嗶嗶！我是方濟樓智慧教室 AI 助教 Nova-Bot！今天要體驗 VR 沉浸教室還是 AR 雙語眼鏡呢？',
      choices: [
        { q: '高中生參訪可以實際體驗 VR 課程嗎？', a: '當然可以！國際學院定期開放高中團體參訪體驗 VR 教學演示與數位專題成果展，讓同學親手操作教育科技工具。' },
        { q: '智慧教室裡還有哪些前沿教學設備？', a: '除了 VR 頭戴裝置與 AR 雙語教學眼鏡，還配備互動平板智慧教室，並定期舉辦全球 AI 數位趨勢論壇與物聯網實作。' }
      ]
    },
    en: {
      role: 'Smart Classroom AI TA',
      tag: 'Scene: St. Francis Smart Lab · VR / AR Demo Station',
      greeting: 'Beep boop! I’m Nova-Bot, your AI teaching assistant! Ready to try our VR immersive classroom or AR bilingual glasses today?',
      choices: [
        { q: 'Can visiting high school groups try out the VR classes?', a: 'Absolutely! We regularly host high school visits with hands-on VR teaching demos and interactive digital project showcases.' },
        { q: 'What other EdTech gear is inside the smart classroom?', a: 'Alongside VR headsets and AR bilingual smart glasses, we have interactive tablet pods, IoT prototyping kits, and global AI trend forums.' }
      ]
    },
    ja: {
      role: 'スマート教室 AIアシスタント',
      tag: 'シーン：方済楼スマート教室・VR/AR体験ステーション',
      greeting: 'ピピッ！方済楼スマート教室のAIアシスタント、Nova-Botです！今日はVR没入授業とARバイリンガル眼鏡、どちらを体験しますか？',
      choices: [
        { q: '高校生のキャンパス見学でもVR授業を体験できますか？', a: 'もちろんです！高校団体向けにVR模擬授業やデジタル作品展示の体験会を定期開催しています。' },
        { q: 'ほかにもどんな最新機材がありますか？', a: 'VRゴーグルやARバイリンガル眼鏡のほか、インタラクティブ・タブレット教室やIoT実習機材、グローバルAIトレンドフォーラムも充実しています。' }
      ]
    },
    ko: {
      role: '스마트강의실 AI 조교',
      tag: '상황: 프란치스코관 스마트랩 · VR/AR 체험존',
      greeting: '삐빅! 스마트강의실 AI 조교 Nova-Bot입니다! 오늘은 VR 몰입 교실과 AR 이중언어 스마트글래스 중 어떤 걸 체험해 볼까요?',
      choices: [
        { q: '고등학생 캠퍼스 견학 때도 VR 수업을 체험할 수 있나요?', a: '물론이죠! 고교 단체 방문 시 VR 수업 시연과 디지털 프로젝트 전시를 직접 조작해 볼 수 있는 체험 프로그램을 정기 운영합니다.' },
        { q: '스마트강의실에는 또 어떤 첨단 장비가 있나요?', a: 'VR 헤드셋과 AR 이중언어 글래스 외에도 인터랙티브 태블릿 강의실, IoT 실습 키트, 글로벌 AI 트렌드 포럼이 마련되어 있습니다.' }
      ]
    },
    vi: {
      role: 'Trợ giảng AI Lớp thông minh',
      tag: 'Bối cảnh: Phòng Lab Thông minh Tòa Francis · Trạm VR / AR',
      greeting: 'Bíp bíp! Mình là trợ giảng AI Nova-Bot! Hôm nay bạn muốn trải nghiệm lớp học VR thực tế ảo hay kính song ngữ AR nào?',
      choices: [
        { q: 'Học sinh THPT đến tham quan có được thử lớp VR không?', a: 'Chắc chắn rồi! Học viện thường xuyên đón các đoàn THPT trải nghiệm trực tiếp thiết bị VR và triển lãm dự án số.' },
        { q: 'Trong lớp học thông minh còn có thiết bị hiện đại nào nữa?', a: 'Ngoài kính VR và kính song ngữ AR, còn có hệ thống máy tính bảng tương tác, thực hành IoT và diễn đàn xu hướng AI toàn cầu.' }
      ]
    },
    id: {
      role: 'Asisten AI Kelas Cerdas',
      tag: 'Situasi: Lab Cerdas Gedung Francis · Stasiun Demo VR / AR',
      greeting: 'Bip bip! Aku Nova-Bot, asisten AI kelas cerdas! Hari ini mau coba kelas imersif VR atau kacamata bilingual AR?',
      choices: [
        { q: 'Apakah rombongan siswa SMA bisa langsung mencoba kelas VR?', a: 'Tentu saja! Fakultas rutin menerima kunjungan SMA untuk mencoba langsung demo pengajaran VR dan pameran proyek digital.' },
        { q: 'Peralatan canggih apa lagi yang ada di kelas cerdas?', a: 'Selain headset VR dan kacamata bilingual AR, tersedia kelas tablet interaktif, kit praktik IoT, serta forum tren AI global.' }
      ]
    }
  },
  Ray: {
    color: '#24564b', voice: 'warm',
    zh: {
      role: '方濟樓校園導覽員',
      tag: '情境：方濟樓一樓大廳・校園導覽站',
      greeting: '歡迎來到靜宜國際學院方濟樓！我是校園導覽員 Ray，這棟紅磚圓塔建築就是所有全英語學程的起點。',
      choices: [
        { q: '國際學院辦公室跟各學程都在方濟樓嗎？', a: '都在這裡！學院辦公室在 107 室，智慧媒體在 106 室，寰宇管理與 GMBA 在 108 室，寰宇外語與 GMET 在 210 室。' },
        { q: '有哪些影片可以先快速認識學院？', a: '你可以直接點廣場右邊的「3D 影音看板」或底部「影音 33」，裡面整理了 33 支官方訪談、ColleGo! 與 411 嘉年華影片！' }
      ]
    },
    en: {
      role: 'St. Francis Hall Guide',
      tag: 'Scene: St. Francis Hall Lobby · Campus Tour Desk',
      greeting: 'Welcome to St. Francis Hall, home of PU International College! I’m Ray—this red-brick landmark with its round tower is where all our English-taught programs begin.',
      choices: [
        { q: 'Are all department offices inside St. Francis Hall?', a: 'Right here under one roof! College Office is in Rm. 107, Smart Media in Rm. 106, Global Management & GMBA in Rm. 108, and Foreign Lang. Ed. & GMET in Rm. 210.' },
        { q: 'Where can I watch videos to get a quick feel for the college?', a: 'Click the 3D Video Billboard on the plaza or the "Videos" button below—we’ve curated 33 official interviews, ColleGo! clips, and 411 Carnival highlights!' }
      ]
    },
    ja: {
      role: '方済楼キャンパスガイド',
      tag: 'シーン：方済楼1階ロビー・キャンパス案内所',
      greeting: '静宜大学国際学院・方済楼へようこそ！ガイドのRayです。この赤レンガと円塔の建物がすべての英語学位課程の拠点です。',
      choices: [
        { q: '国際学院と各学科の事務室はすべて方済楼にありますか？', a: 'はい！学院事務室は107号室、スマートメディアは106号室、グローバル経営＆GMBAは108号室、外国語教育＆GMETは210号室です。' },
        { q: '学院の雰囲気を手早く知れる動画はありますか？', a: '広場右手の「3D動画ボード」か下の「動画」ボタンから、公式インタビューや411イベント動画33本をすぐ視聴できます！' }
      ]
    },
    ko: {
      role: '프란치스코관 캠퍼스 가이드',
      tag: '상황: 프란치스코관 1층 로비 · 캠퍼스 투어',
      greeting: '정이대 국제대학 프란치스코관에 오신 걸 환영합니다! 가이드 Ray예요. 이 붉은 벽돌 원형 탑 건물이 모든 영어 전공의 출발점입니다.',
      choices: [
        { q: '국제대학과 각 학과 사무실이 모두 프란치스코관에 있나요?', a: '네! 대학 행정실은 107호, 스마트미디어는 106호, 글로벌경영·GMBA는 108호, 외국어교육·GMET은 210호에 모여 있어요.' },
        { q: '단과대학 분위기를 빠르게 볼 수 있는 영상이 있나요?', a: '광장 오른쪽 3D 영상 보드나 아래 "영상" 버튼을 누르면 공식 인터뷰와 411 페스티벌 영상 33편을 바로 볼 수 있어요!' }
      ]
    },
    vi: {
      role: 'Hướng dẫn viên Tòa Francis',
      tag: 'Bối cảnh: Sảnh Tòa Francis · Trạm Tham quan',
      greeting: 'Chào mừng đến Tòa Francis—ngôi nhà của Học viện Quốc tế ĐH Tịnh Nghi! Mình là Ray, tòa nhà gạch đỏ tháp tròn này là nơi khởi đầu mọi chương trình tiếng Anh.',
      choices: [
        { q: 'Văn phòng Học viện và các ngành đều ở Tòa Francis à?', a: 'Đúng rồi! Văn phòng Học viện ở P.107, Truyền thông Thông minh P.106, Quản trị Toàn cầu & GMBA P.108, Giáo dục Ngoại ngữ & GMET P.210.' },
        { q: 'Có video nào giúp tìm hiểu nhanh về Học viện không?', a: 'Bạn nhấn vào Bảng Video 3D bên phải quảng trường hoặc nút "Video" bên dưới—có tới 33 video phỏng vấn chính thức và lễ hội 411!' }
      ]
    },
    id: {
      role: 'Pemandu Gedung Francis',
      tag: 'Situasi: Lobi Gedung Francis · Meja Tur Kampus',
      greeting: 'Selamat datang di Gedung Francis, rumah International College PU! Aku Ray—gedung bata merah bermenara bundar ini adalah pusat semua program berbahasa Inggris.',
      choices: [
        { q: 'Apakah kantor fakultas dan semua prodi ada di Gedung Francis?', a: 'Semuanya di sini! Kantor Fakultas di R.107, Media Cerdas R.106, Manajemen Global & GMBA R.108, dan Pendidikan Bahasa Asing & GMET R.210.' },
        { q: 'Di mana saya bisa menonton video profil fakultas?', a: 'Klik Papan Video 3D di sisi kanan plaza atau tombol "Video" di bawah—ada 33 video resmi wawancara mahasiswa dan karnaval 411!' }
      ]
    }
  },
  Lyra: {
    color: '#2d6491', voice: 'gentle',
    zh: {
      role: '寰宇外語教育學姊',
      tag: '情境：方濟樓 210 室・雙語與教育科技教室',
      greeting: '嗨！我是寰宇外語教育（116 學年度更名「教育科技與語言應用」）的 Lyra。想了解雙語教學怎麼結合 AI 與 VR 嗎？',
      choices: [
        { q: '我們學程畢業一定要考過 CEFR B2 嗎？', a: '是的，透過大一英檢自學平台、口語訓練與辯論統整課程，許多同學大一就順利通過 B2 門檻，影音牆裡也有學長姐的經驗訪談喔！' },
        { q: '為什麼 116 學年度會更名為教育科技與語言應用？', a: '因為課程早已跨足數位教材設計、AR 眼鏡雙語教學、VR 專題展與 AI 輔助語言學習，更名更能完整呈現我們的跨域特色。' }
      ]
    },
    en: {
      role: 'GFLEP Senior Student',
      tag: 'Scene: St. Francis Hall Rm. 210 · Bilingual EdTech Studio',
      greeting: 'Hi! I’m Lyra from Foreign Language Education (renaming to EdTech & Language Applications in 2027). Curious how we blend bilingual teaching with AI and VR?',
      choices: [
        { q: 'Is CEFR B2 required for graduation?', a: 'Yes! With freshman self-study platforms, speaking labs, and debate courses, many students pass B2 in their very first year—check out our alumni interviews in the video wall!' },
        { q: 'Why is the program renaming to EdTech & Language Applications?', a: 'Because our curriculum already integrates digital courseware, AR bilingual smart glasses, VR showcases, and AI-assisted language learning—the new name reflects who we really are.' }
      ]
    },
    ja: {
      role: '外国語教育 先輩',
      tag: 'シーン：方済楼 210号室・バイリンガル教育工学教室',
      greeting: 'こんにちは！外国語教育課程（116年度より「教育工学と言語応用」へ改称）のLyraです。バイリンガル教育とAI・VRの融合について聞いてみませんか？',
      choices: [
        { q: '卒業にはCEFR B2の取得が必須ですか？', a: 'はい！1年次の語学自習ツールやスピーキング・ディベート授業のおかげで、1年生でB2に合格する学生も多く、動画館に先輩インタビューもありますよ。' },
        { q: 'なぜ「教育工学と言語応用」へ名称変更されるのですか？', a: 'すでにデジタル教材開発、AR眼鏡バイリンガル指導、VR作品展、AI語学支援を幅広く扱っており、学びの実態をより的確に表すためです。' }
      ]
    },
    ko: {
      role: '외국어교육 선배',
      tag: '상황: 프란치스코관 210호 · 이중언어 에듀테크 교실',
      greeting: '안녕하세요! 외국어교육(116학년도 "교육공학 및 언어응용" 개칭) 전공 Lyra예요. 이중언어 교육에 AI와 VR이 어떻게 접목되는지 궁금하신가요?',
      choices: [
        { q: '졸업하려면 CEFR B2를 꼭 통과해야 하나요?', a: '네! 1학년 자습 플랫폼, 말하기·토론 수업 덕분에 1학년 때 B2를 통과하는 친구들이 많고, 영상관에 선배 합격 후기도 올라와 있어요.' },
        { q: '왜 교육공학 및 언어응용으로 학과명이 바뀌나요?', a: '이미 디지털 교재 설계, AR 글래스 이중언어 수업, VR 전시, AI 언어학습을 폭넓게 다루고 있어 융합 특성을 더 잘 담기 위해서예요.' }
      ]
    },
    vi: {
      role: 'Sinh viên năm cuối GFLEP',
      tag: 'Bối cảnh: Phòng 210 Tòa Francis · Lớp Song ngữ & EdTech',
      greeting: 'Chào bạn! Mình là Lyra ngành Giáo dục Ngoại ngữ (từ khóa 116 đổi tên thành Công nghệ Giáo dục & Ứng dụng Ngôn ngữ). Muốn xem cách kết hợp dạy song ngữ với AI & VR không?',
      choices: [
        { q: 'Tốt nghiệp có bắt buộc đạt chuẩn CEFR B2 không?', a: 'Có nhé! Nhờ nền tảng tự học năm nhất, lớp luyện nói và tranh biện, nhiều bạn đã đạt B2 ngay năm nhất—bạn xem phỏng vấn trên kênh Video nhé!' },
        { q: 'Vì sao ngành đổi tên thành Công nghệ Giáo dục & Ứng dụng Ngôn ngữ?', a: 'Vì chương trình đã tích hợp sâu thiết kế học liệu số, kính AR dạy song ngữ, triển lãm VR và AI hỗ trợ ngôn ngữ, tên mới phản ánh đúng thế mạnh liên ngành.' }
      ]
    },
    id: {
      role: 'Senior Pendidikan Bahasa',
      tag: 'Situasi: Gedung Francis R. 210 · Kelas Bilingual & EdTech',
      greeting: 'Hai! Aku Lyra dari Pendidikan Bahasa Asing (berganti nama menjadi EdTech & Aplikasi Bahasa). Mau tahu cara kami memadukan pengajaran bilingual dengan AI dan VR?',
      choices: [
        { q: 'Apakah wajib lulus CEFR B2 untuk wisuda?', a: 'Ya! Dengan platform belajar mandiri, kelas speaking, dan debat di tahun pertama, banyak mahasiswa lulus B2 sejak tahun pertama.' },
        { q: 'Mengapa nama program berubah menjadi EdTech & Aplikasi Bahasa?', a: 'Karena kurikulum kami sudah memadukan materi digital, kacamata AR bilingual, pameran VR, dan pembelajaran bahasa berbasis AI.' }
      ]
    }
  },
  Claire: {
    color: '#253c59', voice: 'deep',
    zh: {
      role: 'GMBA 研究生',
      tag: '情境：方濟樓 108 室・GMBA 跨國研討室',
      greeting: 'Hello! 我是 GMBA 寰宇管理碩士學程的 Claire。我們班上有來自歐美亞超過 15 個國家的同學，想了解雙聯或三聯碩士嗎？',
      choices: [
        { q: '法國 ESDES 雙聯碩士真的只要繳靜宜學費嗎？', a: '沒錯！每年有 5 個名額可赴法國里昂天主教大學 ESDES 攻讀雙聯碩士，僅需繳交靜宜學費，而且包含 6 個月歐洲跨國企業實習！' },
        { q: 'GMBA 還有英國雙聯或三聯學位嗎？', a: '有的，可申請英國 University of Essex（MSc Global Project Management）雙聯或三聯碩士，累積跨洲學歷與實務人脈。' }
      ]
    },
    en: {
      role: 'GMBA Master’s Student',
      tag: 'Scene: St. Francis Hall Rm. 108 · GMBA Seminar Room',
      greeting: 'Hello! I’m Claire from the Global MBA (GMBA). Our cohort brings together students from 15+ countries—interested in our dual or triple master’s degrees?',
      choices: [
        { q: 'Do we really pay only PU tuition for the ESDES France dual master’s?', a: 'Yes! Up to 5 students each year join ESDES Business School in Lyon, France at PU tuition rates—including a 6-month European corporate internship!' },
        { q: 'Is there also a UK dual or triple degree track?', a: 'Yes! You can apply for the University of Essex (MSc Global Project Management) dual or triple master’s to build cross-continental credentials and networks.' }
      ]
    },
    ja: {
      role: 'GMBA 修士課程学生',
      tag: 'シーン：方済楼 108号室・GMBA国際ゼミ室',
      greeting: 'こんにちは！GMBA（グローバル経営修士）のClaireです。クラスには15カ国以上の学生が集まっています。ダブル／トリプル修士に興味はありますか？',
      choices: [
        { q: 'フランスESDESとのダブル修士は本当に静宜大学の学費だけですか？', a: 'はい！毎年5名枠でフランス・リヨンのESDESへ静宜大学学費のみで留学でき、6ヶ月間の欧州企業インターンも含まれています！' },
        { q: 'イギリスのダブル・トリプル学位もありますか？', a: 'あります。英国エセックス大学（MSc Global Project Management）とのダブルまたはトリプル修士に出願でき、国際キャリアを広げられます。' }
      ]
    },
    ko: {
      role: 'GMBA 석사과정 학생',
      tag: '상황: 프란치스코관 108호 · GMBA 세미나실',
      greeting: 'Hello! GMBA 글로벌경영 석사과정 Claire입니다. 저희 반에는 15개국 이상에서 온 학생들이 함께 공부해요. 복수·삼중 석사과정이 궁금하신가요?',
      choices: [
        { q: '프랑스 ESDES 복수석사는 정말 정이대 등록금만 내나요?', a: '맞아요! 매년 5명 정원으로 프랑스 리옹 ESDES 경영대학 복수석사에 정이대 등록금으로 진학하며, 6개월 유럽 기업 인턴십도 포함돼요!' },
        { q: '영국 복수·삼중 석사 트랙도 있나요?', a: '네, 영국 에식스 대학교(MSc Global Project Management) 복수 또는 삼중 석사에 지원해 글로벌 학위와 네트워크를 쌓을 수 있어요.' }
      ]
    },
    vi: {
      role: 'Học viên Thạc sĩ GMBA',
      tag: 'Bối cảnh: Phòng 108 Tòa Francis · Phòng Hội thảo GMBA',
      greeting: 'Xin chào! Mình là Claire thuộc chương trình Thạc sĩ Quản trị Toàn cầu (GMBA). Lớp mình có học viên từ hơn 15 quốc gia—bạn muốn tìm hiểu bằng kép hay bằng ba không?',
      choices: [
        { q: 'Bằng kép ESDES Pháp có thật chỉ đóng học phí ĐH Tịnh Nghi không?', a: 'Đúng vậy! Mỗi năm có 5 suất học bằng kép tại ESDES (Lyon, Pháp) với mức học phí Tịnh Nghi, bao gồm 6 tháng thực tập tại doanh nghiệp châu Âu!' },
        { q: 'GMBA còn có bằng kép hoặc bằng ba tại Anh không?', a: 'Có nhé, bạn có thể đăng ký University of Essex (MSc Global Project Management) để sở hữu bằng cấp và mạng lưới liên châu lục.' }
      ]
    },
    id: {
      role: 'Mahasiswa Magister GMBA',
      tag: 'Situasi: Gedung Francis R. 108 · Ruang Seminar GMBA',
      greeting: 'Halo! Aku Claire dari program GMBA. Kelas kami terdiri dari mahasiswa asal 15+ negara—tertarik dengan gelar ganda atau gelar tiga?',
      choices: [
        { q: 'Apakah gelar ganda ESDES Prancis benar hanya bayar biaya kuliah PU?', a: 'Benar! Ada 5 kuota tiap tahun ke ESDES di Lyon, Prancis dengan biaya kuliah PU, sudah termasuk magang 6 bulan di perusahaan Eropa!' },
        { q: 'Apakah ada jalur gelar ganda atau tiga di Inggris juga?', a: 'Ada, kamu bisa mendaftar University of Essex (MSc Global Project Management) untuk meraih gelar lintas benua dan jejaring global.' }
      ]
    }
  },
  Mia: {
    color: '#8c3342', voice: 'chirpy',
    zh: {
      role: '國際志工隊長',
      tag: '情境：社會服務暖木館・海內外志工籌備營',
      greeting: '你好！我是國際志工隊長 Mia。靜宜把服務學習融入設計思考，從沙鹿在地社區到海外志工隊都能把外語派上用場！',
      choices: [
        { q: '海外志工隊通常會前往哪些地方服務？', a: '我們曾組隊前往泰國北部與菲律賓巴科羅等地，進行雙語教學陪伴、文化交流與社區服務，是很難忘的成長經歷。' },
        { q: '在臺中本地也有社區服務機會嗎？', a: '有！「大手牽小手」等計畫會帶領學童進行英語繪本與多元文化體驗，讓外語學習更有溫度。' }
      ]
    },
    en: {
      role: 'International Volunteer Lead',
      tag: 'Scene: Service Learning Lodge · Volunteer Prep Camp',
      greeting: 'Hi! I’m Mia, International Volunteer Team Lead. At PU, we pair design thinking with service learning—putting your languages to work from Shalu to overseas communities!',
      choices: [
        { q: 'Where do overseas volunteer teams usually travel?', a: 'Our teams have served in Northern Thailand and Bacolod, Philippines—leading bilingual workshops, cultural exchanges, and community projects.' },
        { q: 'Are there local community service projects in Taichung too?', a: 'Yes! Programs like "Big Hands, Little Hands" bring English picture books and multicultural activities to local elementary students.' }
      ]
    },
    ja: {
      role: '国際ボランティア隊長',
      tag: 'シーン：社会奉仕ロッジ・海外ボランティア準備会',
      greeting: 'こんにちは！国際ボランティア隊長のMiaです。静宜大学ではデザイン思考と社会奉仕を組み合わせ、地元から海外まで語学力を活かしています！',
      choices: [
        { q: '海外ボランティアはどの地域へ行くことが多いですか？', a: 'タイ北部やフィリピン・バコロドなどへ派遣され、バイリンガル学習支援や文化交流、地域活動を行ってきました。' },
        { q: '台中エリアでの地域ボランティアもありますか？', a: 'はい！地元の小学生と英語絵本や多文化体験を楽しむ「大手牽小手」などのプロジェクトが人気です。' }
      ]
    },
    ko: {
      role: '국제봉사단 팀장',
      tag: '상황: 사회봉사 라운지 · 해외봉사 준비캠프',
      greeting: '안녕하세요! 국제봉사단 팀장 Mia입니다. 정이대는 디자인 싱킹과 봉사학습을 결합해 지역사회부터 해외 봉사까지 외국어를 실천에 옮겨요!',
      choices: [
        { q: '해외봉사단은 주로 어느 지역으로 가나요?', a: '태국 북부와 필리핀 바콜로드 등에 파견되어 이중언어 교육, 문화 교류, 지역사회 봉사 활동을 펼쳐 왔습니다.' },
        { q: '타이중 지역 내 봉사활동 기회도 있나요?', a: '네! 지역 초등학생들과 영어 그림책·다문화 체험을 함께하는 멘토링 프로그램으로 따뜻한 경험을 쌓을 수 있어요.' }
      ]
    },
    vi: {
      role: 'Đội trưởng Tình nguyện Quốc tế',
      tag: 'Bối cảnh: Nhà Gỗ Phục vụ Cộng đồng · Trại Tình nguyện',
      greeting: 'Chào bạn! Mình là Mia, Đội trưởng Tình nguyện Quốc tế. ĐH Tịnh Nghi kết hợp tư duy thiết kế với phục vụ cộng đồng từ địa phương đến quốc tế!',
      choices: [
        { q: 'Đội tình nguyện quốc tế thường đi phục vụ ở đâu?', a: 'Bọn mình từng đến miền Bắc Thái Lan và Bacolod (Philippines) để giảng dạy song ngữ, giao lưu văn hóa và hỗ trợ cộng đồng.' },
        { q: 'Ngay tại Đài Trung có hoạt động cộng đồng nào không?', a: 'Có nhé! Chương trình kết nối sinh viên với học sinh tiểu học qua sách tranh tiếng Anh và trải nghiệm đa văn hóa rất ấm áp.' }
      ]
    },
    id: {
      role: 'Ketua Relawan Internasional',
      tag: 'Situasi: Pondok Pengabdian Sosial · Kamp Relawan',
      greeting: 'Halo! Aku Mia, Ketua Tim Relawan Internasional. Di PU, kami memadukan design thinking dengan pengabdian masyarakat lokal hingga luar negeri!',
      choices: [
        { q: 'Ke mana saja tim relawan internasional biasanya berangkat?', a: 'Kami pernah bertugas ke Thailand Utara dan Bacolod, Filipina untuk mengajar bilingual, pertukaran budaya, dan proyek komunitas.' },
        { q: 'Apakah ada kegiatan sosial lokal di Taichung juga?', a: 'Ada! Program pendampingan siswa SD lokal lewat buku cerita bahasa Inggris dan pengenalan multikultural selalu seru diikuti.' }
      ]
    }
  },
  Ethan: {
    color: '#1f5946', voice: 'deep',
    zh: {
      role: '英語角外師助教',
      tag: '情境：外語教學中心（FLC）・英語角咖啡座',
      greeting: 'Welcome to English Corner! 我是外語教學中心助教 Ethan。想把英文口說練順或準備多益、雅思嗎？',
      choices: [
        { q: '英語角需要另外付費或程度很好才能參加嗎？', a: '完全免費且歡迎各種程度的同學！每週有 7 位中外籍老師輪流帶主題聊天，氣氛很輕鬆，開口幾次就不怕講英文了。' },
        { q: '學校內就能考英檢證照嗎？', a: '可以！FLC 定期舉辦 TOEIC、IELTS、Aptis 與劍橋領思校園考，還有英檢加強班與獎勵金，並輔導英國 City & Guilds 國際證照。' }
      ]
    },
    en: {
      role: 'English Corner Instructor TA',
      tag: 'Scene: Foreign Language Center (FLC) · English Corner Café',
      greeting: 'Welcome to English Corner! I’m Ethan from the Foreign Language Center. Looking to build speaking confidence or prep for TOEIC and IELTS?',
      choices: [
        { q: 'Is English Corner free, and do I need advanced English to join?', a: '100% free and open to every level! Seven local and international teachers host fun weekly topic chats—a relaxed space to start speaking comfortably.' },
        { q: 'Can we take official English proficiency exams right on campus?', a: 'Yes! FLC hosts on-campus TOEIC, IELTS, Aptis, and Linguaskill tests, offers prep workshops and incentives, and guides UK City & Guilds certifications.' }
      ]
    },
    ja: {
      role: 'イングリッシュコーナー講師TA',
      tag: 'シーン：外国語教育センター（FLC）・イングリッシュコーナー',
      greeting: 'Welcome to English Corner! FLCアシスタントのEthanです。英会話力アップやTOEIC・IELTS対策をお手伝いしますよ！',
      choices: [
        { q: 'イングリッシュコーナーは有料ですか？初心者でも参加できますか？', a: '完全無料でどのレベルでも大歓迎！毎週7名の内外講師が気軽にテーマトークを開くので、楽しく話す自信がつきます。' },
        { q: '学内で英語資格試験を受けることもできますか？', a: 'はい！TOEIC、IELTS、Aptis、Linguaskillの学内試験や対策講座、奨励金制度、英国City & Guilds資格支援まで整っています。' }
      ]
    },
    ko: {
      role: '잉글리시 코너 강사 조교',
      tag: '상황: 외국어교육센터(FLC) · 잉글리시 코너 카페',
      greeting: 'Welcome to English Corner! 외국어교육센터 조교 Ethan입니다. 영어 회화 실력을 키우거나 토익·아이엘츠를 준비하고 싶으신가요?',
      choices: [
        { q: '잉글리시 코너는 유료인가요? 초보자도 참여할 수 있나요?', a: '완전 무료이며 모든 수준을 환영해요! 매주 7명의 교수진이 편안한 주제로 대화를 이끌어 금방 영어로 말문이 트입니다.' },
        { q: '교내에서 바로 공인 영어시험을 볼 수 있나요?', a: '네! FLC에서 TOEIC, IELTS, Aptis, 링구아스킬 교내 시험과 강화반·장학 혜택을 운영하며 영국 City & Guilds 자격증도 지도합니다.' }
      ]
    },
    vi: {
      role: 'Trợ giảng English Corner',
      tag: 'Bối cảnh: Trung tâm Ngoại ngữ (FLC) · Quán Café English Corner',
      greeting: 'Welcome to English Corner! Mình là Ethan thuộc Trung tâm Ngoại ngữ (FLC). Bạn muốn luyện phản xạ giao tiếp hay ôn thi TOEIC, IELTS nào?',
      choices: [
        { q: 'English Corner có mất phí hay yêu cầu trình độ cao không?', a: 'Hoàn toàn miễn phí và chào đón mọi trình độ! Hàng tuần có 7 giảng viên bản ngữ & Đài Loan dẫn dắt trò chuyện rất thoải mái.' },
        { q: 'Có thể thi chứng chỉ tiếng Anh ngay tại trường không?', a: 'Được chứ! FLC tổ chức thi TOEIC, IELTS, Aptis, Linguaskill ngay trong trường, có lớp ôn luyện, thưởng điểm và hướng dẫn chứng chỉ City & Guilds Anh Quốc.' }
      ]
    },
    id: {
      role: 'Asisten English Corner',
      tag: 'Situasi: Pusat Bahasa Asing (FLC) · Kafe English Corner',
      greeting: 'Welcome to English Corner! Aku Ethan dari FLC. Ingin melancarkan speaking atau persiapan TOEIC dan IELTS?',
      choices: [
        { q: 'Apakah English Corner berbayar atau harus sudah mahir dulu?', a: 'Gratis sepenuhnya dan terbuka untuk semua level! Setiap minggu ada 7 pengajar lokal & asing yang memandu obrolan santai.' },
        { q: 'Apakah bisa ikut ujian sertifikasi bahasa Inggris di kampus?', a: 'Bisa! FLC rutin menggelar tes TOEIC, IELTS, Aptis, dan Linguaskill di kampus, lengkap dengan kelas persiapan, insentif, dan bimbingan sertifikasi City & Guilds UK.' }
      ]
    }
  }
};

export const ANIMALS_I18N = {
  squirrel: {
    zh: { name: '松鼠', line: '吱吱！這座島的商業提案好精彩，分你一顆橡果加油！' },
    en: { name: 'Squirrel', line: 'Chirp! The business pitches on this island are inspiring—here’s an acorn for good luck!' },
    ja: { name: 'リス', line: 'チチッ！この島のビジネス発表すごいね、応援にドングリをあげるよ！' },
    ko: { name: '다람쥐', line: '찍찍! 이 섬의 비즈니스 발표가 정말 멋져요, 응원 도토리 하나 드릴게요!' },
    vi: { name: 'Sóc nâu', line: 'Chít chít! Bài thuyết trình kinh doanh ở đảo này hay quá, tặng bạn quả sồi may mắn nè!' },
    id: { name: 'Tupai', line: 'Cicit! Presentasi bisnis di pulau ini keren sekali—ini biji ek penyemangat untukmu!' }
  },
  rabbit: {
    zh: { name: '雪白小兔', line: '跳呀跳～聽說這裡的雙語課堂超好玩，耳朵都豎起來聽了！' },
    en: { name: 'Snow Bunny', line: 'Hop hop~ I heard the bilingual classrooms here are super fun—my ears are all perked up!' },
    ja: { name: '白ウサギ', line: 'ぴょんぴょん〜 ここのバイリンガル授業が楽しいって聞いて耳を澄ませてるの！' },
    ko: { name: '하얀 토끼', line: '깡총깡총~ 여기 이중언어 수업이 너무 재밌대서 귀를 쫑긋 세우고 듣고 있어요!' },
    vi: { name: 'Thỏ trắng', line: 'Nhảy nhót~ Nghe nói lớp song ngữ ở đây vui lắm, tai mình vểnh lên nghe nãy giờ nè!' },
    id: { name: 'Kelinci Salju', line: 'Lompat~ Katanya kelas bilingual di sini seru banget, telingaku langsung berdiri mendengarkan!' }
  },
  duck: {
    zh: { name: '黃小鴨', line: '呱呱！411 燈塔港的海風好舒服，準備好一起出國交換了嗎？' },
    en: { name: 'Duckling', line: 'Quack! The sea breeze at 411 Lighthouse Harbor feels great—ready to sail off on exchange?' },
    ja: { name: 'アヒル', line: 'ガーガー！411灯台港の海風が気持ちいいね、交換留学へ出航する準備はできた？' },
    ko: { name: '아기 오리', line: '꽥꽥! 411 등대항 바닷바람이 상쾌해요, 교환학생 떠날 준비 되셨나요?' },
    vi: { name: 'Vịt vàng', line: 'Quạc quạc! Gió biển Cảng 411 mát quá, bạn sẵn sàng lên đường du học trao đổi chưa?' },
    id: { name: 'Bebek Kuning', line: 'Kwek! Angin laut di Pelabuhan 411 segar sekali—siap berlayar untuk pertukaran pelajar?' }
  },
  butterfly: {
    zh: { name: '彩翼蝴蝶', line: '拍拍翅膀～在智慧媒體島的創作靈感就像花朵一樣盛開！' },
    en: { name: 'Butterfly', line: 'Flutter flutter~ Creative ideas bloom like flowers over Smart Media Island!' },
    ja: { name: 'チョウチョ', line: 'ひらひら〜 スマートメディア島ではアイデアが花みたいに咲いているよ！' },
    ko: { name: '나비', line: '팔랑팔랑~ 스마트미디어 섬에는 창작 영감이 꽃처럼 활짝 피어나요!' },
    vi: { name: 'Bướm sắc màu', line: 'Vỗ cánh~ Cảm hứng sáng tạo trên đảo Truyền thông Thông minh nở rộ như hoa vậy!' },
    id: { name: 'Kupu-kupu', line: 'Kepak kepak~ Ide kreatif di Pulau Media Cerdas bermekaran indah seperti bunga!' }
  },
  cat: {
    zh: { name: '方濟校貓', line: '喵～方濟樓前曬太陽最舒服了，別忘了去看看影音看板喔。' },
    en: { name: 'Francis Hall Cat', line: 'Meow~ Sunbathing outside St. Francis Hall is the best. Don’t forget to check the video billboard!' },
    ja: { name: '方済楼の看板猫', line: 'にゃ〜 方済楼の前で日向ぼっこが最高だよ。動画ボードも見ていってね。' },
    ko: { name: '프란치스코관 고양이', line: '야옹~ 프란치스코관 앞 햇볕 쬐기가 최고예요. 3D 영상 보드도 꼭 보고 가세요!' },
    vi: { name: 'Mèo Tòa Francis', line: 'Meo~ Phơi nắng trước Tòa Francis thích nhất luôn, nhớ xem Bảng Video 3D nhé!' },
    id: { name: 'Kucing Gedung Francis', line: 'Meong~ Berjemur di depan Gedung Francis paling nyaman. Jangan lupa lihat Papan Video 3D ya!' }
  },
  hedgehog: {
    zh: { name: '小刺蝟', line: '呼嚕呼嚕～雖然我背上有刺，但跟著國際志工隊服務的心可是暖呼呼的！' },
    en: { name: 'Hedgehog', line: 'Snuffle~ I may look prickly, but my heart is super warm from joining the volunteer team!' },
    ja: { name: 'ハリネズミ', line: 'くんくん〜 トゲはあるけど、ボランティア隊と一緒に活動する心はぽかぽかだよ！' },
    ko: { name: '고슴도치', line: '킁킁~ 겉은 뾰족해도 국제봉사단과 함께하는 마음은 아주 따뜻하답니다!' },
    vi: { name: 'Nhím nhỏ', line: 'Khịt khịt~ Gai mình hơi nhọn thôi chứ tấm lòng đi tình nguyện quốc tế ấm áp lắm đó!' },
    id: { name: 'Landak Mini', line: 'Srut~ Walau berduri, hatiku hangat banget ikut kegiatan relawan internasional!' }
  },
  penguin: {
    zh: { name: '圍巾企鵝', line: '搖搖擺擺～歡迎登上 GMBA 碩士峰，聽說法國里昂雙聯超搶手！' },
    en: { name: 'Scarf Penguin', line: 'Waddle waddle~ Welcome up to GMBA Peak! I heard the France dual master’s is super popular!' },
    ja: { name: 'マフラーペンギン', line: 'よちよち〜 GMBA修士峰へようこそ！フランス・リヨンのダブル修士が大人気らしいよ！' },
    ko: { name: '목도리 펭귄', line: '뒤뚱뒤뚱~ GMBA 석사봉에 잘 오셨어요! 프랑스 리옹 복수석사가 엄청 인기래요!' },
    vi: { name: 'Chim cánh cụt', line: 'Lạch bạch~ Chào mừng lên Đỉnh GMBA! Nghe nói suất bằng kép Pháp rất được săn đón đó!' },
    id: { name: 'Penguin Syal', line: 'Goyang-goyang~ Selamat datang di Puncak GMBA! Katanya gelar ganda Prancis favorit banget!' }
  },
  whale: {
    zh: { name: '極地藍鯨', line: '嗚——歡迎航向靜宜國際學院群島！每座島都藏著一段真實的留學故事喔。' },
    en: { name: 'Polar Blue Whale', line: 'Wooo~ Welcome aboard the PU International College Archipelago! Every island holds a real global story.' },
    ja: { name: 'シロナガスクジラ', line: 'うぉーーん、静宜国際学院群島へようこそ！どの島にもリアルな留学ストーリーが眠っているよ。' },
    ko: { name: '극지 대왕고래', line: '우우~ 정이대 국제대학 군도에 오신 걸 환영해요! 섬마다 진짜 유학 이야기가 담겨 있답니다.' },
    vi: { name: 'Cá voi xanh', line: 'Ùuuu~ Chào mừng đến Quần đảo Học viện Quốc tế Tịnh Nghi! Mỗi hòn đảo đều ẩn chứa một câu chuyện du học thật đấy.' },
    id: { name: 'Paus Biru Kutub', line: 'Wuuu~ Selamat datang di Kepulauan International College PU! Setiap pulau menyimpan kisah global nyata.' }
  },
  seal: {
    zh: { name: '銀灰海豹', line: '拍拍鰭～高中生同學別緊張，點點 Hana 學姊聊聊備審跟選系吧！' },
    en: { name: 'Silver Seal', line: 'Clap clap~ No need to stress about college apps—chat with Hana for portfolio and major tips!' },
    ja: { name: 'アザラシ', line: 'パチパチ〜 高校生のみんな、緊張しないで！Hana先輩にポートフォリオや学科選びを聞いてみてね！' },
    ko: { name: '은빛 물범', line: '짝짝~ 고등학생 친구들 긴장하지 말고 Hana 선배에게 포트폴리오와 전공 팁을 물어봐요!' },
    vi: { name: 'Hải cẩu bạc', line: 'Vỗ vây~ Các bạn học sinh THPT đừng lo nhé, hãy trò chuyện với chị Hana để nghe bí quyết chọn ngành!' },
    id: { name: 'Anjing Laut Perak', line: 'Plok plok~ Siswa SMA jangan tegang ya, ngobrol dengan Kak Hana untuk tips portofolio dan jurusan!' }
  }
};

export function getNpcScenario(name, lang = 'zh') {
  const entry = NPC_SCENARIOS_I18N[name];
  if (!entry) return null;
  const pack = entry[lang] || entry.en || entry.zh;
  return {
    color: entry.color,
    voice: entry.voice,
    role: pack.role,
    tag: pack.tag,
    greeting: pack.greeting,
    choices: pack.choices
  };
}

export function getExtraResident(name, lang = 'zh') {
  const entry = EXTRA_RESIDENTS_I18N[name];
  if (!entry) return null;
  return entry[lang] || entry.en || entry.zh;
}

export function getAnimalI18n(type, lang = 'zh') {
  const entry = ANIMALS_I18N[type];
  if (!entry) return null;
  return entry[lang] || entry.en || entry.zh;
}

export function getBubbleUI(lang = 'zh') {
  return BUBBLE_UI[lang] || BUBBLE_UI.en || BUBBLE_UI.zh;
}
