/* 쿠시 상세페이지 수정 페이지
   깃허브 저장소의 v2/data/site-data.js 와 v2/assets/uploads/ 를 쓴다.
   열쇠(토큰)는 이 브라우저 안에만 두고 api.github.com 에만 보낸다. */
(() => {
  "use strict";
  const REPO = "/repos/dPfl123/kushi-commission-page", BRANCH = "main", DIR = "v2/", FILE = DIR + "data/site-data.js", KEY = "kusi-edit-key";
  const $ = (id) => document.getElementById(id);
  const h = (tag, props = {}, ...kids) => {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(props)) k in e ? (e[k] = v) : e.setAttribute(k, v);
    e.append(...kids.flat().filter((x) => x != null));
    return e;
  };
  const copy = (o) => JSON.parse(JSON.stringify(o));

  let token = "", D = null, baseSha = null, saved = "", busy = false, tab = 0;
  const undo = [], opened = new WeakSet();
  const shots = new Map(); // 새로 고른 그림: 경로 → { blob, url, done }

  /* ---------- 내용 파일 읽고 쓰기 ---------- */
  const HEAD = "/* 쿠시 커미션 내용 파일. 수정 페이지(edit/)가 저장할 때마다 새로 씁니다.\n   직접 고칠 때는 모양(따옴표, 쉼표)을 그대로 지켜주세요. 안에 메모를 적으면 수정 페이지가 읽지 못합니다. */\n";
  const pack = (d) => HEAD + "window.SITE = " + JSON.stringify(d, null, 2) + ";\n";
  const unpack = (s) => {
    const i = s.indexOf("window.SITE");
    const d = JSON.parse(s.slice(s.indexOf("=", i) + 1).trim().replace(/;$/, ""));
    if (!d.hero || !d.notice || !d.price) throw new Error("format");
    d.events.forEach((e) => (e.type = e.type === "off" ? "off" : "work")); // 예전 종류는 두 가지로 모은다
    d.terms ||= []; // 이용 규정을 만들기 전의 내용
    return d;
  };
  const from64 = (b) => new TextDecoder().decode(Uint8Array.from(atob(b.replace(/\s/g, "")), (c) => c.charCodeAt(0)));
  const to64 = (blob) => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result.split(",")[1]); r.onerror = no; r.readAsDataURL(blob); });

  class Fail extends Error { constructor(status, text) { super(text); this.status = status; } }
  async function api(path, method = "GET", body) {
    let r;
    try {
      r = await fetch("https://api.github.com" + REPO + path, {
        method, cache: "no-store", body: body && JSON.stringify(body),
        headers: { Accept: "application/vnd.github+json", Authorization: "Bearer " + token, "X-GitHub-Api-Version": "2022-11-28" },
      });
    } catch { throw new Fail(0, "인터넷 연결을 확인해주세요."); }
    if (r.ok) return r.json();
    throw new Fail(r.status, r.status === 401 ? "열쇠가 맞지 않거나 기간이 지났어요. 새로 만들어주세요."
      : r.status === 403 || r.status === 404 ? "이 열쇠로는 저장소를 고칠 수 없어요. 저장소 선택과 Contents 권한(Read and write)을 확인해주세요."
      : `깃허브가 요청을 처리하지 못했어요. (${r.status}) 잠시 뒤 다시 시도해주세요.`);
  }
  const read = (ref) => api(`/contents/${FILE}?ref=${encodeURIComponent(ref)}`);

  /* ---------- 들어가기 ---------- */
  const store = (box) => { try { return window[box]; } catch { return null; } };
  const forget = () => ["sessionStorage", "localStorage"].forEach((b) => store(b)?.removeItem(KEY));
  async function enter() {
    const repo = await api("");
    if (!repo.permissions?.push) throw new Fail(403, "이 열쇠로는 읽기만 할 수 있어요. Contents 권한을 Read and write로 바꿔주세요.");
    const f = await read(BRANCH);
    baseSha = f.sha;
    start(unpack(from64(f.content)));
  }
  const why = (e) => (e instanceof Fail ? e.message : "내용 파일을 읽지 못했어요. 파일 모양이 바뀌었을 수 있어요.");
  $("loginForm").onsubmit = async (e) => {
    e.preventDefault();
    token = $("key").value.trim();
    if (!token) return ($("loginMsg").textContent = "열쇠를 넣어주세요.");
    $("loginMsg").textContent = "확인하는 중이에요…";
    try {
      await enter();
      forget();
      store($("keep").checked ? "localStorage" : "sessionStorage")?.setItem(KEY, token);
      $("key").value = "";
    } catch (x) { token = ""; $("loginMsg").textContent = why(x); }
  };
  $("look").onclick = async () => {
    token = "";
    try { start(unpack(await (await fetch("../data/site-data.js?t=" + Date.now(), { cache: "no-store" })).text())); } catch (x) { $("loginMsg").textContent = why(x); }
  };
  $("logout").onclick = () => { if (dirty() && !confirm("저장하지 않은 내용이 사라집니다. 나갈까요?")) return; forget(); saved = JSON.stringify(D); location.reload(); };

  function start(d) {
    D = d; saved = JSON.stringify(d); undo.length = 0;
    $("login").hidden = true; $("desk").hidden = false;
    draw(); state(token ? "" : "둘러보기: 저장은 되지 않아요."); show();
  }
  const dirty = () => D && JSON.stringify(D) !== saved;
  const state = (t) => { $("state").textContent = t; };
  function touch() {
    const d = dirty();
    $("save").disabled = busy || !d || !token;
    $("undo").disabled = busy || !undo.length;
    if (!busy) state(d ? (token ? "저장하지 않은 내용이 있어요." : "둘러보기: 저장은 되지 않아요.") : token ? "" : "둘러보기: 저장은 되지 않아요.");
    clearTimeout(touch.t); touch.t = setTimeout(show, 600);
  }
  const snap = () => { const s = JSON.stringify(D); if (undo.at(-1) !== s) { undo.push(s); if (undo.length > 60) undo.shift(); } };
  $("undo").onclick = () => { let s; const cur = JSON.stringify(D); do s = undo.pop(); while (s === cur && undo.length); if (s) { D = JSON.parse(s); draw(); touch(); } };
  addEventListener("beforeunload", (e) => { if (dirty() || busy) e.preventDefault(); });

  /* ---------- 그림 준비 ---------- */
  const stamp = () => new Date().toISOString().slice(0, 10) + "-" + Array.from(crypto.getRandomValues(new Uint8Array(4)), (b) => b.toString(16).padStart(2, "0")).join("");
  const src = (p) => (p ? shots.get(p)?.url || "../" + p : "");
  const toBlob = (c, q) => new Promise((ok, no) => c.toBlob((b) => (b ? ok(b) : no(new Error("blob"))), "image/webp", q));
  // w·h 크기의 판에 그림을 올린다. fit: 전체가 보이게(contain) / 꽉 차게(cover)
  function board(img, w, hh, { fit = "contain", white = false, x = 0.5, y = 0.5 } = {}) {
    const c = h("canvas", { width: Math.round(w), height: Math.round(hh) }), g = c.getContext("2d");
    const s = Math[fit === "cover" ? "max" : "min"](c.width / img.width, c.height / img.height);
    if (white) { g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); }
    g.imageSmoothingQuality = "high";
    g.drawImage(img, (c.width - img.width * s) * x, (c.height - img.height * s) * y, img.width * s, img.height * s);
    return c;
  }
  async function keep(canvas, q) {
    const blob = await toBlob(canvas, q), path = `assets/uploads/${stamp()}.${blob.type === "image/webp" ? "webp" : "png"}`;
    shots.set(path, { blob, url: URL.createObjectURL(blob) });
    return path;
  }
  // 그림을 부풀리지 않도록 원본보다 크게 만들지 않는다
  const RECIPE = {
    head: async (i) => { const n = Math.min(2000, Math.max(i.width, i.height)), c = board(i, n, n, { white: true }); return { image: await keep(c, 1), thumb: await keep(board(c, Math.min(800, n), Math.min(800, n)), 0.92) }; },
    lens: async (i) => { const n = Math.min(2000, Math.max(i.width, i.height * 1.5)), c = board(i, n, n / 1.5004, { white: true }), t = Math.min(900, n); return { image: await keep(c, 1), thumb: await keep(board(c, t, t / 1.5), 0.92) }; },
    square: async (i, pos, names) => { const n = Math.min(2000, Math.min(i.width, i.height)), c = board(i, n, n, { fit: "cover", ...pos }), t = Math.min(900, n); return { [names[0]]: await keep(c, 1), [names[1]]: await keep(board(c, t, t), 0.95) }; },
    free: async (i, max) => { const s = Math.min(1, max / Math.max(i.width, i.height)); return keep(board(i, i.width * s, i.height * s), 0.95); },
  };
  async function open(file) {
    try { return await createImageBitmap(file); } catch { throw new Error(`${file.name}: 열 수 없는 그림이에요. PNG, JPG, WEBP로 넣어주세요.`); }
  }
  async function working(job) {
    if (busy) return;
    busy = true; state("그림을 준비하는 중이에요…"); $("save").disabled = true; $("form").inert = true;
    let bad = "";
    try { await job(); } catch (e) { bad = e.message; }
    busy = false; $("form").inert = false; draw(); touch();
    if (bad) state(bad);
  }
  const picker = (label, onFiles, multiple = false) => h("label", { className: "btn small" }, label, h("input", { type: "file", accept: "image/png,image/jpeg,image/webp", multiple, onchange: (e) => { const f = [...e.target.files]; e.target.value = ""; if (f.length) onFiles(f); } }));

  /* ---------- 입력 칸 ---------- */
  const labelled = (label, input, hint) => h("label", { className: "f" }, h("span", {}, label), input, hint ? h("small", {}, hint) : null);
  const bind = (o, k, get) => ({ onfocus: snap, oninput: (e) => { o[k] = get(e.target); touch(); } });
  const text = (label, k, hint) => (o) => labelled(label, h("input", { type: "text", value: o[k] ?? "", ...bind(o, k, (t) => t.value || (o[k] === null ? null : "")) }), hint);
  const area = (label, k, hint) => (o) => labelled(label, h("textarea", { value: o[k] ?? "", ...bind(o, k, (t) => t.value || null) }), hint);
  const num = (label, k, hint, empty = null) => (o) => labelled(label, h("input", { type: "number", step: "any", value: o[k] ?? "", ...bind(o, k, (t) => (t.value === "" ? empty : Number(t.value))) }), hint);
  const date = (label, k, hint) => (o) => labelled(label, h("input", { type: "date", value: o[k] ?? "", ...bind(o, k, (t) => t.value || null) }), hint);
  const lines = (label, k, hint = "한 줄에 하나씩 적습니다.") => (o) => labelled(label, h("textarea", { value: (o[k] || []).join("\n"), ...bind(o, k, (t) => t.value.split("\n").map((s) => s.trim()).filter(Boolean)) }), hint);
  const bool = (label, k) => (o) => h("label", { className: "f bool" }, h("input", { type: "checkbox", checked: !!o[k], onchange: (e) => { snap(); o[k] = e.target.checked; touch(); } }), h("span", {}, label));
  const pick = (label, k, opts, hint) => (o) => {
    const s = h("select", { onchange: (e) => { snap(); o[k] = JSON.parse(e.target.value); touch(); draw(); } }, opts.map(([v, t]) => h("option", { value: JSON.stringify(v) }, t)));
    s.value = JSON.stringify(o[k] ?? null);
    return labelled(label, s, hint);
  };
  const row = (...fs) => (o) => h("div", { className: "row" }, fs.map((f) => f(o)));
  const at = (k, ...fs) => (o) => h("div", {}, fs.map((f) => f(o[k])));
  const thumb = (p) => (p ? h("img", { src: src(p), alt: "" }) : h("span", { className: "none" }, "그림 없음"));
  const photo = (label, k, max, hint) => (o) => h("div", { className: "pic" }, thumb(o[k]), h("div", {}, h("b", {}, label), hint ? h("small", {}, hint) : null, h("br"),
    picker(o[k] ? "바꾸기" : "그림 고르기", ([f]) => working(async () => { const p = await RECIPE.free(await open(f), max); snap(); o[k] = p; })),
    o[k] ? h("button", { type: "button", className: "btn small", onclick: () => { snap(); o[k] = null; draw(); touch(); } }, "빼기") : null));
  // 협업 사진: 1:1 로 자르고, 정사각형이 아니면 자를 위치를 고른다
  const cuts = new WeakMap();
  const square = (label, k, hint) => (o) => {
    const names = [k, k + "Thumb"], cut = cuts.get(o)?.[k];
    const set = async (img, pos) => { const r = await RECIPE.square(img, pos, names); snap(); Object.assign(o, r); cuts.set(o, { ...cuts.get(o), [k]: { img, ...pos } }); };
    const wide = cut && cut.img.width > cut.img.height, off = cut && cut.img.width !== cut.img.height;
    return h("div", { className: "pic" }, thumb(o[names[1]] || o[k]), h("div", {}, h("b", {}, label), h("small", {}, hint), h("br"),
      picker(o[k] ? "바꾸기" : "그림 고르기", ([f]) => working(async () => set(await open(f), { x: 0.5, y: 0.5 }))),
      off ? h("label", { className: "f" }, h("span", {}, wide ? "자를 위치 (왼쪽 ↔ 오른쪽)" : "자를 위치 (위 ↔ 아래)"), h("input", { type: "range", min: 0, max: 100, value: (wide ? cut.x : cut.y) * 100, onchange: (e) => working(() => set(cut.img, wide ? { x: e.target.value / 100, y: 0.5 } : { x: 0.5, y: e.target.value / 100 })) })) : null));
  };
  function move(list, i, j) { if (j < 0 || j >= list.length) return; snap(); [list[i], list[j]] = [list[j], list[i]]; draw(); touch(); }
  const small = (t, label, onclick, disabled = false) => h("button", { type: "button", className: "btn small", ariaLabel: label, title: label, onclick, disabled }, t);
  // 여러 개를 넣고 빼고 순서를 바꾸는 목록
  const list = (label, k, name, make, fields, first) => (o) => {
    const L = o[k];
    return h("div", { className: "sub" }, h("b", {}, label), L.map((it, i) => {
      const on = opened.has(it), title = name(it) || "(제목 없음)";
      return h("div", { className: "item" }, h("header", {},
        h("button", { type: "button", className: "name", ariaExpanded: String(on), onclick: () => { on ? opened.delete(it) : opened.add(it); draw(); } }, title),
        small("▲", title + " 위로", () => move(L, i, i - 1), !i), small("▼", title + " 아래로", () => move(L, i, i + 1), i === L.length - 1),
        small("삭제", title + " 삭제", () => { snap(); L.splice(i, 1); draw(); touch(); })),
      on ? h("div", { className: "in" }, (typeof fields === "function" ? fields(it) : fields).map((f) => f(it))) : null);
    }), h("button", { type: "button", className: "btn small", onclick: () => { snap(); const n = make(); first ? L.unshift(n) : L.push(n); opened.add(n); draw(); touch(); } }, "+ 추가"));
  };
  const shotsOf = (type, label) => () => {
    const G = D.gallery, own = G.filter((g) => g.type === type);
    const swap = (a, b) => { snap(); const i = G.indexOf(a), j = G.indexOf(b); G[i] = b; G[j] = a; draw(); touch(); };
    return h("div", {}, h("div", { className: "add" }, picker(`+ ${label} 추가`, (files) => working(async () => {
      const add = [];
      for (const f of files) add.push({ type, ...(await RECIPE[type](await open(f))) });
      snap(); const i = G.findIndex((g) => g.type === type); G.splice(i < 0 ? G.length : i, 0, ...add);
    }), true)), h("div", { className: "shots" }, own.map((g, i) => h("div", { className: "shot " + type }, h("img", { src: src(g.thumb || g.image), alt: `${label} ${i + 1}`, loading: "lazy" }),
      h("input", { type: "text", placeholder: "작은 설명 (선택)", ariaLabel: `${label} ${i + 1} 설명`, value: g.note ?? "", onfocus: snap, oninput: (e) => { if (e.target.value) g.note = e.target.value; else delete g.note; touch(); } }),
      small("◀", "앞으로", () => swap(g, own[i - 1]), !i), small("▶", "뒤로", () => swap(g, own[i + 1]), i === own.length - 1), small("삭제", `${label} ${i + 1} 삭제`, () => { snap(); G.splice(G.indexOf(g), 1); draw(); touch(); })))));
  };

  /* ---------- 화면 구성 ---------- */
  const OPEN = [["OPEN", "접수 가능 (OPEN)"], ["LIMITED", "잔여 슬롯 적음 (LIMITED)"], ["FULL", "마감 (FULL)"], ["CLOSED", "접수 중단 (CLOSED)"], ["WAITING", "대기 접수 (WAITING)"], [null, "미정"]];
  const SALE = [["AVAILABLE", "판매 중"], ["RESERVED", "예약 중"], ["SOLD OUT", "판매 완료"], [null, "미정"]];
  const EVENT = [["work", "작업중"], ["off", "휴무/기타작업"]];
  const won = (n) => (n == null ? "가격 미정" : Number(n).toLocaleString("ko-KR") + "원");
  const both = [text("제목", "title"), area("내용", "text")];
  const product = [text("이름", "name"), text("제공 파일", "file"), num("가격 (원)", "price"), bool("신청서에 렌즈 칸 열기", "lens")];
  const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
  // [이름, 미리보기에서 보여줄 곳, 상자들] / 상자: [제목, 안내, 대상, 칸들]
  const TABS = [
    ["공지", "notice", [
      ["접수 상태", "", () => D.notice, [pick("상태", "status", OPEN), text("덧붙일 말", "statusText", "비워두면 보이지 않습니다.")]],
      ["공지", "", () => D.notice, [list("공지 칸", "boards", (b) => b.title, () => ({ title: "", date: null, text: null }), [text("제목", "title"), text("날짜", "date", "비워두면 보이지 않습니다."), area("내용", "text", "비워두면 ‘현재 등록된 안내가 없습니다.’로 보입니다.")])]],
      ["중요 공지", "", () => D.notice.important, [...both, bool("팝업으로 보기 버튼 넣기", "popup"), bool("들어오면 바로 팝업 띄우기", "autoOpen")]],
      ["신청 전에 꼭 읽어주세요", "", () => D.notice, [list("안내", "mustRead", (m) => m.title, () => ({ title: "", text: "" }), both)]],
      ["작업 과정", "", () => D, [list("순서", "process", (p) => p.title, () => ({ title: "", text: "" }), both)]],
    ]],
    ["첫 화면·소개", "top", [
      ["첫 화면", "", () => D.hero, [text("제목", "title"), text("작은 제목", "sub"), area("소개 글", "text"), lines("알약 글자", "chips")]],
      ["작가 소개", "", () => D.artist, [photo("프로필 그림", "image", 900), row(text("이름", "name"), text("영문 이름", "nameEn")), text("인사말", "greeting"), area("소개", "intro"), lines("주요 작업 분야", "fields"), area("작업 스타일", "style")]],
      ["마우스 커서", "", () => D, [pick("커서", "cursor", [["miffy", "움직이는 토끼"], ["ribbon", "리본"]])]],
    ]],
    ["협업", "collaborators", [
      ["협업 작품", "위에 있을수록 먼저 보입니다. 새 작품은 맨 위에 들어갑니다.", () => D, [
        list("작품", "collabWorks", (w) => w.title || "협업 작품 " + (D.collabWorks.indexOf(w) + 1), () => ({ before: null, after: null }), [square("첫 번째 사진 (헤드 원화)", "before", "1:1 그림이면 자르지 않고 그대로 넣습니다."), square("두 번째 사진 (완성 모습)", "after", "1:1로 자릅니다. 자를 위치를 옮길 수 있어요."), text("작품 이름 (선택)", "title")], true),
        num("전체 협업 작업 수", "collabTotal", "여기서 올린 작품 수를 뺀 만큼 ‘외 N개 이상의 작업’으로 보입니다.", 0)]],
      ["협업 작가 소개", "", () => D.collaborator, [photo("그림", "image", 900), text("이름", "name"), text("한 줄 소개", "intro"), list("담당 분야", "role", (r) => r.who, () => ({ who: "", text: "" }), [text("이름", "who"), area("담당", "text")]), area("협업 할인", "benefit"), lines("태그", "tags"), text("작품 바로가기 주소", "link", "작가님의 아트머그 페이지 주소를 넣습니다. 비워두면 버튼이 ‘준비 중’으로 보입니다. 결제 전 SNS 교환이 불가하니 SNS 주소는 넣지 마세요.")]],
    ]],
    ["일정", "calendar", [
      ["달력 일정", "", () => D, [list("일정", "events", (e) => [e.date, e.title].filter(Boolean).join(" · "), () => ({ type: "work", date: today(), end: null, title: "", text: null }), [pick("상태", "type", EVENT), row(date("시작일", "date"), date("끝나는 날", "end", "하루면 비워둡니다.")), text("제목", "title"), area("설명", "text")])]],
      ["슬롯 현황", "", () => D.slots, [row(num("전체 슬롯", "total", "비우면 숨김"), num("마감", "full", "비우면 숨김")), text("신규 접수", "open", "숫자나 글자를 적습니다."), pick("대기 접수", "waiting", [[true, "가능"], [false, "불가"], [null, "숨김"]]), list("작업별 상태", "types", (t) => t.name, () => ({ name: "", status: "OPEN" }), [text("이름", "name"), pick("상태", "status", OPEN)])]],
      ["작업 기간", "", () => D.period, [text("큰 글자", "big"), area("설명", "text")]],
    ]],
    ["갤러리", "gallery", [
      ["헤드 샘플", "새 그림은 맨 앞에 들어갑니다. 1:1 흰 배경에 자동으로 맞춥니다.", () => D, [shotsOf("head", "헤드 샘플")]],
      ["렌즈 샘플", "3:2 흰 배경에 자동으로 맞춥니다.", () => D, [shotsOf("lens", "렌즈 샘플")]],
    ]],
    ["가격", "price", [
      ["기본 세트", "", () => D.price, [list("상품", "sets", (p) => `${p.name} · ${won(p.price)}`, () => ({ name: "", file: "", price: null, lens: true }), product)]],
      ["단일 구성", "", () => D.price, [list("상품", "singles", (p) => `${p.name} · ${won(p.price)}`, () => ({ name: "", file: "", price: null }), product)]],
      ["추가 옵션", "", () => D.price, [at("confirm", row(text("컨펌 이름", "name"), text("단위", "note"), num("추가금 (원)", "price", "", 0))), list("옵션", "extras", (p) => `${p.name} · ${won(p.price)}`, () => ({ name: "", price: 0 }), [text("이름", "name"), num("추가금 (원)", "price", "", 0)])]],
      ["사용 용도", "전체 금액에 곱해지는 배수입니다.", () => D.price, [list("용도", "usage", (u) => `${u.name} ×${u.times}`, () => ({ name: "", times: 1, text: "" }), [text("이름", "name"), num("배수", "times", "", 1), area("설명", "text", "‘사용 용도·이용 규정’ 창에 나옵니다.")])]],
      ["협업 할인·별도 문의", "", () => D.price, [at("discount", text("견적에 보일 이름", "name"), text("신청서 선택 글자", "label"), num("할인 금액 (원)", "price", "할인은 앞에 -를 붙입니다. 예: -10000", 0)), area("별도 문의 항목", "inquiry")]],
    ]],
    ["개인작", "shop", [
      ["개인작 판매", "", () => D.shop, [list("작품", "items", (g) => `${g.title} · ${won(g.price)}`, () => ({ title: "", cut: null, view: null, price: null, status: "AVAILABLE", short: "", text: [], files: "", lens: true }), [
        text("이름", "title"), row(num("가격 (원)", "price"), pick("상태", "status", SALE)), photo("목록 그림", "cut", 1000, "배경이 투명한 PNG가 예쁩니다."), photo("상세 창 그림", "view", 1600), text("짧은 설명", "short"), lines("자세한 설명", "text", "한 줄이 한 문단이 됩니다."), text("제공 파일 및 구성", "files"), bool("신청서에 렌즈 칸 열기", "lens")]), area("구매 방법", "howToBuy")]],
    ]],
    ["규정·질문·신청서", "apply", [
      ["자주 묻는 질문", "", () => D, [list("질문", "faq", (f) => f.q, () => ({ q: "", a: "" }), [text("질문", "q"), area("답", "a")])]],
      ["수정 횟수", "", () => D.revision, [text("큰 글자", "big"), area("설명", "text")]],
      ["작업 규정", "‘작업 규정 보기’ 창에 나옵니다.", () => D, [list("항목", "delivery", (d) => d.title, () => ({ title: "", list: [] }), (d) => (d.groups
        ? [text("제목", "title"), list("구성", "groups", (g) => g.name, () => ({ name: "", files: [] }), [text("구성 이름", "name"), list("전달 파일", "files", (f) => f.when || f.file, () => ({ when: "", file: "", note: "" }), [text("조건 (작은 글씨)", "when"), text("파일", "file"), area("설명 (작은 글씨)", "note")])])]
        : [text("제목", "title"), lines("내용", "list")])), area("백업 안내", "backup")]],
      ["이용 규정", "‘사용 용도·이용 규정’ 창에 나옵니다. 허용은 초록, 협의는 노랑, 금지는 분홍으로 자동 표시됩니다.", () => D, [list("규정", "terms", (t) => t.title, () => ({ title: "", rows: [], noteTitle: null, notes: [] }), [text("제목", "title"),
        list("항목", "rows", (r) => [r.name, r.rule].filter(Boolean).join(" · "), () => ({ name: "", rule: null, text: null }), [text("항목", "name"), text("허용 여부·규정 (색 표시)", "rule", "비워두면 보이지 않습니다."), area("세부 내용", "text")]), text("안내 제목", "noteTitle"), lines("안내 글", "notes")])]],
      ["상담 항목", "", () => D, [list("상담", "consults", (c) => c.name, () => ({ name: "", text: "" }), [text("이름", "name"), text("설명", "text")])]],
      ["신청서 받을 곳", "", () => D.form, [text("주소", "endpoint", "Formspree 같은 폼 서비스 주소입니다. 비워두면 신청서를 복사해서 보내는 방식이 됩니다."), num("첨부 파일 최대 용량 (MB)", "maxFileMB", "", 10)]],
    ]],
  ];
  function draw() {
    const y = scrollY;
    $("tabs").replaceChildren(...TABS.map(([name], i) => h("button", { type: "button", className: "btn", ariaPressed: String(i === tab), onclick: () => { tab = i; draw(); scrollTo(0, 0); look(TABS[i][1]); } }, name)));
    $("form").replaceChildren(...TABS[tab][2].map(([title, hint, target, fields]) => h("section", { className: "box" }, h("h2", {}, title), hint ? h("p", {}, hint) : null, fields.map((f) => f(target())))));
    scrollTo(0, y);
  }

  /* ---------- 미리보기: 새 화면을 뒤에서 다 그린 다음 바꿔 끼운다 ---------- */
  let size = "pc", front = null, spot = null, round = 0;
  window.KUSI_PREVIEW = () => {
    const swap = (v) => (typeof v === "string" ? shots.get(v)?.url || v : Array.isArray(v) ? v.map(swap) : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, swap(x)])) : v);
    return swap(copy(D));
  };
  const app = (f) => f?.contentDocument?.getElementById("kusiCommissionMount")?.shadowRoot;
  function fit() {
    const s = $("stage"), w = size === "pc" ? 1100 : 390, k = Math.min(1, s.clientWidth / w);
    s.querySelectorAll("iframe").forEach((f) => { f.style.cssText = `width:${w}px;height:${s.clientHeight / k}px;left:${Math.max(0, (s.clientWidth - w * k) / 2)}px;transform:scale(${k})`; });
  }
  function look(id) {
    const el = app(front)?.getElementById(id);
    if (!el) { spot = id; return; }
    const w = front.contentWindow;
    w.scrollTo({ top: id === "top" ? 0 : el.getBoundingClientRect().top + w.scrollY - 12, behavior: "instant" });
  }
  function show() {
    if (!D || !$("stage").clientWidth) return;
    const mine = ++round, next = h("iframe", { src: "../index.html?preview", title: "미리보기", className: "wait" });
    $("stage").querySelectorAll("iframe.wait").forEach((f) => f.remove());
    $("stage").append(next); fit();
    let n = 0;
    const wait = setInterval(() => {
      if (mine !== round) return clearInterval(wait);
      if (!app(next)?.querySelector("#applyBody > *") && ++n < 100) return;
      clearInterval(wait);
      setTimeout(() => {
        if (mine !== round) return;
        const y = front?.contentWindow?.scrollY || 0;
        next.contentWindow.scrollTo({ top: y, behavior: "instant" });
        next.classList.remove("wait"); front?.remove(); front = next;
        if (spot) { const s = spot; spot = null; look(s); }
      }, 120);
    }, 80);
  }
  document.querySelectorAll("[data-size]").forEach((b) => (b.onclick = () => { size = b.dataset.size; document.querySelectorAll("[data-size]").forEach((x) => x.setAttribute("aria-pressed", x === b)); show(); }));
  addEventListener("resize", () => { fit(); if (!front) show(); });
  $("peek").onclick = () => { const on = document.body.classList.toggle("peeking"); $("peek").setAttribute("aria-pressed", on); $("peek").textContent = on ? "닫기" : "미리보기"; if (on) show(); };

  /* ---------- 저장 ---------- */
  function wrong() {
    for (const e of D.events) {
      if (!e.date) return "달력 일정에 시작일이 비어 있어요.";
      if (e.end && e.end < e.date) return `‘${e.title || e.date}’ 일정의 끝나는 날이 시작일보다 빨라요.`;
    }
    for (const p of [...D.price.sets, ...D.price.singles, ...D.price.extras, ...D.price.usage]) if (!p.name) return "가격에 이름이 빈 항목이 있어요.";
    for (const w of D.collabWorks) if (!w.before && !w.after && !w.image) return "사진이 없는 협업 작품이 있어요. 사진을 넣거나 삭제해주세요.";
    return "";
  }
  $("save").onclick = async () => {
    if (busy || !token) return;
    const bad = wrong();
    if (bad) return state(bad);
    busy = true; touch(); $("form").inert = true; $("history").disabled = true;
    const now = JSON.stringify(D), body = pack(D);
    let msg;
    try {
      state("저장하는 중이에요…");
      const head = (await api(`/git/ref/heads/${BRANCH}`)).object.sha;
      if ((await read(head)).sha !== baseSha) throw new Fail(409, "다른 곳에서 먼저 저장한 내용이 있어 멈췄어요. 고친 글을 복사해 두고 새로고침한 뒤 다시 고쳐주세요.");
      const base = (await api(`/git/commits/${head}`)).tree.sha, tree = [];
      const fresh = [...shots].filter(([p, s]) => !s.done && now.includes(JSON.stringify(p)));
      for (const [i, [p, s]] of fresh.entries()) {
        state(`그림 올리는 중… ${i + 1} / ${fresh.length}`);
        s.sha ||= (await api("/git/blobs", "POST", { content: await to64(s.blob), encoding: "base64" })).sha;
        tree.push({ path: DIR + p, mode: "100644", type: "blob", sha: s.sha });
      }
      state("저장하는 중이에요…");
      const file = (await api("/git/blobs", "POST", { content: body, encoding: "utf-8" })).sha;
      tree.push({ path: FILE, mode: "100644", type: "blob", sha: file });
      const made = await api("/git/trees", "POST", { base_tree: base, tree });
      const commit = await api("/git/commits", "POST", { message: "상세페이지 내용 수정", tree: made.sha, parents: [head] });
      try { await api(`/git/refs/heads/${BRANCH}`, "PATCH", { sha: commit.sha, force: false }); } catch (e) { throw e.status === 422 || e.status === 409 ? new Fail(409, "저장하는 사이 저장소가 바뀌었어요. 저장을 한 번 더 눌러주세요.") : e; }
      fresh.forEach(([, s]) => (s.done = true));
      baseSha = file; saved = now;
      msg = "저장했어요. 상세페이지에 반영되는 중이에요…";
      live(body);
    } catch (e) { msg = "저장하지 못했어요. " + (e instanceof Fail ? e.message : "잠시 뒤 다시 시도해주세요."); }
    busy = false; $("form").inert = false; $("history").disabled = false;
    touch(); state(msg);
  };
  // 공개 주소의 파일이 방금 저장한 것과 같아질 때까지 확인한다
  let liveRound = 0;
  async function live(body) {
    const mine = ++liveRound;
    for (let i = 0; i < 60; i++) {
      await new Promise((r) => setTimeout(r, 6000));
      if (mine !== liveRound) return;
      try {
        if ((await (await fetch("../data/site-data.js?t=" + Date.now(), { cache: "no-store" })).text()) === body) { if (!dirty() && !busy) state("상세페이지에 반영됐어요. 새로고침하면 보여요."); return; }
      } catch { /* 다음에 다시 확인 */ }
    }
    if (!dirty() && !busy) state("저장은 됐지만 반영이 늦어지고 있어요. 10분쯤 뒤에 확인해주세요.");
  }

  /* ---------- 이전 내용 ---------- */
  $("histClose").onclick = () => $("hist").close();
  $("history").onclick = async () => {
    const box = $("histList");
    $("hist").showModal();
    if (!token) return box.replaceChildren(h("p", {}, "열쇠로 들어오면 볼 수 있어요."));
    box.replaceChildren(h("p", {}, "불러오는 중이에요…"));
    try {
      const all = await api(`/commits?sha=${BRANCH}&path=${FILE}&per_page=20`);
      box.replaceChildren(...all.map((c, i) => h("button", { type: "button", className: "btn", onclick: async (e) => {
        const b = e.currentTarget;
        try {
          const d = unpack(from64((await read(c.sha)).content));
          snap(); D = d; draw(); touch(); $("hist").close();
        } catch (x) { b.textContent = x instanceof Fail ? x.message : "수정 페이지를 만들기 전의 내용이라 불러올 수 없어요."; b.disabled = true; }
      } }, new Date(c.commit.committer.date).toLocaleString("ko-KR", { dateStyle: "long", timeStyle: "short" }) + (i ? "" : " (지금 내용)"))));
    } catch (x) { box.replaceChildren(h("p", {}, why(x))); }
  };

  const old = store("sessionStorage")?.getItem(KEY) || store("localStorage")?.getItem(KEY);
  if (old) { token = old; $("loginMsg").textContent = "들어가는 중이에요…"; enter().catch((x) => { token = ""; if (x.status === 401) forget(); $("loginMsg").textContent = why(x); }); }
})();
