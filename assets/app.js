/* =========================================================
   45's 스튜디오 — site behaviour
   2026.12.24 개편 (정본 단가표 · 카테고리 포트폴리오 · 견적 계산기)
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
      name: '첫 달 파일럿 · 주 3편',
      price: '월 190,000원',
      includes: ['주 3편 · 월 12편 (4주)', '유튜브 쇼츠', '로고 · 자막 풀세팅', '편당 15,833원 · 정가 290,000원']
    },
    allin1: {
      name: '3채널 올인원 · 매일 1편',
      price: '월 990,000원 (첫 달 750,000원)',
      includes: ['매일 1편 · 월 30편', '채널 업로드 90개 (쇼츠·릴스·틱톡)', '채널별 규격 · 훅 · 해시태그 세팅', '쇼츠 단독 정가 790,000원 + 200,000원']
    },
    story3: {
      name: '스토리 풀기획 쇼츠 · 주 3편',
      price: '월 590,000원 (첫 달 390,000원)',
      includes: ['1~3분 스토리 재구성', 'AI 성우 내레이션', 'BGM·효과음 · 자료 그래픽', '편당 32,500원']
    },
    longform: {
      name: '롱폼 편집 · 베이직/스탠다드',
      price: '편당 150,000원~ (베이직 10~15분)',
      includes: ['컷편집 + 전체 말자막', '스탠다드: 강조 자막 · BGM·효과음 · 자료화면', '원본 10~15분 / 20~30분', '월 8편 이상 정기 계약 시 월 정액 협의']
    },
    vip: {
      name: 'VIP 풀케어',
      price: '월 1,500,000~2,000,000원',
      includes: ['매일 2편 · 월 60편', '3채널 직접 업로드', '월 1회 성과 요약 리포트', '다음 달 주제 제안']
    },
    b2b: {
      name: 'B2B 자동화 솔루션',
      price: '별도 협의',
      includes: ['자체 숏폼 자동화 시스템 구축', '구축형 세팅비 300~500만 원 + 월 이용료 30~50만 원', 'SaaS 월 20~40만 원', '대행사 · 기업 채널 다수 운영']
    }
  };

  var LABELS = {
    0: { creator: '유튜버·크리에이터', expert: '전문직·컨설턴트', brand: '브랜드·쇼핑몰·제조', local: '매장·지역 사업', corp: '기업·기관' },
    1: { zero: '아직 없음·막 시작', small: '구독 1만 미만', mid: '구독 1만~10만', big: '구독 10만 이상' },
    2: { growth: '조회수·구독자 성장', lead: '상담·문의 늘리기', sales: '제품 판매', time: '3채널 운영·시간 절약' },
    3: { pilot: '첫 달 파일럿 190,000원', daily: '매일 1편 3채널', daily2: '매일 2편+운영', longform: '롱폼 편집만', unknown: '모르겠음(추천)' }
  };

  var GOAL_LINE = {
    growth: '조회수·구독자 성장이 목표라면 편수, 즉 노출량이 먼저입니다.',
    lead: '상담·문의가 목표라면 첫 3초에 질문을 던지고 답을 미루는 구성이 필요합니다.',
    sales: '제품 판매가 목표라면 구매 장면을 3초 안에 배치해야 합니다.',
    time: '3채널 운영이 부담이라면 납품 단계에서 규격을 나눠 드리는 게 맞습니다.'
  };

  var WHY = {
    pilot: [
      '첫 달 190,000원으로 주 3편을 받아보고 늘리는 쪽이 안전합니다.',
      '로고·자막 풀세팅이 포함되어 채널 톤부터 맞출 수 있습니다.'
    ],
    allin1: [
      '매일 1편 30편이면 쇼츠·릴스·틱톡이 같은 주에 계속 올라갑니다.',
      '3채널 규격을 각각 맞춰 납품하므로 따로 편집할 일이 없습니다.'
    ],
    story3: [
      '1~3분 스토리로 재구성해 약관·수치·사례를 설득력 있게 풀어냅니다.',
      'AI 성우 내레이션·자료 그래픽·음질 보정이 포함됩니다.'
    ],
    longform: [
      '촬영 원본만 있으면 컷편집·전체 말자막까지 롱폼 완성본으로 납품합니다.',
      '스탠다드는 강조 자막·BGM·효과음·자료화면까지 들어갑니다.',
      '월 8편 이상 정기 계약 시 분량을 묶어 월 정액으로 협의합니다.'
    ],
    vip: [
      '매일 2편 60편에 3채널 직접 업로드까지 맡기면 올리는 일이 사라집니다.',
      '월 1회 성과 요약 리포트로 다음 달 주제까지 함께 봅니다.'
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
    if (a[3] === 'longform') return 'longform';
    if (a[3] === 'pilot') return 'pilot';
    if (a[3] === 'daily') return 'allin1';
    if (a[3] === 'daily2') return 'vip';
    // 모르겠음 → 규모·목표·업종으로 판단
    if (a[1] === 'big') return 'vip';
    if (a[2] === 'time') return 'allin1';
    if (a[0] === 'expert') return 'story3';
    if (a[1] === 'zero' || a[1] === 'small') return 'pilot';
    return 'allin1';
  }

  function whyList(a, key) {
    var out = [];
    out.push('<b>' + LABELS[0][a[0]] + ' · ' + LABELS[1][a[1]] + ' · ' + LABELS[2][a[2]] + '</b> 기준으로 추천했습니다.');
    if (GOAL_LINE[a[2]]) out.push(GOAL_LINE[a[2]]);
    WHY[key].forEach(function (line) { out.push(line); });
    if (a[1] === 'big' && key !== 'vip' && key !== 'b2b') {
      out.push('구독 10만 이상 채널은 톤 관리가 중요해, 다음 단계에서 VIP 풀케어를 권합니다.');
    }
    return out;
  }

  function showStep(n) {
    step = n;
    diagQuestions.forEach(function (q, i) { q.hidden = i !== n; });
    if (diagStepEl) diagStepEl.textContent = String(n + 1);
    if (diagBar) diagBar.style.width = ((n + 1) / 4 * 100) + '%';
    if (diagBack) diagBack.disabled = n === 0;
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
     실시간 견적 계산기 — 정본 단가표(2026.12) 기준
     ========================================================= */
  var PRODUCTS = {
    pilot:    { name: '파일럿 · 주 3편 (월 12편)',        price: 190000, unit: '월', note: '첫 달 한정 가격 · 정가 290,000원' },
    shorts3:  { name: '쇼츠 단독 · 주 3편 (월 12편)',     price: 290000, first: 190000, unit: '월' },
    shorts1:  { name: '쇼츠 단독 · 매일 1편 (월 30편)',   price: 790000, first: 490000, unit: '월' },
    shorts2:  { name: '쇼츠 단독 · 매일 2편 (월 60편)',   price: 1390000, first: 890000, unit: '월' },
    allin3:   { name: '3채널 올인원 · 주 3편 (업로드 36개)',  price: 490000, first: 390000, unit: '월' },
    allin1:   { name: '3채널 올인원 · 매일 1편 (업로드 90개)', price: 990000, first: 750000, unit: '월' },
    allin2:   { name: '3채널 올인원 · 매일 2편 (업로드 180개)', price: 1590000, first: 1050000, unit: '월' },
    story3:   { name: '스토리 풀기획 · 주 3편 (월 12편)', price: 590000, first: 390000, unit: '월' },
    story1:   { name: '스토리 풀기획 · 매일 1편 (월 30편)', price: 1290000, first: 890000, unit: '월' },
    longB15:  { name: '롱폼 베이직 · 원본 10~15분',       price: 150000, unit: '편' },
    longB30:  { name: '롱폼 베이직 · 원본 20~30분',       price: 200000, unit: '편' },
    longS15:  { name: '롱폼 스탠다드 · 원본 10~15분',     price: 200000, unit: '편' },
    longS30:  { name: '롱폼 스탠다드 · 원본 20~30분',     price: 250000, unit: '편' },
    vip:      { name: 'VIP 풀케어 (매일 2편 · 월 60편)',  min: 1500000, max: 2000000, unit: '월' },
    b2b:      { name: 'B2B 자동화 시스템',               custom: true, unit: '월' }
  };

  var ADDON = {
    upload:  { name: '3채널 예약 업로드 + 제목·태그·고정댓글', min: 150000, max: 200000, once: false },
    funnel:  { name: '상담·DB 유입 퍼널 세팅', min: 100000, max: 100000, once: false },
    card:    { name: '블로그·인스타 요약 카드', min: 150000, max: 150000, once: false },
    cmsong:  { name: '채널 전용 CM송', min: 150000, max: 300000, once: true },
    account: { name: '인스타·틱톡 계정 세팅', min: 150000, max: 200000, once: true },
    consult: { name: '전체 숏폼 성장·유입 컨설팅', min: 300000, max: 500000, once: false }
  };

  var qProduct = document.getElementById('qProduct');
  var qFirst = document.getElementById('qFirst');
  var firstSwitch = document.getElementById('firstSwitch');
  var firstNote = document.getElementById('firstNote');
  var addonInputs = Array.prototype.slice.call(document.querySelectorAll('input[name="addon"]'));
  var uploadInput = addonInputs.filter(function (i) { return i.value === 'upload'; })[0];
  var upNote = document.getElementById('upNote');
  var qoTotal = document.getElementById('qoTotal');
  var qoUnit = document.getElementById('qoUnit');
  var qoVat = document.getElementById('qoVat');
  var qoLines = document.getElementById('qoLines');
  var qoCopy = document.getElementById('qoCopy');

  function won(n) { return Math.round(n).toLocaleString('ko-KR'); }
  function wonRange(min, max) { return min === max ? won(min) : won(min) + '~' + won(max); }
  function currentProduct() { return qProduct ? PRODUCTS[qProduct.value] : null; }

  function syncFirst() {
    var p = currentProduct();
    if (!p || !qFirst || !firstSwitch) return;
    if (p.first) {
      firstSwitch.classList.remove('is-off');
      qFirst.disabled = false;
      if (firstNote) firstNote.textContent = '정가 ' + won(p.price) + '원 → 첫 달 ' + won(p.first) + '원';
    } else {
      firstSwitch.classList.add('is-off');
      qFirst.disabled = true;
      qFirst.checked = false;
      if (firstNote) {
        firstNote.textContent = p.price === 190000
          ? '파일럿 가격은 첫 달 한정 190,000원입니다'
          : '첫 달 할인가가 없는 상품입니다';
      }
    }
  }

  function syncVip() {
    if (!qProduct || !uploadInput) return;
    var isVip = qProduct.value === 'vip';
    var label = uploadInput.closest('.switch');
    if (isVip) {
      uploadInput.checked = false;
      uploadInput.disabled = true;
      if (label) label.classList.add('is-off');
      if (upNote) upNote.textContent = 'VIP 포함 · +0원';
    } else {
      uploadInput.disabled = false;
      if (label) label.classList.remove('is-off');
      if (upNote) upNote.textContent = '+150,000~200,000원 · 월';
    }
  }

  function calc() {
    if (!qProduct || !qoTotal) return;
    var key = qProduct.value;
    var p = PRODUCTS[key];
    var rows = [];

    if (p.custom) {
      qoTotal.textContent = '별도 협의';
      qoUnit.textContent = '';
      qoVat.textContent = '범위 확정 후 견적 · VAT 별도';
      rows.push({ label: p.name, value: '구축형 세팅비 300~500만 원 + 월 30~50만 원' });
      rows.push({ label: 'SaaS', value: '월 20~40만 원' });
      rows.push({ label: '안내', value: '카톡으로 조건 확인', note: true });
      qoLines.innerHTML = rows.map(function (r) {
        return '<li' + (r.note ? ' class="qo-note"' : '') + '><span>' + r.label + '</span><b>' + r.value + '</b></li>';
      }).join('');
      return;
    }

    var isVip = key === 'vip';
    var useFirst = !!(p.first && qFirst && qFirst.checked);
    var bMin = p.price != null ? (useFirst ? p.first : p.price) : p.min;
    var bMax = p.price != null ? (useFirst ? p.first : p.price) : p.max;

    rows.push({
      label: p.name + (useFirst ? ' · 첫 달' : ''),
      value: (bMin === bMax ? won(bMin) : won(bMin) + '~' + won(bMax)) + '원 / ' + p.unit + (p.note ? ' · ' + p.note : '')
    });

    var monthlyMin = 0, monthlyMax = 0, onceMin = 0, onceMax = 0;

    addonInputs.forEach(function (inp) {
      if (!inp.checked) return;
      var a = ADDON[inp.value];
      if (!a) return;
      if (isVip && inp.value === 'upload') {
        rows.push({ label: a.name + ' (VIP 포함)', value: '0원' });
        return;
      }
      if (a.once) { onceMin += a.min; onceMax += a.max; }
      else { monthlyMin += a.min; monthlyMax += a.max; }
      rows.push({
        label: a.name,
        value: wonRange(a.min, a.max) + '원 · ' + (a.once ? '1회' : '월')
      });
    });

    if (p.unit === '편') {
      qoTotal.textContent = wonRange(bMin, bMax);
      qoUnit.textContent = '원 / 편';
      qoVat.innerHTML = 'VAT 별도 · VAT 포함 참고 <b>' + wonRange(bMin * 1.1, bMax * 1.1) + '원</b>';
      if (monthlyMin > 0) rows.push({ label: '애드온 월 합계 (별도)', value: wonRange(monthlyMin, monthlyMax) + '원' });
      if (onceMin > 0) rows.push({ label: '1회성 합계', value: wonRange(onceMin, onceMax) + '원' });
      rows.push({ label: '안내', value: '롱폼 편집은 편당 단가입니다', note: true });
    } else {
      var totMin = bMin + monthlyMin;
      var totMax = bMax + monthlyMax;
      qoTotal.textContent = wonRange(totMin, totMax);
      qoUnit.textContent = '원 / 월' + (useFirst ? ' (첫 달)' : '');
      qoVat.innerHTML = 'VAT 별도 · VAT 포함 참고 <b>' + wonRange(totMin * 1.1, totMax * 1.1) + '원</b>';
      if (useFirst) {
        rows.push({ label: '2개월차부터 (정가 기준)', value: wonRange(p.price + monthlyMin, p.price + monthlyMax) + '원 / 월' });
      }
      if (onceMin > 0) rows.push({ label: '1회성 합계 (VAT 별도)', value: wonRange(onceMin, onceMax) + '원' });
    }

    qoLines.innerHTML = rows.map(function (r) {
      return '<li' + (r.note ? ' class="qo-note"' : '') + '><span>' + r.label + '</span><b>' + r.value + '</b></li>';
    }).join('');
  }

  function buildQuoteText() {
    if (!qProduct) return '';
    var p = PRODUCTS[qProduct.value];
    var lines = ["[45's 스튜디오 견적 요청]"];
    if (p.custom) {
      lines.push('· 상품: ' + p.name + ' (별도 협의)');
    } else {
      var useFirst = !!(p.first && qFirst && qFirst.checked);
      var bMin = p.price != null ? (useFirst ? p.first : p.price) : p.min;
      var bMax = p.price != null ? (useFirst ? p.first : p.price) : p.max;
      lines.push('· 상품: ' + p.name + (useFirst ? ' (첫 달 파일럿 할인가)' : '') + ' — ' + wonRange(bMin, bMax) + '원 / ' + p.unit + ' (VAT 별도)');
    }
    var picked = addonInputs.filter(function (i) { return i.checked; }).map(function (i) {
      if (qProduct.value === 'vip' && i.value === 'upload') return ADDON[i.value].name + ' (VIP 포함)';
      return ADDON[i.value].name;
    });
    lines.push('· 애드온: ' + (picked.length ? picked.join(', ') : '없음'));
    lines.push('');
    lines.push('이 구성으로 상담 요청드립니다. 채널 링크: ');
    return lines.join('\n');
  }

  if (qProduct) {
    qProduct.addEventListener('change', function () { syncFirst(); syncVip(); calc(); });
    if (qFirst) qFirst.addEventListener('change', calc);
    addonInputs.forEach(function (i) { i.addEventListener('change', calc); });
    if (qoCopy) {
      qoCopy.addEventListener('click', function () {
        copyText(buildQuoteText());
        flashNote(document.getElementById('copyNote2'), '구성을 복사했어요. 카카오톡 대화방에 붙여넣어 주세요.');
      });
    }
    syncFirst();
    syncVip();
    calc();
  }

  /* ---------- pricing card presets → quote calculator ---------- */
  document.querySelectorAll('[data-preset]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var v = btn.dataset.preset;
      if (qProduct && PRODUCTS[v]) {
        qProduct.value = v;
        syncFirst();
        syncVip();
        if (PRODUCTS[v].first && qFirst && !qFirst.disabled) qFirst.checked = true;
        calc();
      }
      selectTab('quote');
      var sec = document.getElementById('diagnosis');
      if (sec) sec.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
    });
  });

  /* ---------- portfolio filters (data-kind 토큰) ---------- */
  var filterBtns = document.querySelectorAll('.chip-btn');
  var sampleCards = document.querySelectorAll('#sampleGrid .sample, #sampleGrid .sample-cta');
  filterBtns.forEach(function (b) {
    b.addEventListener('click', function () {
      filterBtns.forEach(function (o) {
        o.classList.toggle('is-on', o === b);
        o.setAttribute('aria-pressed', String(o === b));
      });
      var f = b.dataset.filter;
      sampleCards.forEach(function (s) {
        var kinds = (s.dataset.kind || '').split(/\s+/);
        s.classList.toggle('is-hide', f !== 'all' && kinds.indexOf(f) === -1);
      });
    });
  });

  /* ---------- year ---------- */
  var y = document.getElementById('year');
  if (y) y.textContent = String(new Date().getFullYear());
})();
