/* 쿠시 커미션 · 아트머그 상세페이지 로더
   아트머그 편집기(HTML 모드)에는 ARTMUG-PASTE.html 의 코드만 붙여 넣습니다. */
(() => {
  // 스크립트 위치를 알 수 없을 때 쓰는 기본 주소. 배포 폴더를 바꾸면 함께 고쳐주세요.
  const HOME = "https://dpfl123.github.io/kushi-commission-page/v2/";
  const mount = document.getElementById("kusiCommissionMount");
  if (!mount || mount.dataset.loaded) return;
  mount.dataset.loaded = "true";

  const tag = document.currentScript || document.querySelector('script[src*="artmug-loader.js"]');
  const src = tag?.src ? new URL(tag.src) : null;
  const base = src ? new URL("./", src).href.split("?")[0] : HOME;
  const v = src?.search || "";

  const css = (href, parent) => new Promise((done) => {
    const l = document.createElement("link");
    l.rel = "stylesheet"; l.href = href; l.onload = l.onerror = done;
    parent.append(l);
  });
  const js = (file, q = v) => new Promise((done, fail) => {
    const s = document.createElement("script");
    s.charset = "utf-8"; s.src = base + file + q; s.async = false; s.onload = done; s.onerror = () => fail(new Error(file));
    document.head.append(s);
  });

  ["https://fonts.gstatic.com", "https://cdn.jsdelivr.net"].forEach((href) => {
    const l = document.createElement("link");
    l.rel = "preconnect"; l.href = href; l.crossOrigin = ""; document.head.append(l);
  });
  // 글꼴은 Shadow DOM 안에서 등록되지 않으므로 문서에 넣는다
  css("https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+KR:wght@400;500;700&display=swap", document.head);
  css("https://cdn.jsdelivr.net/npm/galmuri@2.39.4/dist/galmuri.css", document.head);

  // 화면 전체 배경: 체크 격자 (html 에 색이 있으면 휴대폰 아트머그에서 첫 화면까지만 깔린다)
  const wall = document.createElement("style");
  wall.textContent = `html{background:none!important}body{background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='44' height='44'%3E%3Cpath fill='%23fff' d='M0 0h44v44H0z'/%3E%3Cpath fill='%23e2e2e4' d='M22 0h22v22H22zM0 22h22v22H0z'/%3E%3C/svg%3E") 0 0/44px 44px!important}`;
  document.head.append(wall);

  /* 아트머그 페이지 쪽 꾸미기: 메뉴·주문 칸·문의·후기의 모양은 css/artmug.css 에 있습니다. */
  const onArtmug = document.getElementById("rightInfo") || document.getElementById("goodsDetail");
  if (onArtmug) {
    for (let n = mount; n && n !== document.body; n = n.parentElement) n.style.background = "transparent";
    css(base + "css/artmug.css" + v, document.head);
    // 환불 정책·후기는 아트머그가 아래쪽에 직접 넣는 글이라, 격자 위에서도 읽히도록 흰 판에 올린다
    const paper = () => {
      const box = mount.closest(".detailinfo")?.parentElement;
      // PC 는 '더보기' 버튼 뒤, 휴대폰은 상세 칸(.explan) 뒤에 이어진다
      const from = [box?.querySelector(":scope>.btn_open"), box].find((el) => el?.nextElementSibling);
      if (!from || (from === box && !box.matches(".explan"))) return;
      const card = document.createElement("div");
      card.className = "kusi-paper";
      while (from.nextSibling && from.nextSibling.id !== "goodsMoreInfo") card.append(from.nextSibling);
      from.after(card);
    };
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", paper); else paper();
  }

  // 커서 (브라우저는 .ani 를 재생하지 못해 프레임을 나눠 app.js 에서 움직인다)
  function cursors(kind) {
    const at = (file, x, y, fallback) => `url("${base}assets/cursors/${file}.cur") ${x} ${y},${fallback}`;
    return kind === "miffy"
      ? { frames: [1, 2, 3, 4].map((n) => at("miffy/normal-" + n, 0, 0, "auto")), link: at("miffy/link", 10, 0, "pointer"), text: at("miffy/text", 5, 8, "text"), move: at("miffy/move", 15, 16, "move"), no: at("miffy/no", 12, 16, "not-allowed") }
      : { frames: [at("ribbon/default", 4, 2, "auto")], link: at("ribbon/link", 7, 2, "pointer"), text: "text", move: "move", no: "not-allowed" };
  }

  const root = mount.attachShadow({ mode: "open" });
  Promise.all([css(base + "css/style.css" + v, root), js("data/site-data.js", "?t=" + Math.floor(Date.now() / 60000)), js("js/markup.js"), js("js/windows.js"), js("js/app.js")])
    .then(() => {
      // 수정 페이지(edit/)의 미리보기 안에서는 아직 저장하지 않은 내용을 보여준다
      try {
        if (window.parent !== window && window.parent.KUSI_PREVIEW) { window.SITE = window.parent.KUSI_PREVIEW(); window.KUSI_STILL = true; }
      } catch { /* 다른 사이트 안에 있을 때 */ }
      const app = document.createElement("div");
      app.className = "app";
      app.id = "top";
      app.lang = "ko";
      app.innerHTML = window.KUSI_MARKUP.replaceAll("{{BASE}}", base);
      const cur = cursors(window.SITE.cursor);
      ["link", "text", "move", "no"].forEach((k) => app.style.setProperty("--c-" + k, cur[k]));
      app.style.cursor = cur.frames[0];
      if (onArtmug) {
        const s = document.createElement("style");
        s.textContent = `html,body,body *{cursor:${cur.frames[0]}!important}a,a *,button,[role="button"],input[type="button"],input[type="submit"],select,summary,label[for],.btn_open_btn{cursor:${cur.link}!important}input[type="text"],textarea{cursor:${cur.text}!important}#kusiCommissionMount{cursor:auto!important}`;
        document.head.append(s);
      }
      root.append(app);
      window.KusiApp(root, base, cur.frames);
    })
    .catch((e) => {
      console.error("쿠시 상세페이지를 불러오지 못했습니다.", e);
      root.innerHTML = '<p style="padding:40px 16px;text-align:center;font:16px/1.7 sans-serif;color:#55515a">상세페이지를 불러오지 못했어요. 새로고침해주세요.</p>';
    });
})();
