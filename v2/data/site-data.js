/* ============================================================
   쿠시 커미션 홈페이지 · 내용 수정 파일
   ------------------------------------------------------------
   글, 가격, 일정, 이미지, 링크는 모두 이 파일만 고치면 바뀝니다.
   · null 로 둔 값은 화면에 "작성 예정" 또는 "미정"으로 표시됩니다.
   · 글자는 따옴표 "" 안에, 항목 사이에는 쉼표(,)를 넣어주세요.
   ============================================================ */
window.SITE = {
  /* 마우스 커서: "miffy"(움직이는 토끼 커서) 또는 "ribbon"(기존 리본 커서) */
  cursor: "miffy",

  /* ---------- 기본 정보 ---------- */
  artist: {
    name: "쿠시",
    nameEn: "Kusi",
    greeting: "HELLO, I'M",
    intro:
      "안녕하세요, 3D 버츄얼 얼굴과 렌즈 원화를 작업하는 쿠시입니다. 캐릭터 고유의 분위기와 매력이 또렷하게 보이도록 한 장 한 장 정성껏 작업하겠습니다.",
    fields: ["3D 버츄얼 헤드(얼굴) 원화", "렌즈 원화"],
    style: "캐릭터의 매력이 잘 보이도록 정성껏 제작합니다. 작업물을 받으셨을 때 후회 없이 만족하실 수 있도록 작업하겠습니다.",
    // 아트머그는 결제 전 SNS·연락처 교환이 불가해 비워둡니다.
    // 다른 곳에 쓸 때만 추가하세요. 예: { label: "SNS", url: "https://..." }
    links: [],
  },

  /* ---------- 신청서 전송 ----------
     endpoint: 신청서를 받을 주소 (Formspree 등 폼 수신 서비스).
     비워두면(null) "신청서 복사" 방식으로 동작합니다.
     maxFileMB: 첨부파일 하나의 최대 용량                      */
  form: { endpoint: null, maxFileMB: 10 },

  /* ---------- 1. NOTICE ---------- */
  notice: {
    // OPEN / LIMITED / FULL / CLOSED / WAITING 중 하나, 미정이면 null
    status: "OPEN",
    statusText: null, // 배지 아래에 덧붙일 안내 문구. 비워두면 표시하지 않습니다.
    // popup: true 인 공지는 "팝업으로 보기" 버튼이 생깁니다.
    // autoOpen: true 로 바꾸면 페이지 접속 시 바로 팝업이 뜹니다.
    boards: [
      {
        title: "최신 공지",
        date: null,
        text: "푸돌이님 추가금에 원화 추가 시 10,000원 할인이 적용됩니다.",
      },
      { title: "작업 관련 변경 사항", date: null, text: null },
      { title: "휴무 및 일정 안내", date: null, text: null },
    ],
    important: {
      title: "작업 기간 약속",
      text: "약속된 기간을 넘길 경우 100% 환불과 퀄리티 업 작업물을 함께 전달드립니다. 단, 사전에 일정 변동을 안내하고 협의한 경우는 제외됩니다.",
      popup: true,
      autoOpen: false,
    },
    mustRead: [
      { title: "작업 사양", text: "PNG 작업물은 4000 × 4000px, 200dpi로 제작합니다." },
      { title: "커미션 범위", text: "3D 모델이 아닌 얼굴·렌즈 원화 일러스트 작업입니다." },
      { title: "작업 시작", text: "결제 확인 후 작업이 시작되며 최대 작업 기간은 10일입니다." },
    ],
  },

  /* ---------- 작업 과정 ---------- */
  process: [
    { title: "신청 및 상담", text: "희망 작업과 자료를 함께 확인해요." },
    { title: "자료·견적 안내", text: "구성과 최종 금액을 안내해요." },
    { title: "작업 진행", text: "확정된 자료를 기준으로 시작해요." },
    { title: "1차 확인", text: "러프 단계에서 수정 사항을 확인해요." },
    { title: "2차 확인", text: "완성물의 디테일을 함께 점검해요." },
    { title: "3차 확인", text: "최종 수정과 누락 여부를 확인해요." },
    { title: "최종 전달", text: "확정된 파일을 선택한 경로로 보내드려요." },
  ],

  /* ---------- 3. COLLABORATORS ---------- */
  collaborator: {
    name: "푸돌이",
    image: "assets/view/poodol.webp",
    intro: "협업 작가",
    // 담당 분야
    role: [
      { who: "푸푸돌이", text: "원화성형, 페이셜, 뽀잉눈 등 전체적인 뚜따 작업" },
      { who: "쿠시돌이", text: "안구·헤드 원화, 전체적인 헤드 텍스쳐와 수정이 필요한 텍스쳐 담당" },
    ],
    benefit: "푸돌이님 추가금에 원화 추가 시 10,000원 할인",
    tags: ["#쿠시Pick", "#3D버츄얼", "#퀄리티"],
    link: null, // 포트폴리오 또는 SNS 주소
  },
  // 협업 작품. 한 칸에 한 작품씩 나오고 옆으로 넘깁니다.
  // 버튼으로 바뀌는 두 장: { before: "assets/collab/01-before.webp", after: "assets/collab/01-after.webp" },  (둘 다 1:1)
  // 그림 한 장:  { title: "작품명", image: "assets/view/파일.webp" },   (title 은 비워도 됩니다)
  collabWorks: [
    { before: "assets/collab/01-before.webp", after: "assets/collab/01-after.webp", beforeThumb: "assets/collab/01-before-s.webp", afterThumb: "assets/collab/01-after-s.webp" },
  ],
  // 전체 협업 작업 수. 위에 작품을 올릴 때마다 "외 N개 이상의 작업"의 숫자가 하나씩 줄어듭니다.
  collabTotal: 10,

  /* ---------- 4. CALENDAR ---------- */
  slots: {
    total: null, // 전체 슬롯 수 (숫자). 비워두면 표시하지 않습니다.
    open: "가능", // 접수 가능: 숫자 또는 글자
    full: null, // 마감 (숫자). 비워두면 표시하지 않습니다.
    waiting: true, // 대기 가능 여부: true / false
    types: [
      { name: "헤드 원화", status: "OPEN" },
      { name: "렌즈 원화", status: "OPEN" },
    ],
  },
  // type: plan(작업 예정) / start(작업 시작) / due(작업 마감) / off(휴무) / open(신규 접수)
  // 여러 날이면 end 를 추가하세요.
  // { type: "off", date: "2027-01-01", end: "2027-01-03", title: "휴무", text: "상세 설명" },
  events: [],
  period: {
    big: "7–10 DAYS",
    text: "평균 7~10일 정도 소요됩니다. 작업량에 따라 일정이 변동될 수 있으며, 변동 시 별도로 안내드립니다.",
  },

  /* ---------- 5. GALLERY (커미션 샘플만) ---------- */
  galleryTypes: [
    { id: "head", label: "헤드 샘플" },
    { id: "lens", label: "렌즈 샘플" },
  ],
  // 적은 순서대로 나옵니다. 제목은 없고, 설명이 필요한 그림에만 note 를 적으면 아래에 작게 보입니다.
  // image: 눌렀을 때 크게 보이는 그림 / thumb: 목록에 보이는 작은 그림 (없으면 image 를 씁니다)
  // 그림 크기: 헤드는 1:1 (2000x2000), 렌즈는 3:2 (2000x1333) 흰 배경
  // { type: "head", image: "...", thumb: "...", note: "렌즈는 타 작가님의 작품입니다." },
  gallery: [
    { type: "head", image: "assets/gallery/head-01.webp", thumb: "assets/gallery/thumb/head-01.webp" },
    { type: "head", image: "assets/gallery/head-02.webp", thumb: "assets/gallery/thumb/head-02.webp", note: "렌즈는 타 작가님의 작품입니다." },
    { type: "head", image: "assets/gallery/head-03.webp", thumb: "assets/gallery/thumb/head-03.webp" },
    { type: "head", image: "assets/gallery/head-04.webp", thumb: "assets/gallery/thumb/head-04.webp" },
    { type: "head", image: "assets/gallery/head-05.webp", thumb: "assets/gallery/thumb/head-05.webp" },
    { type: "head", image: "assets/gallery/head-06.webp", thumb: "assets/gallery/thumb/head-06.webp" },
    { type: "head", image: "assets/gallery/head-07.webp", thumb: "assets/gallery/thumb/head-07.webp" },
    { type: "head", image: "assets/gallery/head-08.webp", thumb: "assets/gallery/thumb/head-08.webp" },
    { type: "head", image: "assets/gallery/head-09.webp", thumb: "assets/gallery/thumb/head-09.webp", note: "임시 렌즈입니다." },
    { type: "head", image: "assets/gallery/head-10.webp", thumb: "assets/gallery/thumb/head-10.webp" },
    { type: "head", image: "assets/gallery/head-11.webp", thumb: "assets/gallery/thumb/head-11.webp" },
    { type: "head", image: "assets/gallery/head-12.webp", thumb: "assets/gallery/thumb/head-12.webp" },
    { type: "head", image: "assets/gallery/head-13.webp", thumb: "assets/gallery/thumb/head-13.webp" },
    { type: "head", image: "assets/gallery/head-14.webp", thumb: "assets/gallery/thumb/head-14.webp" },
    { type: "lens", image: "assets/gallery/lens-01.webp", thumb: "assets/gallery/thumb/lens-01.webp" },
    { type: "lens", image: "assets/gallery/lens-02.webp", thumb: "assets/gallery/thumb/lens-02.webp" },
    { type: "lens", image: "assets/gallery/lens-03.webp", thumb: "assets/gallery/thumb/lens-03.webp" },
    { type: "lens", image: "assets/gallery/lens-04.webp", thumb: "assets/gallery/thumb/lens-04.webp" },
    { type: "lens", image: "assets/gallery/lens-05.webp", thumb: "assets/gallery/thumb/lens-05.webp" },
    { type: "lens", image: "assets/gallery/lens-06.webp", thumb: "assets/gallery/thumb/lens-06.webp" },
    { type: "lens", image: "assets/gallery/lens-07.webp", thumb: "assets/gallery/thumb/lens-07.webp" },
    { type: "lens", image: "assets/gallery/lens-08.webp", thumb: "assets/gallery/thumb/lens-08.webp" },
    { type: "lens", image: "assets/gallery/lens-09.webp", thumb: "assets/gallery/thumb/lens-09.webp" },
    { type: "lens", image: "assets/gallery/lens-10.webp", thumb: "assets/gallery/thumb/lens-10.webp" },
    { type: "lens", image: "assets/gallery/lens-11.webp", thumb: "assets/gallery/thumb/lens-11.webp" },
  ],

  /* ---------- 6. PRICE ----------
     가격은 숫자로 적습니다. 신청서 견적에도 그대로 쓰입니다.
     lens: true 인 상품을 고르면 신청서에 렌즈 요소 칸이 열립니다. */
  price: {
    sets: [
      { name: "고급 헤드 원화 + 렌즈", file: "헤드 PNG · 렌즈 PSD 및 PNG", price: 80000, lens: true },
      { name: "오마카세 헤드 원화 + 렌즈", file: "헤드 PNG · 렌즈 PSD 및 PNG", price: 90000, lens: true },
    ],
    singles: [
      { name: "고급 헤드 원화 PNG", file: "PNG", price: 50000 },
      { name: "오마카세 헤드 원화 PNG", file: "PNG", price: 55000 },
      { name: "렌즈 PSD", file: "PSD · PNG", price: 50000, lens: true },
      { name: "렌즈 PNG", file: "PNG", price: 40000, lens: true },
    ],
    confirm: { name: "컨펌 추가", note: "1회당", price: 3000 },
    extras: [
      { name: "퀄리티 업", price: 20000 },
      { name: "일주일 비공개", price: 5000 },
      { name: "한 달 비공개", price: 10000 },
      { name: "영구 비공개", price: 50000 },
    ],
    // 용도에 따라 전체 금액에 곱해지는 배수
    usage: [
      { name: "비상업용", times: 1 },
      { name: "상업용", times: 2 },
      { name: "저작권 양도", times: 2 },
      { name: "상업용 + 저작권 양도", times: 3 },
    ],
    discount: { name: "푸돌이님 원화 추가 할인", label: "푸돌이님 · 원화 추가", price: -10000 },
    inquiry: "상의", // 별도 문의가 필요한 항목 설명
  },
  revision: {
    big: "3 TIMES",
    text: "기본 수정 3회가 포함됩니다. 이후 추가 수정은 1회당 0.3(3,000원)의 추가금이 발생합니다.",
  },
  delivery: [
    { title: "기본 전달 파일", groups: [
      { name: "세트 구성일 경우", files: [{ file: "헤드 PNG 및 렌즈 PSD · PNG" }] },
      { name: "단일 구성일 경우", files: [
        { when: "헤드 원화일 경우", file: "헤드 PNG" },
        { when: "렌즈 원화일 경우", file: "PSD 또는 PNG", note: "(선택에 따라 달라지며 PSD를 선택할 경우 PNG가 기본으로 나갑니다.)" },
      ] },
    ] },
    { title: "사용 범위", list: ["의뢰인 본인만 사용 가능", "재배포·무단 판매·허락 없는 공유 금지", "작업물 저작권은 원작자에게 귀속"] },
    { title: "전달 및 수정", list: ["결제 후 이메일·오픈채팅·디스코드 중 협의", "단순 누락·오타는 수령 후 24시간 내 무료 수정", "추가 수정·디자인 변경은 별도 비용 발생 가능"] },
  ],
  backup: "파일 전달 후 발생한 손상 및 분실은 책임지기 어려우므로 수령 직후 반드시 백업해주세요. 이상이 있다면 가능한 빠르게 연락 부탁드립니다.",

  /* ---------- 7. PERSONAL SHOP ----------
     status: AVAILABLE / RESERVED / SOLD OUT, 미정이면 null  */
  shop: {
    howToBuy: "신청서의 ‘개인작을 구매하고 싶어요’ 칸에서 작품을 골라 보내주세요.", // 구매 방법 설명
    items: [
      {
        title: "개인작 1",
        cut: "assets/cut/original-01.webp",
        view: "assets/view/original-01.webp",
        price: 50000,
        status: "AVAILABLE",
        short: "방송용 이용 기준 가격입니다.",
        text: [
          "렌즈는 주문 확인 후 제작해 드리며, 추가금을 통해 디자인 변경이 가능합니다.",
          "표기된 50,000원은 방송용 이용 기준입니다.",
          "상업적 이용과 저작권 양도를 함께 원하실 경우 최종 금액의 3배가 적용됩니다.",
        ],
        files: "헤드 PNG 파일(투명 배경)과 렌즈 디자인", // 제공 파일 및 구성
        lens: true, // 신청서에 렌즈 요소 칸을 엽니다
      },
      {
        title: "개인작 2",
        cut: null, // 배경이 투명한 그림
        view: null, // 상세 창에 보일 그림
        price: 30000,
        status: "AVAILABLE",
        short: "방송용 이용 기준 가격입니다.",
        text: [
          "렌즈는 주문 확인 후 새로 제작하거나 비슷하게 제작해 드리며, 추가금을 통해 디자인 변경이 가능합니다.",
          "표기된 30,000원은 방송용 이용 기준입니다.",
          "상업적 이용과 저작권 양도를 함께 원하실 경우 최종 금액의 3배가 적용됩니다.",
        ],
        files: "헤드 PNG 파일(투명 배경)과 렌즈 디자인",
        lens: true,
      },
    ],
  },

  /* ---------- 8. APPLY ---------- */
  consults: [
    { name: "기본 오마카세 상담", text: "오마카세로 진행해주세요!" },
    { name: "목소리 오마카세 상담", text: "제 목소리에 어울리는 디자인이 있을까요?" },
    { name: "디자인 방향 상담", text: "좋아하는 방향은 있는데 디자인이 어려워요!" },
  ],

  faq: [
    { q: "작업 기간은 얼마나 걸리나요?", a: "평균 7~10일 정도 소요되며 작업량에 따라 달라질 수 있습니다." },
    { q: "수정은 몇 번 가능한가요?", a: "기본 수정 3회가 포함되며 이후에는 추가금이 발생합니다." },
    { q: "완성 파일은 어떻게 받나요?", a: "결제 후 이메일, 오픈채팅 또는 디스코드 중 협의한 방법으로 전달합니다." },
    { q: "사용 범위는 어떻게 되나요?", a: "사용 범위는 신청 전 상담을 통해 확인해주세요." },
    { q: "신청 전에 상담만 받을 수 있나요?", a: "가능합니다. 신청서의 상담 항목에서 원하는 상담을 선택해주세요." },
  ],
};
