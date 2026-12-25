/* 레트로 윈도우 시스템: 열기 · 닫기 · 최소화 · 최대화 · 복원 · 드래그 · 앞으로 가져오기 */
window.KusiWM = (root, scrollToEl) => {
  const wins = new Map();
  const layer = root.getElementById("windows");
  const tasks = root.getElementById("tasks");
  let z = 200, cascade = 0;

  const shown = (w) => w.open && !w.min;
  const topWin = () => [...wins.values()].filter(shown).sort((a, b) => b.z - a.z)[0];

  function paint() {
    const popups = [...wins.values()].some((w) => shown(w) && !w.docked);
    const top = topWin();
    // 최대화된 창과 그 뒤에 연 창은 메뉴보다 위에 놓는다
    const maxZ = Math.min(...[...wins.values()].filter((w) => shown(w) && w.max).map((w) => w.z));
    wins.forEach((w) => {
      w.el.hidden = !shown(w);
      // 본문에 놓인 창은 팝업이 없을 때 메뉴 뒤로 내려둔다
      w.el.style.zIndex = w.z >= maxZ ? 8000 + (w.z % 1000) : w.docked && !popups ? 1 : w.z;
      w.el.classList.toggle("max", w.max);
      w.el.classList.toggle("active", w === top);
      const b = w.el.querySelector("[data-act=max]");
      b.setAttribute("aria-label", w.max ? "원래 크기로 복원" : "최대화");
      b.title = w.max ? "원래 크기로 복원" : "최대화";
      b.classList.toggle("restore", w.max);
    });
    // 작업 표시줄 버튼은 유지한 채 갱신해야 키보드 초점이 사라지지 않는다
    wins.forEach((w) => {
      if (!w.open) { w.task?.remove(); w.task = null; return; }
      if (!w.task) {
        w.task = document.createElement("button");
        w.task.type = "button";
        w.task.onclick = () => (w.min || w !== topWin() ? (w.min = false, focus(w.id, true)) : minimize(w.id));
        tasks.append(w.task);
      }
      w.task.textContent = w.title;
      w.task.className = w.min ? "is-min" : w === top ? "is-top" : "";
      w.task.setAttribute("aria-label", w.title + (w.min ? " 창 다시 열기" : " 창"));
    });
    wins.forEach((w) => w.sync?.(w));
  }

  function create({ id, title, tone = "", width = 560, content, docked, sync }) {
    let w = wins.get(id);
    if (w) {
      w.title = title;
      w.el.querySelector(".bar span").textContent = title;
      w.el.setAttribute("aria-label", title);
      if (content != null) { w.body.innerHTML = content; w.body.scrollTop = 0; }
      return w;
    }
    const el = document.createElement("div");
    el.className = "win pop" + (docked ? " docked" : "");
    el.id = "win-" + id;
    el.tabIndex = -1;
    el.setAttribute("role", "dialog");
    el.setAttribute("aria-label", title);
    el.style.setProperty("--w", width + "px");
    el.innerHTML = `<div class="bar ${tone}"><span></span><div class="ctl">
      <button type="button" data-act="min" aria-label="최소화" title="최소화"></button>
      <button type="button" data-act="max" aria-label="최대화" title="최대화"></button>
      <button type="button" data-act="close" aria-label="닫기" title="닫기"></button></div></div><div class="body"></div>`;
    el.querySelector(".bar span").textContent = title;
    const body = el.querySelector(".body");
    body.innerHTML = content || "";
    (docked || layer).append(el);
    w = { id, title, el, body, docked: !!docked, open: false, min: false, max: false, x: 0, y: 0, z: 0, sync, opener: null };
    wins.set(id, w);
    el.addEventListener("pointerdown", () => { if (w !== topWin()) focus(id); });
    el.querySelector(".ctl").addEventListener("click", (e) => {
      const act = e.target.dataset.act;
      if (act === "min") minimize(id);
      if (act === "max") toggleMax(id);
      if (act === "close") close(id);
    });
    el.querySelector(".bar").addEventListener("dblclick", (e) => { if (!e.target.closest("button")) toggleMax(id); });
    drag(w);
    return w;
  }

  function place(w) { w.el.style.translate = `${w.x}px ${w.y}px`; }

  function drag(w) {
    const bar = w.el.querySelector(".bar");
    bar.addEventListener("pointerdown", (e) => {
      if (e.button || e.target.closest("button") || w.max) return;
      const sx = e.clientX - w.x, sy = e.clientY - w.y, r = w.el.getBoundingClientRect();
      const ox = r.left - w.x, oy = r.top - w.y;
      // 본문에 놓인 창은 상세페이지 폭 안에서만 움직인다
      const area = w.docked ? root.getElementById("top").getBoundingClientRect() : { left: 0, right: innerWidth };
      bar.setPointerCapture(e.pointerId);
      const move = (ev) => {
        // 제목 표시줄이 항상 화면 안에 남도록 제한
        w.x = Math.min(area.right - 90 - ox, Math.max(area.left + 90 - r.width - ox, ev.clientX - sx));
        w.y = Math.min(innerHeight - 90 - oy, Math.max(4 - oy, ev.clientY - sy));
        place(w);
      };
      const end = () => { bar.removeEventListener("pointermove", move); bar.removeEventListener("pointerup", end); bar.removeEventListener("pointercancel", end); };
      bar.addEventListener("pointermove", move);
      bar.addEventListener("pointerup", end);
      bar.addEventListener("pointercancel", end);
    });
  }

  function focus(id, move) {
    const w = wins.get(id);
    if (!w) return;
    w.z = ++z;
    paint();
    if (move) {
      if (w.docked && !w.max) scrollToEl(w.el);
      w.el.focus({ preventScroll: true });
    }
  }
  function open(opts, quiet) {
    const w = create(opts);
    const was = w.open;
    if (!was) {
      w.opener = quiet ? null : root.activeElement;
      w.max = false; w.x = w.y = 0;
      w.open = true;
      if (!w.docked) {
        w.el.hidden = false;
        const n = cascade++ % 5, r = w.el.getBoundingClientRect(), small = innerWidth < 700;
        w.el.style.left = Math.max(8, (innerWidth - r.width) / 2 + (small ? 0 : (n - 2) * 34)) + "px";
        w.el.style.top = Math.max(12, Math.min(innerHeight - 64 - r.height, (innerHeight - 52 - r.height) / 2 + (small ? n * 8 : (n - 2) * 22))) + "px";
      }
      place(w);
    }
    w.min = false;
    focus(w.id, !quiet);
    return w;
  }
  function close(id) {
    const w = wins.get(id);
    if (!w || !w.open) return;
    w.open = w.min = w.max = false;
    paint();
    if (w.opener?.isConnected && w.opener !== document.body) w.opener.focus({ preventScroll: true });
  }
  function minimize(id) { const w = wins.get(id); w.min = true; paint(); w.task?.focus({ preventScroll: true }); }
  function toggleMax(id) {
    const w = wins.get(id);
    if (w.docked) w.el.parentElement.style.minHeight = w.max ? "" : w.el.parentElement.offsetHeight + "px";
    w.max = !w.max;
    w.el.style.translate = w.max ? "none" : `${w.x}px ${w.y}px`;
    focus(id);
  }
  root.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    const w = root.activeElement?.closest?.(".pop");
    if (w) close(w.id.slice(4));
  });
  // 화면 크기가 바뀌면 화면 밖으로 나간 팝업을 다시 안으로
  addEventListener("resize", () => wins.forEach((w) => {
    if (!shown(w) || w.docked || w.max) return;
    const r = w.el.getBoundingClientRect();
    if (r.left > innerWidth - 90 || r.right < 90 || r.top > innerHeight - 90 || r.right > innerWidth + 40) { w.x = w.y = 0; w.el.style.left = "8px"; w.el.style.top = "12px"; place(w); }
  }));
  return { open, close, topId: () => topWin()?.id, minimize, toggleMax, focus, get: (id) => wins.get(id) };
};
