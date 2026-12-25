/* 화면 뼈대. 글과 가격은 data/site-data.js 에서 고칩니다. */
window.KUSI_MARKUP = String.raw`<!-- 스티커 모양 -->
<svg width="0" height="0" style="position:absolute" aria-hidden="true">
  <defs>
    <linearGradient id="gPink" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe3ef"/><stop offset="1" stop-color="#e99abf"/></linearGradient>
    <linearGradient id="gBlue" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e9f8ff"/><stop offset="1" stop-color="#8fc9e6"/></linearGradient>
    <linearGradient id="gYellow" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffbe0"/><stop offset="1" stop-color="#ecd573"/></linearGradient>
  </defs>
  <symbol id="s-star" viewBox="0 0 100 100"><path d="M50 14 61 37l25 3-18 18 4 26-22-12-22 12 4-26-18-18 25-3z" fill="#fff" stroke="#fff" stroke-width="20" stroke-linejoin="round"/><path d="M50 14 61 37l25 3-18 18 4 26-22-12-22 12 4-26-18-18 25-3z" fill="url(#gYellow)" stroke="url(#gYellow)" stroke-width="7" stroke-linejoin="round"/><path d="M31 43q8-1 12-9" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/></symbol>
  <symbol id="s-heart" viewBox="0 0 100 100"><path id="hp" d="M50 84C20 62 12 48 14 34c3-18 26-21 36-4 10-17 33-14 36 4 2 14-6 28-36 50z" fill="#fff" stroke="#fff" stroke-width="16" stroke-linejoin="round"/><path d="M50 84C20 62 12 48 14 34c3-18 26-21 36-4 10-17 33-14 36 4 2 14-6 28-36 50z" fill="url(#gPink)"/><path d="M24 40q0-10 10-12" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/></symbol>
  <symbol id="s-flower" viewBox="0 0 100 100"><g fill="#fff"><circle cx="50" cy="27" r="24"/><circle cx="73" cy="43" r="24"/><circle cx="64" cy="70" r="24"/><circle cx="36" cy="70" r="24"/><circle cx="27" cy="43" r="24"/></g><g fill="url(#gBlue)"><circle cx="50" cy="28" r="17"/><circle cx="72" cy="44" r="17"/><circle cx="64" cy="69" r="17"/><circle cx="36" cy="69" r="17"/><circle cx="28" cy="44" r="17"/></g><circle cx="50" cy="51" r="13" fill="url(#gYellow)" stroke="#fff" stroke-width="3"/></symbol>
  <symbol id="s-bow" viewBox="0 0 140 110"><g id="bow" stroke-linejoin="round"><path d="M62 50 40 98l16-5 8 12 10-45 10 45 8-12 16 5L82 50z" fill="#fff" stroke="#fff" stroke-width="13"/><path d="M70 42C52 14 20 6 14 16s-6 44 4 54 38-4 52-28c14 24 42 38 52 28s10-44 4-54S88 14 70 42z" fill="#fff" stroke="#fff" stroke-width="13"/><path d="M62 50 40 98l16-5 8 12 10-45 10 45 8-12 16 5L82 50z" fill="#e58fb7"/><path d="M70 42C52 14 20 6 14 16s-6 44 4 54 38-4 52-28c14 24 42 38 52 28s10-44 4-54S88 14 70 42z" fill="url(#gPink)" stroke="#d77fa8" stroke-width="2"/><path d="M58 40Q40 30 24 32M58 46Q42 50 30 60M82 40q18-10 34-8M82 46q16 4 28 14" fill="none" stroke="#d77fa8" stroke-width="2.5" stroke-linecap="round"/><rect x="58" y="29" width="24" height="28" rx="9" fill="#f7c4da" stroke="#d77fa8" stroke-width="2"/></g></symbol>
  <symbol id="s-spark" viewBox="0 0 100 100"><path d="M50 6q6 38 44 44-38 6-44 44-6-38-44-44Q44 44 50 6z" fill="#fff" stroke="#fff" stroke-width="10" stroke-linejoin="round"/><path d="M50 14q6 30 36 36-30 6-36 36-6-30-36-36 30-6 36-36z" fill="url(#gBlue)"/></symbol>
  <symbol id="s-folder" viewBox="0 0 32 26"><path d="M2 5q0-3 3-3h7l3 4h12q3 0 3 3v12q0 3-3 3H5q-3 0-3-3z" fill="#e99abf" stroke="#a8638a" stroke-width="1.5"/><path d="M2 11h28v10q0 3-3 3H5q-3 0-3-3z" fill="#fbd3e4" stroke="#a8638a" stroke-width="1.5"/><path d="M5 13.5h22" stroke="#fff" stroke-width="2"/></symbol>
</svg>

<div class="layout">
  <div class="main">
    <header class="hero">
      <div class="hero-copy">
        <h1>쿠시 커미션<small>3D 버츄얼 얼굴 · 렌즈 원화</small></h1>
        <p class="hero-text">작업물을 받으셨을 때 후회 없이 만족하실 수 있도록, 한 장 한 장 정성껏 작업하겠습니다.</p>
        <ul class="chips"><li>4000 × 4000px</li><li>200dpi</li><li>평균 7–10일</li><li>기본 수정 3회</li><li>협업 할인</li></ul>
        <p class="hero-cta"><a class="btn pink" href="#apply">신청서 쓰기</a><a class="btn" href="#price">가격 보기</a></p>
      </div>
      <svg class="stk" style="left:4%;top:14%;width:15%;rotate:-14deg" aria-hidden="true"><use href="#s-bow"/></svg>
      <svg class="stk" style="right:7%;top:10%;width:10%;rotate:12deg" aria-hidden="true"><use href="#s-star"/></svg>
      <svg class="stk" style="right:13%;bottom:0;width:8%;rotate:-10deg" aria-hidden="true"><use href="#s-flower"/></svg>
      <svg class="stk" style="left:15%;bottom:2%;width:6%;rotate:-14deg" aria-hidden="true"><use href="#s-heart"/></svg>
    </header>

    <section class="win sec" id="notice" aria-labelledby="t-notice"><div class="bar"><svg class="pulse" aria-hidden="true"><use href="#s-spark"/></svg><h2 id="t-notice"><span lang="en">NOTICE</span> 공지</h2></div><div class="body" id="noticeBody"></div></section>
    <section class="win sec" id="about" aria-labelledby="t-about"><div class="bar blue"><svg class="pulse" aria-hidden="true"><use href="#s-spark"/></svg><h2 id="t-about"><span lang="en">ABOUT</span> 작가 소개</h2></div><div class="body" id="aboutBody"></div></section>
    <section class="win sec" id="collaborators" aria-labelledby="t-collab"><div class="bar yellow"><svg class="pulse" aria-hidden="true"><use href="#s-spark"/></svg><h2 id="t-collab"><span lang="en">COLLABORATORS</span> 협업 작가</h2></div><div class="body desk" id="collabBody"></div></section>
    <section class="win sec" id="calendar" aria-labelledby="t-cal"><div class="bar"><svg class="pulse" aria-hidden="true"><use href="#s-spark"/></svg><h2 id="t-cal"><span lang="en">WORK CALENDAR</span> 작업기간</h2></div><div class="body" id="calBody"></div></section>
    <section class="win sec" id="gallery" aria-labelledby="t-gal"><div class="bar blue"><svg class="pulse" aria-hidden="true"><use href="#s-spark"/></svg><h2 id="t-gal"><span lang="en">GALLERY</span> 작업 샘플</h2><small class="bar-note">위에 있는 작업물일수록 최신 작업물입니다.</small></div><div class="body checker" id="galBody"></div></section>
    <section class="win sec" id="price" aria-labelledby="t-price"><div class="bar yellow"><svg class="pulse" aria-hidden="true"><use href="#s-spark"/></svg><h2 id="t-price"><span lang="en">PRICE</span> 가격</h2></div><div class="body" id="priceBody"></div></section>
    <section class="win sec" id="shop" aria-labelledby="t-shop"><div class="bar lav"><svg class="pulse" aria-hidden="true"><use href="#s-spark"/></svg><h2 id="t-shop"><span lang="en">PERSONAL SHOP</span> 개인작 판매</h2></div><div class="body" id="shopBody"></div></section>
    <section class="win sec" id="apply" aria-labelledby="t-apply"><div class="bar"><svg class="pulse" aria-hidden="true"><use href="#s-spark"/></svg><h2 id="t-apply"><span lang="en">COMMISSION APPLY</span> 신청서</h2></div><div class="body" id="applyBody"></div></section>

    <footer>© 2026 쿠시. Designed &amp; Developed by 쿠시.</footer>
  </div>
</div>

<nav class="nav" id="nav" aria-label="커미션 페이지 메뉴" hidden>
  <button class="nav-toggle" id="navToggle" type="button" aria-controls="navList" aria-expanded="false"><b aria-hidden="true"></b><span lang="en">MENU</span></button>
  <div class="nav-box"><div class="nav-list" id="navList"></div></div>
</nav>
<dialog class="light" id="light" aria-label="샘플 크게 보기">
  <div class="light-track" id="lightTrack"></div>
  <button class="light-x" type="button" data-light="0" aria-label="닫기"></button>
  <button class="light-go" type="button" data-light="-1" aria-label="이전 샘플">◀</button>
  <button class="light-go next" type="button" data-light="1" aria-label="다음 샘플">▶</button>
  <p class="light-n" id="lightN" aria-live="polite"></p>
</dialog>
<div class="aura" aria-hidden="true"></div>
<div id="windows"></div>
<div class="taskbar" id="taskbar" role="toolbar" aria-label="작업 표시줄">
  <a class="tstart" href="#top"><svg><use href="#s-bow"/></svg>TOP</a>
  <div class="tasks" id="tasks"></div>
  <button class="tquick" type="button" data-open="faq">FAQ</button>
</div>`;
