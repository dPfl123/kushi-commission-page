window.KusiApp = (root, base, cursorFrames) => {
  const S = window.SITE, $ = (id) => root.getElementById(id);
  // 이미지 주소를 이 사이트 기준의 전체 주소로 바꾼다 (아트머그 주소에서 불러오기 때문)
  const abs = (u) => (u && !/^(https?:|data:|blob:|\/\/)/i.test(u) ? base + u : u);
  [S.artist, S.collaborator, ...S.collabWorks, ...S.gallery, ...S.shop.items].forEach((o) => ["image", "thumb", "cut", "view", "before", "after", "beforeThumb", "afterThumb"].forEach((k) => { if (o[k]) o[k] = abs(o[k]); }));
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const won = (n) => (n == null ? "가격 미정" : n.toLocaleString("ko-KR") + "원");
  const plus = (n) => (n < 0 ? "−" : "+") + Math.abs(n).toLocaleString("ko-KR") + "원";
  const tba = (v, t = "작성 예정") => (v == null || v === "" ? `<span class="tba">${t}</span>` : esc(v));
  const safe = (u) => (/^(https?:|mailto:)/i.test(u || "") ? esc(u) : null);
  const link = (label, url) => safe(url)
    ? `<a class="btn" href="${safe(url)}" target="_blank" rel="noopener">${esc(label)}</a>`
    : "";
  const stk = (n, css) => `<svg class="stk" aria-hidden="true" style="${css}"><use href="#s-${n}"/></svg>`;
  const mini = (title, body, tone = "", cls = "") => `<article class="win mini ${cls}"><div class="bar ${tone}"><h3>${esc(title)}</h3></div><div class="body">${body}</div></article>`;
  const STATUS = { OPEN: "접수 가능", LIMITED: "잔여 슬롯 적음", FULL: "마감", CLOSED: "접수 중단", WAITING: "대기 접수", AVAILABLE: "판매 중", RESERVED: "예약 중", "SOLD OUT": "판매 완료" };
  const badge = (s, none = "미정") => STATUS[s] ? `<span class="badge b-${s.replace(" ", "-").toLowerCase()}"><b lang="en">${s}</b> ${STATUS[s]}</span>` : `<span class="badge b-none">${none}</span>`;

  /* ---------- 메뉴 ---------- */
  const NAV = [["notice", "NOTICE", "공지"], ["about", "ABOUT", "소개"], ["collaborators", "COLLABORATORS", "협업 작가"], ["calendar", "CALENDAR", "작업기간"], ["gallery", "GALLERY", "작업 샘플"], ["price", "PRICE", "가격"], ["shop", "PERSONAL SHOP", "개인작 판매"], ["apply", "APPLY", "신청서"]];
  $("navList").innerHTML = NAV.map(([id, en, ko]) => `<a href="#${id}"><svg aria-hidden="true"><use href="#s-folder"/></svg><span><b lang="en">${en}</b><small>${ko}</small></span></a>`).join("");
  const navLinks = [...$("navList").children], app = $("top"), nav = $("nav"), bar = $("taskbar");
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches || !!window.KUSI_STILL;
  /* 아트머그는 긴 상세 내용을 "더보기"로 접어둔다. 아래쪽으로 이동하기 전에 펼친다. */
  const fold = root.host.closest(".detailinfo");
  function unfold() {
    if (!fold?.classList.contains("showstep1")) return;
    fold.parentElement.querySelector(".btn_open_btn")?.click();
    fold.classList.remove("showstep1");
  }
  /* 스크롤하면 섹션과 카드가 차례로 떠오른다. 끝나면 클래스를 지워
     transform 이 남지 않게 한다 (남으면 최대화한 창의 기준이 섹션으로 바뀐다). */
  function showNow(el) {
    const sec = el.closest?.(".rv");
    if (sec) { sec.style.transition = "none"; sec.classList.remove("rv", "on"); sec.offsetWidth; sec.style.transition = ""; }
  }
  const seen = "IntersectionObserver" in window && !still
    ? new IntersectionObserver((list) => list.forEach(({ target: t, isIntersecting }) => {
        if (!isIntersecting) return;
        seen.unobserve(t);
        t.classList.add("on");
        setTimeout(() => t.classList.remove("rv", "it", "on"), 900);
      }), { threshold: 0.04, rootMargin: "0px 0px -5% 0px" })
    : null;
  function reveal(list, cls) {
    if (!seen) return;
    [...list].forEach((el, i) => { el.classList.add(cls); el.style.setProperty("--d", (i % 4) * 55 + "ms"); seen.observe(el); });
  }
  function scrollToEl(el, center) {
    unfold();
    showNow(el);
    const r = el.getBoundingClientRect(), gap = 16;
    if (center && r.top > gap && r.bottom < innerHeight - 60) return;
    window.scrollTo({ top: scrollY + r.top - (center ? (innerHeight - Math.min(r.height, innerHeight - 160)) / 2 : gap), behavior: still ? "auto" : "smooth" });
  }
  const WM = window.KusiWM(root, (el) => scrollToEl(el, true));
  root.addEventListener("click", (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    e.preventDefault();
    scrollToEl($(a.getAttribute("href").slice(1)));
  });

  let current = -1;
  function spy() {
    let i = -1;
    NAV.forEach(([id], n) => { if ($(id).getBoundingClientRect().top < innerHeight * 0.38) i = n; });
    if (i === current) return;
    current = i;
    navLinks.forEach((a, n) => (n === i ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current")));
    const list = $("navList"), a = navLinks[i];
    if (a && list.scrollHeight > list.clientHeight) list.scrollTo({ top: a.offsetTop - list.clientHeight / 2 + a.offsetHeight / 2 });
  }
  /* 오른쪽 메뉴바: < 로 열고 > 로 닫는다. 본문 옆에 빈 자리가 있는 PC에서는 처음부터 열어둔다. */
  const toggle = $("navToggle");
  let menuSet = false;
  const covers = () => innerWidth - app.getBoundingClientRect().right < 178;
  function menu(open) {
    nav.classList.toggle("open", open);
    toggle.setAttribute("aria-expanded", open);
    toggle.setAttribute("aria-label", open ? "메뉴 닫기" : "메뉴 열기");
  }
  menu(false);
  toggle.onclick = () => { menuSet = true; menu(!nav.classList.contains("open")); };
  $("navList").addEventListener("click", (e) => { if (e.target.closest("a") && covers()) menu(false); });
  nav.addEventListener("keydown", (e) => { if (e.key === "Escape") { menu(false); toggle.focus({ preventScroll: true }); } });
  app.addEventListener("pointerdown", (e) => { if (!e.target.closest(".nav") && covers()) menu(false); });
  /* 메뉴는 오른쪽, 작업 표시줄은 아래에 붙이되 상세페이지가 보이는 동안만 표시한다.
     아트머그의 바깥 틀이 overflow:hidden 이라 position:sticky 를 쓸 수 없다. */
  let placed = "", pinning = 0;
  function pin() {
    const r = app.getBoundingClientRect();
    const bottom = fold ? Math.min(r.bottom, fold.getBoundingClientRect().bottom) : r.bottom;
    nav.hidden = !(r.top < innerHeight / 2 && bottom > innerHeight / 2);
    bar.hidden = !(r.top < innerHeight - 160 && bottom > 220);
    const place = `left:${r.left}px;width:${r.width}px;bottom:${Math.max(0, innerHeight - bottom)}px`;
    if (place !== placed) bar.style.cssText = placed = place;
    spy();
  }
  // 스크롤 신호가 몰려도 화면 한 장에 한 번만 계산한다
  const pinSoon = () => { pinning ||= requestAnimationFrame(() => { pinning = 0; pin(); }); };
  addEventListener("scroll", pinSoon, { passive: true });
  addEventListener("resize", pinSoon);
  /* 기기별 화면: 휴대폰(phone) / 패드(pad) / PC(pc)
     패드는 아트머그 PC 페이지를 축소해서 보여주므로 폭만으로는 알 수 없다.
     터치 기기인지와 화면 크기로 판별하고, 축소된 비율만큼 글자와 버튼을 키운다(--k). */
  function device() {
    const w = app.clientWidth, short = Math.min(screen.width, screen.height), long = Math.max(screen.width, screen.height);
    const tablet = matchMedia("(pointer: coarse)").matches && short >= 600;
    const kind = w <= 640 ? "phone" : tablet || w <= 960 ? "pad" : "pc";
    const across = matchMedia("(orientation: landscape)").matches ? long : short;
    const k = kind === "pad" && tablet ? Math.min(1.45, Math.max(1, document.documentElement.scrollWidth / across)) : 1;
    ["phone", "pad", "pc"].forEach((n) => app.classList.toggle(n, n === kind));
    app.style.setProperty("--k", k.toFixed(2));
    if (!menuSet) menu(kind === "pc" && !covers());
    pin();
  }
  new ResizeObserver(device).observe(app);
  addEventListener("orientationchange", () => setTimeout(device, 300));

  /* ---------- 첫 화면 ---------- */
  const H = S.hero, hero = root.querySelector(".hero");
  hero.querySelector("h1").innerHTML = `${esc(H.title)}<small>${esc(H.sub)}</small>`;
  hero.querySelector(".hero-text").textContent = H.text;
  hero.querySelector(".chips").innerHTML = H.chips.map((c) => `<li>${esc(c)}</li>`).join("");

  /* ---------- 1. 공지 ---------- */
  const N = S.notice, imp = N.important;
  $("noticeBody").innerHTML = `
    <div class="board">
      ${mini("커미션 접수 상태", `<p class="big-status">${badge(N.status, "접수 상태 작성 예정")}</p>${N.statusText ? `<p>${esc(N.statusText)}</p>` : ""}<p class="row"><button class="btn pink" type="button" data-open="rules">작업 규정 보기</button><button class="btn" type="button" data-open="usage">사용 용도·이용 규정</button></p>`, "", "b1")}
      ${mini(imp.title, `<p class="lead">${esc(imp.text)}</p>${imp.popup ? '<button class="btn pink" type="button" data-open="important">팝업으로 보기</button>' : ""}`, "yellow", "b2")}
      ${N.boards.map((b, i) => mini(b.title, `${b.date ? `<time>${esc(b.date)}</time>` : ""}<p>${tba(b.text, "현재 등록된 안내가 없습니다.")}</p>`, ["blue", "lav", "blue"][i % 3], "b3")).join("")}
    </div>
    <h3 class="sub">신청 전에 꼭 읽어주세요</h3>
    <dl class="facts">${N.mustRead.map((m) => `<div><dt>${esc(m.title)}</dt><dd>${esc(m.text)}</dd></div>`).join("")}</dl>
    <h3 class="sub">작업은 이렇게 진행돼요</h3>
    <ol class="steps">${S.process.map((p) => `<li><b>${esc(p.title)}</b><span>${esc(p.text)}</span></li>`).join("")}</ol>
    <p class="row"><button class="btn" type="button" data-open="rules">작업 규정 보기</button><button class="btn" type="button" data-open="faq">자주 묻는 질문</button></p>`;

  /* ---------- 2. 소개 ---------- */
  const A = S.artist;
  $("aboutBody").innerHTML = `<div class="about">
    <div class="about-art">
      <span class="float-shape"></span>
      <figure class="photo"><img src="${esc(S.artist.image)}" alt="쿠시 대표 프로필 그림" loading="lazy" decoding="async"><figcaption lang="en">${esc(A.nameEn)}</figcaption></figure>
      ${stk("bow", "left:-3%;top:-2%;width:30%;rotate:-18deg")}${stk("spark", "right:4%;top:3%;width:16%")}${stk("heart", "left:0;bottom:4%;width:17%;rotate:-12deg")}
    </div>
    <div class="about-copy">
      <p class="hello" lang="en">${esc(A.greeting)}</p>
      <p class="name">${esc(A.name)}</p>
      <p class="lead">${esc(A.intro)}</p>
      <div class="notes">
        <div class="note yellow"><h3>주요 작업 분야</h3><ul>${A.fields.map((f) => `<li>${esc(f)}</li>`).join("")}</ul></div>
        <div class="note blue"><h3>작업 스타일</h3><p>${esc(A.style)}</p></div>
      </div>
      <p class="row">${A.links.map((l) => link(l.label, l.url)).join("")}<a class="btn pink" href="#apply">신청서 쓰기</a></p>
    </div></div>`;

  /* ---------- 3. 협업 작가 ---------- */
  const C = S.collaborator;
  // 작품 바로가기: 주소가 없으면 "준비 중"으로 보이고, 수정 페이지에서 주소를 넣으면 새 탭으로 열린다
  const goUrl = (C.link || "").trim(), go = safe(/^[\w-]+(\.[\w-]+)+/.test(goUrl) ? "https://" + goUrl : goUrl), goLabel = `${esc(C.name)} 작품 바로가기`;
  $("collabBody").innerHTML = `<div class="icons">
      <button type="button" data-open="profile"><svg aria-hidden="true"><use href="#s-heart"/></svg>${esc(C.name)} 프로필</button>
      <button type="button" data-open="collab"><svg aria-hidden="true"><use href="#s-folder"/></svg>협업 작품 보기</button>
      ${go ? `<a href="${go}" target="_blank" rel="noopener"><svg aria-hidden="true"><use href="#s-star"/></svg>${goLabel}</a>` : ""}
    </div><div class="dock" id="dock"></div>`;
  const profile = () => ({
    id: "profile", title: C.name + " 프로필", tone: "blue", docked: $("dock"), content: `<div class="partner">
      <figure class="photo"><img src="${esc(C.image)}" alt="${esc(C.name)} 프로필 그림" loading="lazy" decoding="async"></figure>
      <div><p class="name">${esc(C.name)}</p><p>${esc(C.intro)}</p>
      <dl class="kv"><div><dt>담당 분야</dt><dd>${C.role ? C.role.map((r) => `<p><b>${esc(r.who)}</b> ${esc(r.text)}</p>`).join("") : tba(null)}</dd></div><div><dt>협업 할인</dt><dd><b>${esc(C.benefit)}</b></dd></div></dl>
      <p class="tags">${C.tags.map((t) => `<span>${esc(t)}</span>`).join("")}</p>
      <p class="row"><button class="btn pink" type="button" data-open="collab">협업 작품 보기</button>${go ? `<a class="btn" href="${go}" target="_blank" rel="noopener">${goLabel}</a>` : `<span class="btn off">${goLabel} (준비 중)</span>`}</p></div></div>`,
  });
  const blank = (label) => `<div class="blank"><svg aria-hidden="true"><use href="#s-spark"/></svg><span>${label}</span></div>`;
  // 버튼을 누르면 첫 번째 사진(before)이 두 번째 사진(after)으로 통통 튀며 바뀌고, 그림을 누르면 크게 본다
  const W = S.collabWorks, left = () => S.collabTotal - W.length;
  const turned = new Set(); // 두 번째 사진을 보고 있는 작품 번호
  const swapText = (on) => (on ? "헤드 원화 보기" : "완성 모습 보기");
  const frame = (w, i, big) => {
    const alt = esc(w.title || "협업 작품 " + (i + 1)), two = w.before && w.after, on = turned.has(i);
    // 작은 칸에는 작은 그림을, 크게 보기에는 원본을 쓴다
    const a = (!big && w.afterThumb) || w.after, b = (!big && w.beforeThumb) || w.before;
    const pics = two
      ? `<img class="a" src="${esc(a)}" alt="${alt} 완성 모습" decoding="async" draggable="false"><img class="b" src="${esc(b)}" alt="${alt} 헤드 원화" decoding="async" draggable="false"><span class="lab" lang="en">${on ? "AFTER" : "BEFORE"}</span>`
      : `<img src="${esc(w.image || a || b)}" alt="${alt}" decoding="async" draggable="false">`;
    return `<div class="jelly"><div class="cmp ${on ? "on" : ""}" ${big ? "" : `data-zoom="${i}"`}>${pics}</div></div>
      <p class="row">${two ? `<button class="btn pink swap" type="button" data-swap="${i}"><svg aria-hidden="true"><use href="#s-spark"/></svg><span>${swapText(on)}</span></button>` : ""}${big ? "" : `<button class="btn" type="button" data-zoom="${i}">크게 보기</button>`}</p>`;
  };
  const works = (big) => `<div class="slider ${big ? "big" : ""}" role="group" aria-label="협업 작품 목록"><div class="track" tabindex="0">${W.length
      ? W.map((w, i) => `<article class="slide one" aria-label="${i + 1} / ${W.length}">${frame(w, i, big)}${w.title ? `<h3>${esc(w.title)}</h3>` : ""}</article>`).join("")
      : `<article class="slide one"><div class="cmp">${blank("협업 작품 등록 예정")}</div></article>`}</div>
    <div class="slide-ctl"><button type="button" data-go="-1" aria-label="이전 협업 작품">◀</button><span class="counter" aria-live="polite"></span><button type="button" data-go="1" aria-label="다음 협업 작품">▶</button></div></div>
    ${left() > 0 ? `<p class="more">${W.length ? `외 ${left()}개 이상의 작업` : `${left()}개 이상의 협업 작업`}</p>` : ""}`;
  function swap(b) {
    const i = +b.dataset.swap, slide = b.closest(".slide"), pop = slide.querySelector(".jelly"), c = pop.firstElementChild;
    const on = c.classList.toggle("on");
    turned[on ? "add" : "delete"](i);
    b.querySelector("span").textContent = swapText(on);
    const lab = c.querySelector(".lab");
    lab.textContent = on ? "AFTER" : "BEFORE";
    if (still) return;
    pop.querySelectorAll(".bit").forEach((x) => x.remove());
    [c, b, lab, ...c.querySelectorAll("img")].forEach((x) => x.getAnimations().forEach((a) => a.cancel()));
    // 1) 액자가 움츠렸다가 젤리처럼 통통 튄다
    c.animate([
      { transform: "scale(1)", easing: "ease-in" },
      { transform: "translateY(3%) scale(1.03,.86)", offset: 0.16, easing: "cubic-bezier(.2,.8,.3,1)" },
      { transform: "translateY(-3%) scale(.94,1.035)", offset: 0.36, easing: "ease-in-out" },
      { transform: "translateY(2%) scale(1.03,.93)", offset: 0.54, easing: "ease-in-out" },
      { transform: "translateY(-2%) scale(.975,1.02)", offset: 0.7, easing: "ease-in-out" },
      { transform: "translateY(0) scale(1.01,.985)", offset: 0.85, easing: "ease-in-out" },
      { transform: "scale(1)" },
    ], { duration: 1000 });
    // 2) 움츠린 순간 새 사진이 가운데서 동그랗게 퍼지며 튀어나온다
    c.querySelector(on ? ".a" : ".b").animate([
      { clipPath: "circle(0% at 50% 50%)", transform: "scale(.7)", easing: "cubic-bezier(.3,.7,.3,1)" },
      { clipPath: "circle(76% at 50% 50%)", transform: "scale(1.12)", offset: 0.5, easing: "ease-in-out" },
      { clipPath: "circle(76% at 50% 50%)", transform: "scale(1)", offset: 0.76, easing: "ease-in-out" },
      { clipPath: "circle(76% at 50% 50%)", transform: "scale(1.025)", offset: 0.88, easing: "ease-in-out" },
      { clipPath: "circle(76% at 50% 50%)", transform: "scale(1)" },
    ], { duration: 800, delay: 150, fill: "backwards" });
    // 3) 별·하트·꽃이 반짝이며 퍼지고, 멀어질수록 서서히 사라진다
    const size = pop.clientWidth, kinds = ["star", "heart", "flower", "spark"], n = 16;
    for (let k = 0; k < n; k++) {
      const a = (k / n) * Math.PI * 2 + Math.random() * 0.3, far = Math.min(size * 0.5, 360) * (0.86 + Math.random() * 0.3), s = 22 + Math.random() * 22;
      const spin = (Math.random() < 0.5 ? -1 : 1) * (120 + Math.random() * 160);
      pop.insertAdjacentHTML("beforeend", `<svg class="bit" aria-hidden="true" style="width:${s}px;height:${s}px"><use href="#s-${kinds[k % 4]}"/></svg>`);
      const bit = pop.lastElementChild;
      const step = (go, scale, opacity, offset) => ({ transform: `translate(-50%,-50%) translate(${Math.cos(a) * far * go}px,${Math.sin(a) * far * go - 26 * go * go}px) rotate(${spin * go}deg) scale(${scale})`, opacity, offset });
      bit.animate([step(0, 0, 1, 0), step(0.42, 1.35, 1, 0.16), step(0.68, 0.9, 0.82, 0.34), step(0.84, 1.12, 0.55, 0.54), step(0.94, 0.85, 0.27, 0.76), step(1, 0.6, 0, 1)],
        { duration: 1400 + Math.random() * 500, delay: 170 + Math.random() * 80, fill: "both" }).onfinish = () => bit.remove();
    }
    lab.animate([{ transform: "scale(0) rotate(-12deg)" }, { transform: "scale(1.25) rotate(4deg)", offset: 0.55 }, { transform: "scale(.94)", offset: 0.8 }, { transform: "none" }], { duration: 500, delay: 420, fill: "backwards" });
    b.animate([{ transform: "scale(1)" }, { transform: "scale(.92,.86)", offset: 0.2 }, { transform: "scale(1.07,1.1)", offset: 0.45 }, { transform: "scale(.98,.96)", offset: 0.7 }, { transform: "scale(1)" }], { duration: 520 });
  }
  let workAt = 0;
  function showWorks(big, at) {
    const w = WM.open({ id: big ? "zoom" : "collab", title: big ? "COLLAB WORKS 크게 보기" : "COLLAB WORKS", tone: "yellow", width: big ? 1100 : 760, content: works(big) });
    slider(w.body, { n: W.length || 1, start: at, onShow: (i) => (workAt = i) });
  }

  /* ---------- 4. 캘린더 ---------- */
  const L = S.slots, slot = (name, n) => (n == null ? "" : `<div><dt>${name}</dt><dd><b>${esc(n)}</b></dd></div>`);
  const EV = { work: "작업중", off: "휴무/기타작업" }, kind = (e) => (e.type === "off" ? "off" : "work");
  $("calBody").innerHTML = `<div class="cal-wrap">
    <aside class="slot-side">
      ${mini("슬롯 현황", `<dl class="slots">${slot("전체 슬롯", L.total)}${slot("신규 접수", L.open)}${slot("마감", L.full)}${slot("대기 접수", L.waiting == null ? null : L.waiting ? "가능" : "불가")}</dl>
        <ul class="types">${L.types.map((t) => `<li><span>${esc(t.name)}</span>${badge(t.status)}</li>`).join("")}</ul>
        <details><summary>상태 표시 보기</summary><p class="legend">${["OPEN", "LIMITED", "FULL", "CLOSED", "WAITING"].map((s) => badge(s)).join("")}</p></details>`, "blue")}
      <div class="note pink"><p class="big" lang="en">${esc(S.period.big)}</p><p>${esc(S.period.text)}</p></div>
    </aside>
    <div class="win cal"><div class="bar"><button type="button" id="calPrev" aria-label="이전 달">◀</button><h3 id="calTitle" aria-live="polite"></h3><button type="button" id="calNext" aria-label="다음 달">▶</button></div>
      <div class="body"><div class="grid head" aria-hidden="true">${[..."일월화수목금토"].map((d) => `<span>${d}</span>`).join("")}</div><div class="weeks" id="calGrid"></div>
      <p class="ev-legend">${Object.entries(EV).map(([k, v]) => `<span><i class="e-${k}"></i>${v}</span>`).join("")}</p>
      <div class="detail" id="calDetail" aria-live="polite"></div></div></div></div>`;
  const now = new Date(), iso = (y, m, d) => `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
  const today = iso(now.getFullYear(), now.getMonth(), now.getDate());
  let cy = now.getFullYear(), cm = now.getMonth(), picked = today;
  const on = (d) => S.events.filter((e) => d >= e.date && d <= (e.end || e.date));
  function detail() {
    const [y, m, d] = picked.split("-").map(Number), list = on(picked);
    $("calDetail").innerHTML = `<h4>${y}년 ${m}월 ${d}일</h4>` + (list.length
      ? list.map((e) => `<p><i class="e-${kind(e)}"></i><b>${EV[kind(e)]}</b> ${esc(e.title)}${e.text ? `<br>${esc(e.text)}` : ""}</p>`).join("")
      : `<p>${S.events.length ? "등록된 일정이 없습니다." : "아직 등록된 작업 일정이 없습니다."}</p>`);
  }
  function calendar() {
    $("calTitle").textContent = `${cy}년 ${cm + 1}월`;
    const first = new Date(cy, cm, 1).getDay(), days = new Date(cy, cm + 1, 0).getDate();
    // 한 주를 한 줄로 만들고, 며칠 이어지는 일정은 막대 하나로 잇는다. 주가 바뀔 때만 끊긴다.
    let h = "";
    for (let from = 1 - first; from <= days; from += 7) {
      const a = Math.max(1, from), b = Math.min(days, from + 6), A = iso(cy, cm, a), B = iso(cy, cm, b), ends = [];
      const bars = S.events.filter((e) => e.date <= B && (e.end || e.date) >= A)
        .sort((x, y) => x.date.localeCompare(y.date) || (y.end || y.date).localeCompare(x.end || x.date))
        .map((e) => {
          const end = e.end || e.date, s = e.date < A ? a : +e.date.slice(8), t = end > B ? b : +end.slice(8);
          let row = ends.findIndex((d) => d < s);
          if (row < 0) row = ends.length;
          ends[row] = t;
          return `<em class="e-${kind(e)}${e.date < A ? " before" : ""}${end > B ? " after" : ""}" style="grid-column:${s - from + 1}/span ${t - s + 1};grid-row:${row + 2}" aria-hidden="true">${esc(e.title || EV[kind(e)])}</em>`;
        }).join("");
      let cells = "";
      for (let d = a; d <= b; d++) {
        const k = iso(cy, cm, d), ev = on(k);
        cells += `<button type="button" data-day="${k}" aria-pressed="${k === picked}" class="${k === today ? "today" : ""}" style="grid-column:${d - from + 1}" aria-label="${cm + 1}월 ${d}일${ev.length ? ", " + ev.map((e) => EV[kind(e)]).join(", ") : ""}"><span>${d}</span></button>`;
      }
      h += `<div class="week" style="--n:${ends.length || 1}">${cells}${bars}</div>`;
    }
    $("calGrid").innerHTML = h;
    detail();
  }
  const month = (n) => { const d = new Date(cy, cm + n, 1); cy = d.getFullYear(); cm = d.getMonth(); picked = cy === now.getFullYear() && cm === now.getMonth() ? today : iso(cy, cm, 1); calendar(); };
  $("calPrev").onclick = () => month(-1);
  $("calNext").onclick = () => month(1);
  $("calGrid").onclick = (e) => {
    const b = e.target.closest("button"); if (!b) return;
    picked = b.dataset.day;
    $("calGrid").querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b));
    detail();
  };
  calendar();

  /* ---------- 5. 갤러리 ---------- */
  const T = S.galleryTypes, typeOf = (id) => T.find((t) => t.id === id) || { label: "샘플" };
  $("galBody").innerHTML = `<div class="tabs" role="group" aria-label="작업 유형">${[{ id: "all", label: "전체" }, ...T].map((t, i) => `<button type="button" data-type="${esc(t.id)}" aria-pressed="${!i}">${esc(t.label)}</button>`).join("")}</div><div class="collage" id="collage"></div>`;
  let shownList = [];
  function gallery(type) {
    shownList = S.gallery.filter((g) => type === "all" || g.type === type);
    const ghosts = shownList.length ? [] : Array(4).fill(type === "all" ? "head" : type);
    $("collage").innerHTML = shownList.map((g, i) => `<div class="piece ${esc(g.type)} ${g.cutout ? "is-cut" : "is-photo"}"><button type="button" data-i="${i}"><img src="${esc(g.thumb || g.image)}" alt="${esc(typeOf(g.type).label)} ${i + 1} 크게 보기" loading="lazy" decoding="async" draggable="false"></button>${g.note ? `<small>${esc(g.note)}</small>` : ""}</div>`).join("")
      + ghosts.map((t) => `<div class="piece ${t} is-photo">${blank(typeOf(t).label + " 준비 중")}</div>`).join("")
      + (shownList.length ? "" : stk("star", "left:1%;bottom:-20px;width:84px;rotate:-14deg") + stk("flower", "right:0;top:-26px;width:86px;rotate:12deg") + stk("bow", "right:30%;bottom:-24px;width:104px;rotate:-6deg"));
  }
  gallery("all");
  $("galBody").querySelector(".tabs").onclick = (e) => {
    const b = e.target.closest("button"); if (!b) return;
    b.parentElement.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b));
    gallery(b.dataset.type);
  };
  // 샘플 확대: 주변을 어둡게 하고 그림만 크게 보여준다. dialog 라서 아트머그의 다른 요소보다 항상 위에 뜬다.
  // 앞·뒤 그림을 미리 옆에 붙여 두고 줄 전체를 밀어서, 넘길 때 빈 화면 없이 이어진다.
  const light = $("light"), track = $("lightTrack");
  let lightAt = 0, pics = [], settle = null, settleTimer = 0;
  const at = (i) => (i + shownList.length) % shownList.length;
  function slide(i) {
    const g = shownList[at(i)], f = document.createElement("figure");
    f.className = g.type;
    f.innerHTML = `<div class="light-pic"><img src="${esc(g.image)}" alt="${esc(typeOf(g.type).label)} ${at(i) + 1}" decoding="async" draggable="false">${g.note ? `<figcaption>${esc(g.note)}</figcaption>` : ""}</div>`;
    // 옆 그림도 미리 풀어 두어 넘기는 순간에 멈칫하지 않게 한다
    f.querySelector("img").decode?.().catch(() => {});
    // 큰 그림이 도착하기 전에는 목록의 작은 그림을 먼저 보여준다
    if (g.thumb) f.querySelector("img").style.backgroundImage = `url("${g.thumb}")`;
    return f;
  }
  function line() {
    pics.forEach((f, i) => { f.style.left = (pics.length > 1 ? i - 1 : 0) * 100 + "%"; f.inert = pics.length > 1 && i !== 1; });
    $("lightN").textContent = `${lightAt + 1} / ${shownList.length}`;
  }
  const push = (x, smooth) => { track.style.transition = smooth && !still ? "" : "none"; track.style.transform = `translateX(${x})`; };
  function finish() { clearTimeout(settleTimer); if (settle) { const f = settle; settle = null; f(); void track.offsetWidth; } }
  function enlarge(i) {
    finish();
    lightAt = at(i);
    pics = shownList.length > 1 ? [slide(i - 1), slide(i), slide(i + 1)] : [slide(i)];
    track.replaceChildren(...pics);
    push("0px");
    line();
    light.querySelectorAll(".light-go").forEach((b) => (b.hidden = shownList.length < 2));
    if (!light.open) { light.showModal(); app.classList.add("paused"); }
  }
  function turn(d) {
    if (shownList.length < 2) return;
    finish();
    push(-d * 100 + "%", true);
    lightAt = at(lightAt + d);
    $("lightN").textContent = `${lightAt + 1} / ${shownList.length}`;
    settle = () => {
      const next = slide(lightAt + d);
      if (d > 0) { pics.shift().remove(); pics.push(next); } else { pics.pop().remove(); pics.unshift(next); }
      track.append(next);
      line();
      push("0px");
    };
    settleTimer = setTimeout(finish, still ? 0 : 460);
  }
  $("collage").onclick = (e) => { const b = e.target.closest("[data-i]"); if (b) enlarge(+b.dataset.i); };
  let drag = null, swiped = false;
  light.addEventListener("pointerdown", (e) => {
    swiped = false;
    if (drag || !e.isPrimary || e.button || e.target.closest("button")) return;
    drag = { id: e.pointerId, x: e.clientX, t: e.timeStamp, d: 0 };
  });
  light.addEventListener("pointermove", (e) => {
    if (!drag || e.pointerId !== drag.id || shownList.length < 2) return;
    drag.d = e.clientX - drag.x;
    if (!swiped && Math.abs(drag.d) > 8) { swiped = true; finish(); light.setPointerCapture(e.pointerId); }
    if (swiped) push(drag.d + "px");
  });
  const release = (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const { d, t } = drag;
    drag = null;
    if (!swiped) return;
    void track.offsetWidth;
    const fast = Math.abs(d) > 24 && Math.abs(d) / (e.timeStamp - t) > 0.4;
    if (e.type === "pointerup" && (Math.abs(d) > light.clientWidth * 0.18 || fast)) turn(d < 0 ? 1 : -1);
    else push("0px", true);
  };
  light.addEventListener("pointerup", release);
  light.addEventListener("pointercancel", release);
  light.addEventListener("click", (e) => {
    if (swiped) { swiped = false; return; }
    const b = e.target.closest("[data-light]");
    if (b && +b.dataset.light) turn(+b.dataset.light);
    else if (b || !e.target.closest(".light-pic")) light.close();
  });
  light.addEventListener("close", () => { drag = null; finish(); track.replaceChildren(); pics = []; app.classList.remove("paused"); });
  light.addEventListener("keydown", (e) => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); turn(d); } });
  light.addEventListener("wheel", (e) => e.preventDefault(), { passive: false });

  /* ---------- 6. 가격 ---------- */
  const P = S.price;
  const table = (cap, head, rows) => `<div class="tbl"><table><caption>${cap}</caption><thead><tr>${head.map((h) => `<th scope="col">${h}</th>`).join("")}</tr></thead><tbody>${rows.map((r) => `<tr><th scope="row">${r[0]}</th>${r.slice(1).map((c) => `<td>${c}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
  const prod = (p) => [esc(p.name), esc(p.file), `<b>${won(p.price)}</b>`];
  $("priceBody").innerHTML = `<div class="price-main">
      ${table("기본 세트", ["구성", "제공 파일", "가격"], P.sets.map(prod))}
      ${table("단일 구성", ["구성", "제공 파일", "가격"], P.singles.map(prod))}</div>
    <div class="price-side">
      ${table("추가 옵션", ["옵션", "추가금"], [[`${esc(P.confirm.name)} <small>${esc(P.confirm.note)}</small>`, `<b>${plus(P.confirm.price)}</b>`], ...P.extras.map((x) => [esc(x.name), `<b>${plus(x.price)}</b>`])])}
      ${table("사용 용도", ["용도", "전체 금액 기준"], P.usage.map((u) => [esc(u.name), u.times === 1 ? "추가 배수 없음" : `<b>×${u.times}</b>`]))}</div>
    <div class="notes three">
      <div class="note pink"><h3>협업 할인</h3><p>${esc(C.benefit)}</p></div>
      <div class="note yellow"><h3>수정 안내</h3><p class="big" lang="en">${esc(S.revision.big)}</p><p>${esc(S.revision.text)}</p></div>
      <div class="note blue"><h3>별도 문의 항목</h3><p>${tba(P.inquiry)}</p></div>
    </div>
    <p class="row"><button class="btn" type="button" data-open="usage">사용 용도·이용 규정</button><button class="btn" type="button" data-open="rules">작업 규정 보기</button><a class="btn pink" href="#apply">견적 내고 신청하기</a></p>`;

  /* ---------- 7. 개인작 판매 ---------- */
  const items = S.shop.items;
  // 한 칸에 한 작품씩 보여주고 옆으로 밀어서 넘긴다. 본문과 팝업이 같은 슬라이드를 쓴다.
  const slides = () => `<div class="slider" role="group" aria-label="개인작 목록"><div class="track" tabindex="0">${items.map((g, i) => `<article class="slide ${g.status === "SOLD OUT" ? "sold" : ""}" aria-label="${i + 1} / ${items.length}">
      <button class="thumb" type="button" data-item="${i}" aria-label="${esc(g.title)} 상세 보기">${g.cut || g.view ? `<img class="${g.cut ? "cut" : ""}" src="${esc(g.cut || g.view)}" alt="" loading="lazy" decoding="async" draggable="false">` : blank("이미지 등록 예정")}</button>
      <div>${badge(g.status, "판매 상태 미정")}<h3>${esc(g.title)}</h3><p class="cost">${won(g.price)}</p><p>${tba(g.short, "설명 작성 예정")}</p>
      <p class="row"><button class="btn pink" type="button" data-item="${i}">상세 보기</button></p></div></article>`).join("")}</div>
    <div class="slide-ctl"><button type="button" data-go="-1" aria-label="이전 개인작">◀</button><span class="counter" aria-live="polite"></span><button type="button" data-go="1" aria-label="다음 개인작">▶</button></div></div>`;
  let shopAt = 0;
  function slider(box, { n, start = 0, onShow }) {
    const track = box.querySelector(".track"), [prev, next] = box.querySelectorAll("[data-go]");
    let at = Math.min(start, n - 1);
    const show = () => {
      onShow(at);
      box.querySelector(".counter").textContent = `${at + 1} / ${n}`;
      prev.disabled = at === 0; next.disabled = at === n - 1;
      // 화면 밖 작품의 버튼은 키보드로 잡히지 않게 한다
      [...track.children].forEach((s, i) => (s.inert = i !== at));
    };
    const go = (i, quick) => { at = Math.max(0, Math.min(n - 1, i)); track.scrollTo({ left: at * track.clientWidth, behavior: quick || still ? "auto" : "smooth" }); show(); };
    let timer;
    track.addEventListener("scroll", () => { clearTimeout(timer); timer = setTimeout(() => { if (!track.clientWidth || track.classList.contains("drag")) return; at = Math.max(0, Math.min(n - 1, Math.round(track.scrollLeft / track.clientWidth))); show(); }, 90); }, { passive: true });
    prev.onclick = () => go(at - 1);
    next.onclick = () => go(at + 1);
    track.addEventListener("keydown", (e) => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); go(at + d); } });
    // 마우스로 끌어서 넘기기 (터치는 브라우저 기본 스크롤)
    track.addEventListener("pointerdown", (e) => {
      if (e.pointerType !== "mouse" || e.button) return;
      const x = e.clientX, from = track.scrollLeft, first = at;
      let moved = 0;
      const move = (ev) => { moved = ev.clientX - x; if (Math.abs(moved) > 5) { track.classList.add("drag"); track.scrollLeft = from - moved; } };
      const up = () => {
        removeEventListener("pointermove", move); removeEventListener("pointerup", up); removeEventListener("pointercancel", up);
        if (Math.abs(moved) <= 5) return;
        const stop = (ev) => { ev.stopPropagation(); ev.preventDefault(); };
        track.addEventListener("click", stop, { capture: true, once: true });
        setTimeout(() => { track.removeEventListener("click", stop, true); track.classList.remove("drag"); }, 350);
        go(first + (Math.abs(moved) > 50 ? (moved < 0 ? 1 : -1) : 0));
      };
      addEventListener("pointermove", move); addEventListener("pointerup", up); addEventListener("pointercancel", up);
    });
    // 창 크기가 바뀌어도 같은 작품에 머문다
    let w = 0;
    new ResizeObserver(() => { if (track.clientWidth && track.clientWidth !== w) { w = track.clientWidth; go(at, true); } }).observe(track);
    show();
  }
  $("shopBody").innerHTML = `<p class="lead">커미션 샘플과 별도로, 쿠시의 개인작을 분양하는 공간입니다.</p>
    <div class="store"><div class="awning" aria-hidden="true"></div>${slides()}${stk("star", "left:-14px;bottom:-16px;width:76px;rotate:-12deg")}${stk("bow", "right:-16px;bottom:-20px;width:98px;rotate:9deg")}</div>
    <p class="row end"><button class="btn" type="button" data-open="shop">PERSONAL SHOP 창으로 보기</button></p>`;
  const shopSlider = (box, start) => slider(box, { n: items.length, start, onShow: (i) => (shopAt = i) });
  shopSlider($("shopBody"));
  const shop = () => ({ id: "shop", title: "PERSONAL SHOP", tone: "lav", width: 720, content: slides() });
  const itemWin = (i) => {
    const g = items[i];
    return { id: "item-" + i, title: g.title, tone: "", width: 760, content: `<div class="viewer">${g.view ? `<img src="${esc(g.view)}" alt="${esc(g.title)}">` : blank("이미지 등록 예정")}
      <div>${badge(g.status, "판매 상태 미정")}<h3>${esc(g.title)}</h3><p class="cost">${won(g.price)}</p>
      ${g.text.length ? g.text.map((t) => `<p>${esc(t)}</p>`).join("") : `<p>${tba(null, "상세 설명 작성 예정")}</p>`}
      <dl class="kv"><div><dt>제공 파일 및 구성</dt><dd>${tba(g.files)}</dd></div><div><dt>구매 방법</dt><dd>${tba(S.shop.howToBuy)}</dd></div></dl>
      <p class="hint">이 페이지에서는 결제가 이루어지지 않습니다.</p>
      <p class="row">${g.status === "AVAILABLE" ? `<button class="btn pink" type="button" data-ask="${i}">구매 신청하기</button>` : ""}</p></div></div>` };
  };

  /* ---------- 하위 창 ---------- */
  const given = (groups) => `<div class="given">${groups.map((g) => `<section><h4>${esc(g.name)}</h4>${g.files.map((f) => `<p>${f.when ? `<small>${esc(f.when)}</small>` : ""}<b>${esc(f.file)}</b>${f.note ? `<small>${esc(f.note)}</small>` : ""}</p>`).join("")}</section>`).join("")}</div>`;
  const rules = () => ({ id: "rules", title: "작업 규정", width: 640, content: `<h3 class="sub">작업 기간</h3><p>${esc(S.period.text)}</p><p>${esc(imp.text)}</p><h3 class="sub">수정 횟수</h3><p>${esc(S.revision.text)}</p>` + S.delivery.map((d) => `<h3 class="sub">${esc(d.title)}</h3>${d.groups ? given(d.groups) : `<ul class="list">${d.list.map((l) => `<li>${esc(l)}</li>`).join("")}</ul>`}`).join("") + `<p class="note yellow">${esc(S.backup)}</p>` });
  // 사용 용도: 배수와 계산 예시, 그 아래에 이용 규정을 항목별로 접어서 보여준다
  const mood = (t) => (/금지|불가|제외/.test(t) ? "no" : /조건|별도|협의|동의|필요/.test(t) ? "ask" : /허용|가능|없음/.test(t) ? "ok" : "");
  const term = (t, i) => `<details class="term"${i ? "" : " open"}><summary>${i + 1}. ${esc(t.title)}</summary><dl>${t.rows.map((r) => `<div><dt>${esc(r.name)}</dt><dd>${r.rule ? `<b class="rule ${mood(r.rule)}">${esc(r.rule)}</b>` : ""}${r.text ? `<span>${esc(r.text)}</span>` : ""}</dd></div>`).join("")}</dl>${t.notes.length ? `<div class="term-note">${t.noteTitle ? `<h4>${esc(t.noteTitle)}</h4>` : ""}<ul class="list">${t.notes.map((n) => `<li>${esc(n)}</li>`).join("")}</ul></div>` : ""}</details>`;
  const usage = () => {
    const ex = P.singles.find((p) => p.price) || P.sets.find((p) => p.price), terms = S.terms || [];
    return { id: "usage", title: "사용 용도·이용 규정", tone: "blue", width: 720, content: `<p class="lead">고른 상품과 옵션을 모두 더한 금액에 용도별 배수가 적용됩니다.</p>
      <div class="uses">${P.usage.map((u) => `<section><b class="times">${u.times === 1 ? "기본" : "×" + u.times}</b><div><h4>${esc(u.name)}</h4>${u.text ? `<p>${esc(u.text)}</p>` : ""}${ex ? `<small>예) ${esc(ex.name)} ${won(ex.price)}${u.times === 1 ? "" : ` × ${u.times} = <b>${won(ex.price * u.times)}</b>`}</small>` : ""}</div></section>`).join("")}</div>
      ${terms.length ? `<h3 class="sub">이용 규정</h3>${terms.map(term).join("")}` : ""}
      <p class="row"><button class="btn" type="button" data-open="rules">작업 규정 보기</button></p>` };
  };
  const faq = () => ({ id: "faq", title: "자주 묻는 질문", tone: "blue", width: 600, content: S.faq.map((f, i) => `<div class="faq"><button type="button" aria-expanded="false" aria-controls="faq-${i}">${esc(f.q)}</button><div class="faq-a" id="faq-${i}"><p>${esc(f.a)}</p></div></div>`).join("") });
  const important = () => ({ id: "important", title: "중요 공지", tone: "yellow", width: 440, content: `<div class="alert"><svg aria-hidden="true"><use href="#s-star"/></svg><div><h3>${esc(imp.title)}</h3><p>${esc(imp.text)}</p></div></div>` });
  const OPEN = { profile, shop, rules, usage, faq, important };

  root.addEventListener("click", (e) => {
    const t = e.target.closest("[data-open],[data-item],[data-ask],[data-zoom],[data-swap]");
    if (!t) return;
    if (t.dataset.open === "collab") showWorks(false, workAt);
    else if (t.dataset.swap) swap(t);
    else if (t.dataset.zoom) showWorks(true, +t.dataset.zoom);
    else if (t.dataset.open) { const w = WM.open(OPEN[t.dataset.open]()); if (w.id === "shop") shopSlider(w.body, shopAt); }
    else if (t.dataset.item) WM.open(itemWin(+t.dataset.item));
    else ask(+t.dataset.ask);
  });

  /* ---------- 8. 신청서 ---------- */
  const F = S.form, online = !!safe(F.endpoint) && /^http/i.test(F.endpoint);
  const pick = (type, name, val, title, sub, attr = "") => `<label class="pick"><input type="${type}" name="${name}" value="${esc(val)}" ${attr}><span><b>${esc(title)}</b>${sub ? `<small>${esc(sub)}</small>` : ""}</span></label>`;
  const REQ = '<em class="req">필수</em>';
  $("applyBody").innerHTML = `<form id="form" novalidate>
    <fieldset><legend>신청자 정보</legend>
      <label for="fName">아트머그 닉네임 ${REQ}<input id="fName" autocomplete="nickname" placeholder="아트머그에서 쓰는 닉네임을 적어주세요"></label>
      <p class="hint">아트머그 규정상 결제 전에는 SNS나 연락처를 교환할 수 없어요. 신청서에 연락처를 적지 말아주세요.</p></fieldset>
    <fieldset id="gType"><legend>신청 유형 ${REQ}</legend><p class="hint">세트는 하나만, 단일 구성은 여러 개 고를 수 있어요. 상담만 신청해도 됩니다.</p>
      <h4>기본 세트</h4><div class="picks">${P.sets.map((p, i) => pick("checkbox", "set", i, p.name, `${won(p.price)} · ${p.file}`)).join("")}</div>
      <h4>단일 구성</h4><div class="picks">${P.singles.map((p, i) => pick("checkbox", "single", i, p.name, won(p.price))).join("")}</div>
      <h4>상담</h4><div class="picks three">${S.consults.map((c, i) => pick("checkbox", "consult", i, c.name, c.text)).join("")}</div>
      <h4>개인작을 구매하고 싶어요</h4><div class="picks" id="shopPick">${items.map((g, i) => pick("checkbox", "shop", i, g.title, g.status === "AVAILABLE" ? `${won(g.price)} · ${g.files || ""}` : STATUS[g.status] || "판매 상태 미정", g.status === "AVAILABLE" ? "" : "disabled")).join("")}</div>
      <p class="hint" id="swapMsg" aria-live="polite"></p></fieldset>
    <fieldset><legend>캐릭터와 작업 내용</legend><div class="two">
      <label for="fChar">캐릭터 이름<input id="fChar" placeholder="캐릭터 이름"></label>
      <label for="fLink">캐릭터 자료 링크<input id="fLink" type="url" placeholder="https://..."></label>
      <label for="fStyle" class="wide">작업 요청 사항<textarea id="fStyle" rows="7" placeholder="원하는 분위기·색감·표정과 꼭 들어가야 하는 요소를 자유롭게 적어주세요."></textarea></label>
      <label for="fLens" class="wide" id="lensBox" hidden>렌즈에 들어가야 하는 요소<textarea id="fLens" rows="4" placeholder="렌즈 색상, 동공 모양, 하이라이트, 문양처럼 꼭 들어가야 하는 요소를 적어주세요."></textarea></label>
      <div class="wide"><label for="fFiles">참고 자료 첨부</label><div class="drop" id="drop"><input id="fFiles" type="file" multiple accept="image/*,.pdf,.zip,.psd,.txt"><p>파일을 끌어다 놓거나 눌러서 선택하세요. <small>파일당 ${F.maxFileMB}MB까지</small></p></div><ul class="files" id="files"></ul>
      ${online ? "" : '<p class="hint">첨부 파일은 복사되지 않아요. 신청서에는 파일 이름만 적히니, 문의를 보낼 때 파일을 직접 첨부해주세요.</p>'}</div></div></fieldset>
    <fieldset><legend>추가 옵션과 일정</legend>
      <div class="count"><span><b>${esc(P.confirm.name)}</b><small>${esc(P.confirm.note)} ${plus(P.confirm.price)}</small></span><button type="button" id="cMinus" aria-label="컨펌 횟수 줄이기">−</button><output id="cCount">0</output><button type="button" id="cPlus" aria-label="컨펌 횟수 늘리기">+</button></div>
      <div class="picks">${P.extras.map((x, i) => pick("checkbox", "extra", i, x.name, plus(x.price))).join("")}</div>
      <div class="two"><label for="fUse">사용 용도<select id="fUse"><option value="">선택 안 함</option>${P.usage.map((u, i) => `<option value="${i}">${esc(u.name)} · ${u.times === 1 ? "추가 배수 없음" : "×" + u.times}</option>`).join("")}</select></label>
      <label for="fDisc">협업 작가 할인<select id="fDisc"><option value="">선택 안 함</option><option value="1">${esc(P.discount.label)} ${won(-P.discount.price)} 할인</option></select></label>
      <label for="fDue">희망 마감일<input id="fDue" type="date" min="${today}"></label>
      <label for="fEtc" class="wide">기타 요청 사항<textarea id="fEtc" rows="4" placeholder="추가로 전달할 내용을 적어주세요."></textarea></label></div></fieldset>
    <div class="total"><div><span>내가 고른 항목</span><div id="chosen" class="chosen"></div></div><p><span>예상 견적</span><strong id="sum" aria-live="polite"></strong></p></div>
    <label class="agree" for="fAgree"><input id="fAgree" type="checkbox"><span>작업 규정(작업 기간, 수정 횟수, 사용 범위, 파일 전달)과 이용 규정을 확인했고 동의합니다. ${REQ}</span></label>
    <p class="row end"><button class="btn" type="button" data-open="rules">작업 규정 보기</button><button class="btn" type="button" data-open="usage">사용 용도·이용 규정</button><button class="btn" type="button" data-open="faq">자주 묻는 질문</button></p>
    ${online ? "" : '<p class="note blue">지금은 신청서를 <b>복사해서 보내는 방식</b>이에요. 아래 버튼으로 복사한 뒤 아트머그의 ‘문의 및 답변’에 붙여 넣어주세요. 복사만으로는 접수되지 않습니다.</p>'}
    <p class="row end"><button class="btn" type="button" id="resetForm">초기화</button><button class="btn pink large" type="submit" id="send">${online ? "신청서 보내기" : "신청서 복사하기"}</button></p>
    <p class="msg" id="msg" role="status"></p>
    <details class="preview"><summary>작성 내용 미리보기</summary><textarea id="out" rows="14" readonly aria-label="신청서 미리보기"></textarea></details></form>`;

  const form = $("form");
  let count = 0, files = [];
  const checked = (n) => [...form.querySelectorAll(`[name=${n}]:checked`)];
  function quote() {
    const it = [];
    checked("set").forEach((el) => it.push({ ...P.sets[el.value], el }));
    checked("single").forEach((el) => it.push({ ...P.singles[el.value], el }));
    checked("shop").forEach((el) => it.push({ ...items[el.value], name: items[el.value].title, el }));
    checked("extra").forEach((el) => it.push({ ...P.extras[el.value], el, opt: 1 }));
    if (count) it.push({ name: `${P.confirm.name} ${count}회`, price: count * P.confirm.price, opt: 1, off: () => (count = 0) });
    if ($("fDisc").value) it.push({ ...P.discount, opt: 1, off: () => ($("fDisc").value = "") });
    const use = $("fUse").value === "" ? null : P.usage[$("fUse").value];
    return { it, use, total: Math.max(0, it.reduce((a, b) => a + b.price, 0)) * (use ? use.times : 1) };
  }
  const v = (id) => $(id).value.trim() || "미작성";
  function text() {
    const q = quote(), con = checked("consult").map((el) => "· " + S.consults[el.value].name);
    return `[쿠시 커미션 신청서]

아트머그 닉네임 : ${v("fName")}

개인작 구매
${checked("shop").map((el) => "· " + items[el.value].title).join("\n") || "· 선택 없음"}

상담 선택
${con.join("\n") || "· 선택 없음"}

신청 상품 및 옵션
${q.it.map((i) => `· ${i.name} (${plus(i.price)})`).join("\n") || "· 선택 없음"}

용도 : ${q.use ? q.use.name + (q.use.times > 1 ? ` ×${q.use.times}` : "") : "선택 없음"}
예상 견적 : ${won(q.total)}
희망 마감일 : ${v("fDue")}

캐릭터 이름 : ${v("fChar")}
캐릭터 자료 링크 : ${v("fLink")}
작업 요청 사항 : ${v("fStyle")}${$("lensBox").hidden ? "" : `\n렌즈 필수 요소 : ${v("fLens")}`}
첨부 파일 : ${files.map((f) => f.name).join(", ") || "없음"}
기타 요청 사항 : ${v("fEtc")}
작업·이용 규정 동의 : ${$("fAgree").checked ? "동의함" : "미동의"}`;
  }
  function refresh() {
    const q = quote();
    $("sum").textContent = won(q.total);
    $("cCount").textContent = count;
    $("lensBox").hidden = !q.it.some((i) => i.lens);
    const box = $("chosen");
    box.innerHTML = q.it.length ? "" : "<small>아직 고른 항목이 없어요.</small>";
    q.it.forEach((i) => {
      const b = document.createElement("button");
      b.type = "button"; b.textContent = i.name + " ×"; b.setAttribute("aria-label", i.name + " 선택 해제");
      b.onclick = () => { i.el ? (i.el.checked = false) : i.off(); refresh(); };
      box.append(b);
    });
    $("out").value = text();
  }
  function ask(i) {
    form.querySelector(`[name=shop][value="${i}"]`).checked = true;
    refresh();
    items.forEach((_, i) => WM.close("item-" + i));
    WM.close("shop");
    $("swapMsg").textContent = `${items[i].title} 구매를 신청서에 추가했어요.`;
    form.querySelector(`[name=shop][value="${i}"]`).focus({ preventScroll: true });
    scrollToEl($("shopPick"), true);
  }
  form.addEventListener("change", (e) => {
    const t = e.target;
    if (t.checked && t.name === "set") {
      const singles = checked("single");
      checked("set").forEach((x) => x !== t && (x.checked = false));
      singles.forEach((x) => (x.checked = false));
      $("swapMsg").textContent = singles.length ? "세트를 골라서 단일 구성 선택을 해제했어요." : "";
    } else if (t.checked && t.name === "single") {
      const sets = checked("set");
      sets.forEach((x) => (x.checked = false));
      $("swapMsg").textContent = sets.length ? "단일 구성을 골라서 세트 선택을 해제했어요." : "";
    }
    if (t.id === "fFiles") { addFiles(t.files); t.value = ""; }
    refresh();
  });
  form.addEventListener("input", (e) => { e.target.removeAttribute("aria-invalid"); $("out").value = text(); });
  $("cMinus").onclick = () => { count = Math.max(0, count - 1); refresh(); };
  $("cPlus").onclick = () => { count++; refresh(); };

  function addFiles(list) {
    const big = [];
    [...list].forEach((f) => (f.size > F.maxFileMB * 1048576 ? big.push(f.name) : files.push(f)));
    say(big.length ? `${F.maxFileMB}MB가 넘어 추가하지 못한 파일: ${big.join(", ")}` : "", !!big.length);
    drawFiles();
  }
  function drawFiles() {
    $("files").innerHTML = files.map((f, i) => `<li>${esc(f.name)} <small>${(f.size / 1048576).toFixed(1)}MB</small><button type="button" data-rm="${i}" aria-label="${esc(f.name)} 첨부 취소">×</button></li>`).join("");
    refresh();
  }
  $("files").onclick = (e) => { if (e.target.dataset.rm) { files.splice(+e.target.dataset.rm, 1); drawFiles(); } };
  const drop = $("drop");
  ["dragover", "dragleave", "drop"].forEach((n) => drop.addEventListener(n, (e) => { e.preventDefault(); drop.classList.toggle("over", n === "dragover"); if (n === "drop") addFiles(e.dataTransfer.files); }));

  function say(t, bad) { $("msg").textContent = t; $("msg").classList.toggle("bad", !!bad); }
  async function copy(t) {
    try { await navigator.clipboard.writeText(t); return true; } catch {
      form.querySelector(".preview").open = true;
      $("out").focus({ preventScroll: true }); $("out").select();
      try { return document.execCommand("copy"); } catch { return false; }
    }
  }
  function invalid() {
    for (const [id, m] of [["fName", "아트머그 닉네임을 적어주세요."]])
      if (!$(id).value.trim()) return [$(id), m];
    if (!checked("shop").length && !checked("set").length && !checked("single").length && !checked("consult").length) return [form.querySelector("[name=set]"), "신청 유형을 하나 이상 골라주세요."];
    if (!$("fLink").validity.valid) return [$("fLink"), "자료 링크는 https:// 로 시작하는 주소로 적어주세요."];
    if (!$("fAgree").checked) return [$("fAgree"), "작업 규정과 이용 규정에 동의해주세요."];
  }
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const bad = invalid();
    if (bad) { say(bad[1], true); bad[0].setAttribute("aria-invalid", "true"); bad[0].focus({ preventScroll: true }); scrollToEl(bad[0], true); return; }
    const body = text();
    if (!online) {
      const ok = await copy(body);
      say(ok ? "신청서를 복사했어요. 아트머그의 ‘문의 및 답변’에 붙여 넣어 보내야 접수됩니다." : "복사 권한이 막혔어요. 아래 미리보기 내용을 직접 복사해주세요.", !ok);
      return;
    }
    const data = new FormData();
    data.append("아트머그 닉네임", $("fName").value.trim());
    data.append("신청서", body);
    files.forEach((f, i) => data.append("첨부" + (i + 1), f, f.name));
    $("send").disabled = true;
    say("신청서를 보내는 중이에요.");
    try {
      const r = await fetch(F.endpoint, { method: "POST", body: data, headers: { Accept: "application/json" } });
      if (!r.ok) throw new Error(r.status);
      clear();
      say("신청서가 전송되었습니다. 확인 후 아트머그에서 안내드릴게요.");
    } catch {
      say("전송하지 못했어요. 작성한 내용은 그대로 있으니 다시 시도하거나, 아래 미리보기를 복사해 보내주세요.", true);
      form.querySelector(".preview").open = true;
    } finally { $("send").disabled = false; }
  });
  function clear() { form.reset(); count = 0; files = []; $("swapMsg").textContent = ""; drawFiles(); }
  $("resetForm").onclick = () => { clear(); say("신청서를 초기화했어요."); };
  refresh();

  /* ---------- 시작 ---------- */
  WM.open(profile(), true);
  // 화면보다 훨씬 긴 섹션을 통째로 움직이면 무거우므로 그 안의 카드만 떠오르게 한다
  reveal([...root.querySelectorAll(".sec")].filter((s) => s.offsetHeight < innerHeight * 1.6), "rv");
  if (!still && "IntersectionObserver" in window) {
    const near = new IntersectionObserver((list) => list.forEach((e) => e.target.classList.toggle("away", !e.isIntersecting)));
    root.querySelectorAll(".hero,.sec").forEach((s) => near.observe(s));
  }
  reveal(root.querySelectorAll(".mini, .facts>div, .steps li, .note, .tbl, .piece, .pick, .store, .photo"), "it");
  if (imp.popup && imp.autoOpen) WM.open(important());
  pin();

  /* ---------- 움직임 (기존 상세페이지에서 옮김) ---------- */
  root.addEventListener("click", (e) => {
    const b = e.target.closest(".faq>button");
    if (!b) return;
    const open = b.getAttribute("aria-expanded") !== "true";
    b.closest(".body").querySelectorAll(".faq").forEach((f) => {
      const on = open && f === b.parentElement, box = f.lastElementChild;
      f.firstElementChild.setAttribute("aria-expanded", on);
      box.style.maxHeight = on ? box.scrollHeight + "px" : "0px";
    });
  });

  if (!still) {
    // 커서 프레임: 원본 .ani 와 같은 1/6초 간격, 마우스가 상세페이지 위에 있을 때만
    if (cursorFrames.length > 1 && matchMedia("(pointer: fine)").matches) {
      // 페이지 전체가 아니라 마우스 바로 밑의 요소에만 커서를 바꿔 준다
      let f = 0, t = 0, spot = null;
      const normal = getComputedStyle(app).cursor;
      const leave = () => { if (spot) spot.style.cursor = spot === app ? cursorFrames[0] : ""; spot = null; };
      app.addEventListener("pointerover", (e) => {
        if (e.pointerType !== "mouse" || e.target === spot) return;
        leave();
        if (getComputedStyle(e.target).cursor !== normal) return;
        spot = e.target;
        spot.style.cursor = cursorFrames[f];
      });
      app.addEventListener("pointerenter", () => { clearInterval(t); t = setInterval(() => { f = (f + 1) % cursorFrames.length; if (spot) spot.style.cursor = cursorFrames[f]; }, 167); });
      app.addEventListener("pointerleave", () => { clearInterval(t); leave(); });
    }
    // 커서를 따라다니는 빛
    const aura = root.querySelector(".aura");
    let frame = 0, x = 0, y = 0, lit = false;
    app.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse") return;
      x = e.clientX; y = e.clientY;
      if (!lit) { lit = true; aura.style.opacity = ".6"; }
      if (!frame) frame = requestAnimationFrame(() => { aura.style.transform = `translate3d(${x - 95}px,${y - 95}px,0)`; frame = 0; });
    }, { passive: true });
    app.addEventListener("pointerleave", () => { lit = false; aura.style.opacity = "0"; });
    // 클릭 반짝임
    root.addEventListener("click", (e) => {
      if (!e.clientX && !e.clientY) return;
      const n = app.classList.contains("pc") ? 30 : 16, all = document.createDocumentFragment();
      for (let i = 0; i < n; i++) {
        const s = document.createElement("i"), a = (Math.PI * 2 * i) / n + Math.random() * 0.28, d = 42 + Math.random() * 82;
        s.className = "spark";
        s.style.cssText = `left:${e.clientX}px;top:${e.clientY}px;--x:${Math.cos(a) * d}px;--y:${Math.sin(a) * d}px;--s:${7 + Math.random() * 9}px;animation-delay:${i * 4}ms`;
        s.onanimationend = () => s.remove();
        all.append(s);
      }
      app.append(all);
    });
  }
};
