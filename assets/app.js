/* =========================================================
   45's 스튜디오 — site behaviour
   ========================================================= */
(function () {
  'use strict';

  var KAKAO = 'https://pf.kakao.com/_xhhKxmX/chat';
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- header ---------- */
  var head = document.getElementById('siteHead');
  var navToggle = document.getElementById('navToggle');
  var headNav = document.getElementById('headNav');

  function onScroll() {
    if (head) head.classList.toggle('is-stuck', window.scrollY > 8);
    var sticky = document.getElementById('stickyCta');
    if (sticky) {
      var on = window.scrollY > 640;
      sticky.hidden = !on;
      sticky.classList.toggle('is-on', on);
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  if (navToggle && headNav) {
    navToggle.addEventListener('click', function () {
      var open = navToggle.getAttribute('aria-expanded') === 'true';
      navToggle.setAttribute('aria-expanded', String(!open));
      navToggle.setAttribute('aria-label', open ? '메뉴 열기' : '메뉴 닫기');
      headNav.classList.toggle('is-open', !open);
    });
    headNav.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') {
        headNav.classList.remove('is-open');
        navToggle.setAttribute('aria-expanded', 'false');
      }
    });
  }

  /* ---------- reveal ---------- */
  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduceMotion) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add('is-in');
          io.unobserve(en.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* ---------- copy helper ---------- */
  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).catch(function () { fallbackCopy(text); });
    } else {
      fallbackCopy(text);
    }
  }
  function fallbackCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '-1000px';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); } catch (e) {}
    document.body.removeChild(ta);
  }
  function flashNote(el, msg) {
    if (!el) return;
    if (!el.dataset.origin) el.dataset.origin = el.textContent;
    el.textContent = msg;
    el.classList.add('is-ok');
    clearTimeout(el._t);
    el._t = setTimeout(function () {
      el.textContent = el.dataset.origin;
      el.classList.remove('is-ok');
    }, 5200);
  }

  /* ---------- tabs ---------- */
  var tabDiag = document.getElementById('tabDiag');
  var tabQuote = document.getElementById('tabQuote');
  var panelDiag = document.getElementById('panelDiag');
  var panelQuote = document.getElementById('panelQuote');

  function selectTab(which) {
    var isDiag = which === 'diag';
    [tabDiag, tabQuote].forEach(function (t) { if (t) t.classList.remove('is-on'); });
    [panelDiag, panelQuote].forEach(function (p) { if (p) p.hidden = true; });
    if (isDiag) {
      tabDiag.classList.add('is-on');
      tabDiag.setAttribute('aria-selected', 'true');
      tabQuote.setAttribute('aria-selected', 'false');
      panelDiag.hidden = false;
    } else {
      tabQuote.classList.add('is-on');
      tabQuote.setAttribute('aria-selected', 'true');
      tabDiag.setAttribute('aria-selected', 'false');
      panelQuote.hidden = false;
    }
  }
  if (tabDiag) tabDiag.addEventListener('click', function () { selectTab('diag'); });
  if (tabQuote) tabQuote.addEventListener('click', function () { selectTab('quote'); });

  /* =========================================================
     무료 진단 4단계
     ========================================================= */
  var PACKAGES = {
    pilot: {
      name: '파일럿 (첫 달 체험)',
      short: '파일럿',
      price: '월 190,000원',
      includes: ['주 3편 · 월 12편', '유튜브 쇼츠', '로고·자막 풀세팅', '첫 달 한정 19만 원']
    },
    allin: {
      name: '3채널 올인원',
      short: '3채널 올인원',
      price: '월 990,000원',
      includes: ['매일 1편 · 월 30편', '쇼츠 + 릴스 + 틱톡 동시 납품', '채널별 규격·로고·자막 세팅']
    },
    vip: {
      name: 'VIP 풀케어',
      short: 'VIP 풀케어',
      price: '월 1,790,000원',
      includes: ['매일 2편 · 월 60편', '3채널 예약 업로드', '상담 퍼널 · 월간 컨설팅', '채널 전용 CM송 1곡 무료']
    },
    b2b: {
      name: 'B2B 솔루션',
      short: 'B2B 솔루션',
      price: '별도 협의',
      includes: ['자체 숏폼 자동화 시스템 구축', '구독 판매 · 운영 이관', '다채널 운영 설계']
    }
  };

  var LABELS = {
    0: { creator: '유튜버·크리에이터', expert: '전문직·컨설턴트', brand: '브랜드·쇼핑몰', local: '매장·지역 사업', corp: '기업·기관' },
    1: { zero: '아직 없음·막 시작', small: '구독 1만 미만', mid: '구독 1만~10만', big: '구독 10만 이상' },
    2: { growth: '조회수·구독자 성장', lead: '상담·문의 늘리기', sales: '제품 판매', time: '3채널 운영·시간 절약' },
    3: { pilot: '19만 원 파일럿부터', daily: '매일 1편 3채널', daily2: '매일 2편 + 운영', unknown: '모르겠음(추천)' }
  };

  var GOAL_LINE = {
    growth: '조회수·구독자 성장이 목표라면 편수, 즉 노출량이 먼저입니다.',
    lead: '상담·문의가 목표라면 첫 3초에 질문을 던지고 답을 미루는 구성이 필요합니다.',
    sales: '제품 판매가 목표라면 구매 장면을 3초 안에 배치해야 합니다.',
    time: '3채널 운영이 부담이라면 납품 단계에서 규격을 나눠 드리는 게 맞습니다.'
  };

  var WHY = {
    pilot: [
      '첫 달 19만 원으로 주 3편을 받아보고 늘리는 쪽이 안전합니다.',
      '로고·자막 풀세팅이 포함되어 채널 톤부터 맞출 수 있습니다.'
    ],
    allin: [
      '매일 1편 30편이면 쇼츠·릴스·틱톡이 같은 주에 계속 올라갑니다.',
      '3채널 규격을 각각 맞춰 납품하므로 따로 편집할 일이 없습니다.'
    ],
    vip: [
      '매일 2편 60편에 예약 업로드까지 맡기면 올리는 일이 사라집니다.',
      '상담 퍼널과 월간 컨설팅으로 문의 전환까지 함께 봅니다.',
      '채널 전용 CM송 1곡이 포함되어 브랜드 기억점도 같이 갑니다.'
    ],
    b2b: [
      '채널이 여러 개이거나 직접 운영할 인력이 필요한 단계입니다.',
      '자체 숏폼 자동화 시스템을 구축하고 운영을 이관합니다.',
      '범위에 따라 견적이 달라지므로 조건을 먼저 확인하는 게 빠릅니다.'
    ]
  };

  var answers = {};
  var step = 0;
  var diag = document.getElementById('diag');
  var diagQuestions = diag ? diag.querySelectorAll('.diag-q') : [];
  var diagStepEl = document.getElementById('diagStep');
  var diagBar = document.getElementById('diagBar');
  var diagBack = document.getElementById('diagBack');
  var diagRestart = document.getElementById('diagRestart');
  var diagResult = document.getElementById('diagResult');

  function recommend(a) {
    if (a[0] === 'corp') return 'b2b';
    if (a[3] === 'pilot') return 'pilot';
    if (a[3] === 'daily') return 'allin';
    if (a[3] === 'daily2') return 'vip';
    // 모르겠음 → 규모·목표로 판단
    if (a[2] === 'corp') return 'b2b';
    if (a[1] === 'big') return 'vip';
    if (a[2] === 'time') return 'allin';
    if (a[1] === 'zero' || a[1] === 'small') return 'pilot';
    return 'allin';
  }

  function whyList(a, key) {
    var out = [];
    out.push('<b>' + LABELS[0][a[0]] + ' · ' + LABELS[1][a[1]] + ' · ' + LABELS[2][a[2]] + '</b> 기준으로 추천했습니다.');
    if (GOAL_LINE[a[2]]) out.push(GOAL_LINE[a[2]]);
    WHY[key].forEach(function (line) { out.push(line); });
    if (a[1] === 'big' && key !== 'vip' && key !== 'b2b') {
      out.push('구독 10만 이상 채널은 톤 관리가 중요해, 다음 단계에서 컨설팅 포함 구성을 권합니다.');
    }
    return out;
  }

  function showStep(n) {
    step = n;
    diagQuestions.forEach(function (q, i) { q.hidden = i !== n; });
    if (diagStepEl) diagStepEl.textContent = String(n + 1);
    if (diagBar) diagBar.style.width = ((n + 1) / 4 * 100) + '%';
    if (diagBack) diagBack.disabled = n === 0;
    // mark previous answers
    diagQuestions.forEach(function (q, i) {
      var val = answers[i];
      q.querySelectorAll('.opt').forEach(function (o) {
        o.classList.toggle('is-on', val === o.dataset.v);
      });
    });
  }

  function renderResult() {
    var key = recommend(answers);
    var pkg = PACKAGES[key];
    var title = document.getElementById('resTitle');
    var price = document.getElementById('resPrice');
    var why = document.getElementById('resWhy');
    var inc = document.getElementById('resIncludes');

    title.textContent = pkg.name;
    price.innerHTML = pkg.price + ' <span>' + (key === 'b2b' ? 'VAT 별도 · 범위 확정 후 산정' : 'VAT 별도') + '</span>';
    why.innerHTML = whyList(answers, key).map(function (t) { return '<li>' + t + '</li>'; }).join('');
    inc.innerHTML = pkg.includes.map(function (t) { return '<li>' + t + '</li>'; }).join('');

    diagQuestions.forEach(function (q) { q.hidden = true; });
    var top = diag.querySelector('.diag-top');
    if (top) top.hidden = true;
    diagResult.hidden = false;
    if (diagRestart) { diagRestart.hidden = false; }
    if (diagBack) { diagBack.hidden = true; }
    diagResult.scrollIntoView({ block: 'center', behavior: reduceMotion ? 'auto' : 'smooth' });
  }

  function buildDiagText() {
    var key = recommend(answers);
    var pkg = PACKAGES[key];
    var lines = [
      "[45's 스튜디오 무료 진단 결과]",
      '· 채널·사업: ' + LABELS[0][answers[0]],
      '· 현재 규모: ' + LABELS[1][answers[1]],
      '· 급한 목표: ' + LABELS[2][answers[2]],
      '· 시작 속도: ' + LABELS[3][answers[3]],
      '→ 추천: ' + pkg.name + ' (' + pkg.price + (key === 'b2b' ? '' : ', VAT 별도') + ')',
      '· 포함: ' + pkg.includes.join(' / '),
      '',
      '카카오톡으로 상담 요청드립니다. 롱폼 링크: '
    ];
    return lines.join('\n');
  }

  if (diag) {
    diag.addEventListener('click', function (e) {
      var opt = e.target.closest('.opt');
      if (!opt) return;
      answers[step] = opt.dataset.v;
      if (step < 3) {
        showStep(step + 1);
      } else {
        renderResult();
      }
    });

    if (diagBack) {
      diagBack.addEventListener('click', function () {
        if (step > 0) showStep(step - 1);
      });
    }

    function resetDiag() {
      answers = {};
      if (diagResult) diagResult.hidden = true;
      var topEl = diag.querySelector('.diag-top');
      if (topEl) topEl.hidden = false;
      if (diagBack) { diagBack.hidden = false; diagBack.disabled = true; }
      if (diagRestart) diagRestart.hidden = true;
      showStep(0);
    }
    if (diagRestart) diagRestart.addEventListener('click', resetDiag);
    var resAgain = document.getElementById('resAgain');
    if (resAgain) resAgain.addEventListener('click', resetDiag);

    var resCopy = document.getElementById('resCopy');
    if (resCopy) {
      resCopy.addEventListener('click', function () {
        copyText(buildDiagText());
        flashNote(document.getElementById('copyNote'), '진단 결과를 복사했어요. 카카오톡 대화방에 붙여넣어 주세요.');
      });
    }
    var resCopyOnly = document.getElementById('resCopyOnly');
    if (resCopyOnly) {
      resCopyOnly.addEventListener('click', function () {
        copyText(buildDiagText());
        flashNote(document.getElementById('copyNote'), '진단 결과를 복사했어요. 원하는 곳에 붙여넣으세요.');
      });
    }
  }

  /* =========================================================
     실시간 견적 계산기
     ========================================================= */
  var PKG_PRICE = { pilot: 190000, allin: 990000, vip: 1790000, b2b: null };
  var PKG_NAME = { pilot: '파일럿 (첫 달 체험)', allin: '3채널 올인원', vip: 'VIP 풀케어', b2b: 'B2B 솔루션' };
  var ADDON = {
    upload: { price: 200000, once: false, vip: true, name: '3채널 예약 업로드 + 제목·태그·고정댓글' },
    account: { price: 150000, once: true, name: '인스타·틱톡 계정 신규 세팅' },
    cmsong: { price: 200000, once: true, vip: true, name: '채널 전용 CM송 1곡' },
    card: { price: 150000, once: false, name: '블로그·인스타 요약 카드' }
  };

  var pkgInputs = Array.prototype.slice.call(document.querySelectorAll('input[name="pkg"]'));
  var addonInputs = Array.prototype.slice.call(document.querySelectorAll('input[name="addon"]'));
  var vipInputs = addonInputs.filter(function (i) { return ADDON[i.value] && ADDON[i.value].vip; });
  var ADDON_NOTE = { cmsong: document.getElementById('cmNote'), upload: document.getElementById('upNote') };
  var NOTE_ON = { cmsong: '+200,000원 · 1회', upload: '+200,000원 · 월' };
  var NOTE_VIP = { cmsong: 'VIP 1곡 포함 · +0원', upload: 'VIP 포함 · +0원' };
  var qoTotal = document.getElementById('qoTotal');
  var qoVat = document.getElementById('qoVat');
  var qoLines = document.getElementById('qoLines');
  var qoCopy = document.getElementById('qoCopy');

  function won(n) { return n.toLocaleString('ko-KR'); }
  function currentPkg() {
    var c = pkgInputs.filter(function (i) { return i.checked; })[0];
    return c ? c.value : 'allin';
  }

  function syncVip() {
    var isVip = currentPkg() === 'vip';
    vipInputs.forEach(function (inp) {
      var label = inp.closest('.switch');
      var note = ADDON_NOTE[inp.value];
      if (isVip) {
        inp.checked = true;
        inp.disabled = true;
        if (label) label.classList.add('is-off');
        if (note) note.textContent = NOTE_VIP[inp.value];
      } else {
        if (inp.disabled) { inp.disabled = false; inp.checked = false; }
        if (label) label.classList.remove('is-off');
        if (note) note.textContent = NOTE_ON[inp.value];
      }
    });
  }

  function calc() {
    var pkg = currentPkg();
    var base = PKG_PRICE[pkg];
    var monthly = base || 0;
    var once = 0;
    var rows = [];

    if (pkg === 'b2b') {
      rows.push({ label: 'B2B 솔루션', value: '별도 협의' });
    } else {
      rows.push({ label: PKG_NAME[pkg], value: won(base) + '원 / 월' });
    }

    addonInputs.forEach(function (inp) {
      if (!inp.checked) return;
      var a = ADDON[inp.value];
      if (!a) return;
      if (pkg === 'vip' && a.vip) {
        rows.push({ label: a.name + ' (VIP 포함)', value: '0원' });
        return;
      }
      if (a.once) { once += a.price; } else { monthly += a.price; }
      rows.push({
        label: a.name,
        value: won(a.price) + '원 · ' + (a.once ? '1회' : '월')
      });
    });

    var firstMonth = Math.round((monthly + once) * 1.1);
    var steady = Math.round(monthly * 1.1);

    if (pkg === 'b2b') {
      qoTotal.textContent = '별도 협의';
      qoVat.innerHTML = '범위 확정 후 견적 · VAT 별도';
      rows.push({ label: '안내', value: '카톡으로 조건 확인', note: true });
    } else {
      qoTotal.textContent = won(monthly);
      qoVat.innerHTML = 'VAT 별도 · 첫 달 결제 예상(VAT 포함) <b>' + won(firstMonth) + '원</b>';
      rows.push({ label: '2개월차부터 (VAT 포함)', value: won(steady) + '원' });
      if (once > 0) {
        rows.push({ label: '1회성 합계', value: won(once) + '원' });
      }
    }

    qoLines.innerHTML = rows.map(function (r) {
      return '<li' + (r.note ? ' class="qo-note"' : '') + '><span>' + r.label + '</span><b>' + r.value + '</b></li>';
    }).join('');
  }

  function buildQuoteText() {
    var pkg = currentPkg();
    var lines = ["[45's 스튜디오 견적 요청]"];
    lines.push('· 패키지: ' + PKG_NAME[pkg] + (PKG_PRICE[pkg] ? ' (' + won(PKG_PRICE[pkg]) + '원 / 월)' : ' (별도 협의)'));
    var picked = addonInputs.filter(function (i) { return i.checked; }).map(function (i) {
      if (pkg === 'vip' && ADDON[i.value].vip) return ADDON[i.value].name + ' (VIP 포함)';
      return ADDON[i.value].name;
    });
    lines.push('· 애드온: ' + (picked.length ? picked.join(', ') : '없음'));
    if (PKG_PRICE[pkg]) {
      var monthly = PKG_PRICE[pkg];
      var once = 0;
      addonInputs.forEach(function (i) {
        if (!i.checked) return;
        var a = ADDON[i.value];
        if (pkg === 'vip' && a.vip) return;
        if (a.once) once += a.price; else monthly += a.price;
      });
      lines.push('· 예상 금액: 월 ' + won(monthly) + '원 (VAT 별도)' + (once ? ' + 1회성 ' + won(once) + '원' : ''));
    }
    lines.push('');
    lines.push('이 구성으로 상담 요청드립니다. 채널 링크: ');
    return lines.join('\n');
  }

  pkgInputs.forEach(function (i) {
    i.addEventListener('change', function () { syncVip(); calc(); });
  });
  addonInputs.forEach(function (i) {
    i.addEventListener('change', calc);
  });
  if (qoCopy) {
    qoCopy.addEventListener('click', function () {
      copyText(buildQuoteText());
      flashNote(document.getElementById('copyNote2'), '구성을 복사했어요. 카카오톡 대화방에 붙여넣어 주세요.');
    });
  }
  if (pkgInputs.length) {
    syncVip();
    calc();
  }

  /* ---------- package presets from pricing cards ---------- */
  document.querySelectorAll('[data-preset]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var v = btn.dataset.preset;
      var target = pkgInputs.filter(function (i) { return i.value === v; })[0];
      if (target) {
        target.checked = true;
        syncVip();
        calc();
      }
      selectTab('quote');
    });
  });

  /* ---------- sample filters ---------- */
  var filterBtns = document.querySelectorAll('.chip-btn');
  var samples = document.querySelectorAll('#sampleGrid .sample');
  filterBtns.forEach(function (b) {
    b.addEventListener('click', function () {
      filterBtns.forEach(function (o) {
        o.classList.toggle('is-on', o === b);
        o.setAttribute('aria-pressed', String(o === b));
      });
      var f = b.dataset.filter;
      samples.forEach(function (s) {
        s.classList.toggle('is-hide', f !== 'all' && s.dataset.kind !== f);
      });
    });
  });

  /* ---------- year ---------- */
  var y = document.getElementById('year');
  if (y) y.textContent = String(new Date().getFullYear());
})();
