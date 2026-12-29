/* ==========================================================================
   지인교육연구소 | JIIN EDUCATION LAB — 홈페이지 v2 인터랙션 스크립트
   - 모바일 메뉴 · FAQ 아코디언 · 프로그램 상세 모달
   - 상담 예약 양식 / 기관 강의 의뢰 양식 (문구 복사 + 카카오톡 채팅방 자동 오픈)
   - 문구 복사 + 토스트 · 스크롤 등장 효과 · 현재 섹션 내비게이션
   ========================================================================== */
(function () {
  'use strict';

  var docEl = document.documentElement;
  docEl.classList.add('js');

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 헤더 스크롤 상태 ---------- */
  var header = document.querySelector('.site-header');
  function onScroll() {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 12);
  }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---------- 모바일 메뉴 ---------- */
  var navToggle = document.querySelector('.nav-toggle');
  var mobileMenu = document.getElementById('mobile-menu');
  var menuOpen = false;

  function setMenu(open) {
    if (!navToggle || !mobileMenu) return;
    menuOpen = !!open;
    navToggle.setAttribute('aria-expanded', menuOpen ? 'true' : 'false');
    navToggle.setAttribute('aria-label', menuOpen ? '메뉴 닫기' : '메뉴 열기');
    mobileMenu.classList.toggle('is-open', menuOpen);
    document.body.classList.toggle('menu-open', menuOpen);
  }

  if (navToggle && mobileMenu) {
    navToggle.addEventListener('click', function () {
      setMenu(!menuOpen);
    });

    mobileMenu.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        setMenu(false);
      });
    });

    document.addEventListener('click', function (e) {
      if (!menuOpen) return;
      if (mobileMenu.contains(e.target) || navToggle.contains(e.target)) return;
      setMenu(false);
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth > 1080 && menuOpen) setMenu(false);
    });
  }

  /* ---------- FAQ 아코디언 ---------- */
  var faqItems = Array.prototype.slice.call(document.querySelectorAll('.faq-item'));

  function setFaq(item, open) {
    var btn = item.querySelector('.faq-q');
    var answer = item.querySelector('.faq-a');
    item.classList.toggle('is-open', open);
    if (btn) btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (answer) {
      if (open) answer.removeAttribute('inert');
      else answer.setAttribute('inert', '');
    }
  }

  faqItems.forEach(function (item) {
    var btn = item.querySelector('.faq-q');
    if (!btn) return;
    setFaq(item, item.classList.contains('is-open'));
    btn.addEventListener('click', function () {
      var willOpen = !item.classList.contains('is-open');
      faqItems.forEach(function (other) {
        if (other !== item) setFaq(other, false);
      });
      setFaq(item, willOpen);
    });
  });

  /* ---------- 모달 ---------- */
  var modals = Array.prototype.slice.call(document.querySelectorAll('.modal'));
  var lastFocus = null;

  function getFocusable(root) {
    return Array.prototype.slice
      .call(root.querySelectorAll('a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])'))
      .filter(function (el) { return el.offsetWidth > 0 || el.offsetHeight > 0 || el.getClientRects().length > 0; });
  }

  function openModal(id) {
    var modal = document.getElementById(id);
    if (!modal) return;
    lastFocus = document.activeElement;
    modals.forEach(function (m) {
      if (m !== modal) closeModal(m, true);
    });
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');
    if (menuOpen) setMenu(false);
    var target = modal.querySelector('[data-autofocus]') || modal.querySelector('.modal-close') || modal.querySelector('.modal-dialog');
    var focusTarget = function () {
      if (!target || !modal.classList.contains('is-open')) return;
      if (modal.contains(document.activeElement)) return;
      try { target.focus({ preventScroll: true }); } catch (err) { target.focus(); }
    };
    window.requestAnimationFrame(focusTarget);
    window.setTimeout(focusTarget, 80);
  }

  function closeModal(modal, silent) {
    if (!modal || !modal.classList.contains('is-open')) return;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    var stillOpen = modals.some(function (m) { return m.classList.contains('is-open'); });
    if (!stillOpen) {
      document.body.classList.remove('modal-open');
      if (!silent && lastFocus && typeof lastFocus.focus === 'function') {
        lastFocus.focus();
      }
    }
  }

  document.addEventListener('click', function (e) {
    var programTrigger = e.target.closest ? e.target.closest('[data-program]') : null;
    if (programTrigger) {
      e.preventDefault();
      openProgram(programTrigger.getAttribute('data-program'));
      return;
    }
    var jumper = e.target.closest ? e.target.closest('[data-booking-jump]') : null;
    if (jumper) {
      e.preventDefault();
      jumpToBooking(jumper.getAttribute('data-booking-jump'));
      return;
    }
    var closer = e.target.closest ? e.target.closest('[data-modal-close]') : null;
    if (closer) {
      var modal = closer.closest('.modal');
      if (modal) closeModal(modal, false);
    }
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      var openModalEl = modals.filter(function (m) { return m.classList.contains('is-open'); })[0];
      if (openModalEl) {
        closeModal(openModalEl, false);
        return;
      }
      if (menuOpen) setMenu(false);
      return;
    }
    if (e.key === 'Tab') {
      var openEl = modals.filter(function (m) { return m.classList.contains('is-open'); })[0];
      if (!openEl) return;
      var focusable = getFocusable(openEl);
      if (!focusable.length) {
        e.preventDefault();
        return;
      }
      var first = focusable[0];
      var last = focusable[focusable.length - 1];
      if (e.shiftKey && (document.activeElement === first || !openEl.contains(document.activeElement))) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });

  /* ---------- 문구 복사 + 토스트 ---------- */
  var toast = document.getElementById('toast');
  var toastTimer = null;

  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('is-visible');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      toast.classList.remove('is-visible');
    }, 3600);
  }

  function legacyCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '0';
    ta.style.left = '0';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    try { ta.focus({ preventScroll: true }); } catch (err) { ta.focus(); }
    ta.select();
    try { ta.setSelectionRange(0, ta.value.length); } catch (err) { /* iOS 대비 */ }
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (err) { ok = false; }
    document.body.removeChild(ta);
    return ok;
  }

  function copyText(text, done) {
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(
        function () { done(true); },
        function () { done(legacyCopy(text)); }
      );
    } else {
      done(legacyCopy(text));
    }
  }

  document.addEventListener('click', function (e) {
    var btn = e.target.closest ? e.target.closest('[data-copy-target]') : null;
    if (!btn) return;
    var source = document.querySelector(btn.getAttribute('data-copy-target'));
    if (!source) return;
    var text = source.textContent.replace(/^\s+|\s+$/g, '');
    var toastMessage = btn.getAttribute('data-toast') || '복사했습니다.';

    copyText(text, function (ok) {
      showToast(ok ? toastMessage : '복사가 되지 않으면 문구를 길게 눌러 직접 복사해 주세요.');
    });
  });

  /* ---------- 주소 복사 버튼 (data-copy-text) ---------- */
  document.addEventListener('click', function (e) {
    var btn = e.target.closest ? e.target.closest('[data-copy-text]') : null;
    if (!btn) return;
    var text = btn.getAttribute('data-copy-text') || '';
    if (!text) return;
    var toastMessage = btn.getAttribute('data-toast') || '복사했습니다.';
    copyText(text, function (ok) {
      showToast(ok ? toastMessage : '복사가 되지 않으면 주소를 길게 눌러 직접 복사해 주세요.');
    });
  });

  /* ---------- 장면별 바꿔 말하기 위젯 (#scene-guide) ---------- */
  var sceneBtns = Array.prototype.slice.call(document.querySelectorAll('[data-scene-btn]'));
  var scenePanes = Array.prototype.slice.call(document.querySelectorAll('[data-scene-pane]'));

  function setScene(index) {
    sceneBtns.forEach(function (btn, i) {
      var on = i === index;
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    scenePanes.forEach(function (pane, i) {
      var on = i === index;
      pane.hidden = !on;
      pane.classList.remove('is-active');
      if (on) {
        // 전환 애니메이션을 다시 재생합니다.
        void pane.offsetWidth;
        pane.classList.add('is-active');
      }
    });
  }

  sceneBtns.forEach(function (btn, i) {
    btn.addEventListener('click', function () {
      if (btn.classList.contains('is-active')) return;
      setScene(i);
    });
    btn.addEventListener('keydown', function (e) {
      var dir = 0;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') dir = 1;
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') dir = -1;
      if (!dir) return;
      e.preventDefault();
      var next = (i + dir + sceneBtns.length) % sceneBtns.length;
      sceneBtns[next].focus();
      setScene(next);
    });
  });

  /* ---------- 프로그램 상세 모달 ---------- */
  var programModal = document.getElementById('program-modal');
  var programDetails = Array.prototype.slice.call(document.querySelectorAll('.program-detail'));

  var PROGRAM_SELECT_MAP = {
    coaching: '코어 기질',
    early: '얼리 기질',
    core: '코어 기질',
    learning: '학습 설계(웩슬러 포함)',
    readiness: '코어 기질',
    fit: '코어 기질',
    social: '사회성/상담 · 아틀리에'
  };

  function openProgram(program) {
    if (!programModal) return;
    var activeDetail = null;
    programDetails.forEach(function (detail) {
      var on = detail.getAttribute('data-program') === program;
      if (on) {
        detail.hidden = false;
        activeDetail = detail;
      } else {
        detail.hidden = true;
      }
    });
    if (!activeDetail) return;
    var dialog = programModal.querySelector('.modal-dialog');
    var heading = activeDetail.querySelector('h2');
    if (dialog && heading && heading.id) dialog.setAttribute('aria-labelledby', heading.id);
    var jumpBtn = programModal.querySelector('[data-booking-jump]');
    if (jumpBtn && PROGRAM_SELECT_MAP[program]) {
      jumpBtn.setAttribute('data-booking-jump', program);
    }
    openModal('program-modal');
  }

  function jumpToBooking(program) {
    var map = PROGRAM_SELECT_MAP;
    var select = document.getElementById('booking-program');
    if (program && map[program] && select) select.value = map[program];

    modals.forEach(function (m) {
      if (m.classList.contains('is-open')) closeModal(m, true);
    });
    document.body.classList.remove('modal-open');
    lastFocus = null;

    var section = document.getElementById('booking');
    if (section && section.scrollIntoView) {
      section.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
    }
    window.setTimeout(function () {
      var nameInput = document.getElementById('booking-name');
      if (nameInput) {
        try { nameInput.focus({ preventScroll: true }); } catch (err) { nameInput.focus(); }
      }
    }, reduceMotion ? 0 : 500);
    if (program && map[program]) {
      showToast('예약 양식에 ‘' + map[program] + '’을 채워 두었습니다.');
    }
  }

  /* ---------- 공통: 폼 문구 정리 ---------- */
  function cleanField(value, keepLines) {
    var text = String(value == null ? '' : value).trim();
    if (keepLines) {
      return text.replace(/\r?\n+/g, ' / ').replace(/[ \t]+/g, ' ').trim();
    }
    return text.replace(/\s+/g, ' ').trim();
  }

  function fieldValue(id, keepLines) {
    var el = document.getElementById(id);
    return el ? cleanField(el.value, keepLines) : '';
  }

  /* ---------- 양식 공통: 동기 복사 + 카카오톡 채팅방 자동 오픈 ---------- */
  var KAKAO_CHAT_URL = 'https://pf.kakao.com/_vDxaRX/chat';
  var FORM_COPIED_MESSAGE = '문구를 복사했습니다. 카카오톡 채팅방이 열리면 채팅창을 꾹 눌러 붙여넣기·전송해 주세요.';
  var ORG_COPIED_MESSAGE = FORM_COPIED_MESSAGE + ' 전화로 문의하셔도 됩니다.';
  var FORM_COPY_FAILED_MESSAGE = '복사가 막혀 있어요. 아래 문구를 길게 눌러 직접 복사한 뒤 카카오톡 채팅방에 붙여넣어 보내 주세요.';

  function setResultMessage(resultEl, message) {
    if (!resultEl) return;
    var span = resultEl.querySelector('.booking-result-head span');
    if (span) span.textContent = message;
  }

  function copyAndOpenKakao(text, resultEl, copiedMessage, onCopied) {
    // 1) 동기 복사 — 사용자 제스처(제출 클릭) 안에서 textarea + execCommand('copy')로 먼저 시도
    var legacyOk = legacyCopy(text);
    // 2) Clipboard API 병행 (지원 시)
    var clipboardPromise = null;
    if (navigator.clipboard && window.isSecureContext && typeof navigator.clipboard.writeText === 'function') {
      try { clipboardPromise = navigator.clipboard.writeText(text); } catch (err) { clipboardPromise = null; }
    }
    // 3) 같은 사용자 제스처 안에서 카카오톡 채팅방을 즉시 새 창으로 연다 (팝업 차단 회피)
    try {
      window.open(KAKAO_CHAT_URL, '_blank', 'noopener');
    } catch (err) { /* 차단 시에는 결과 영역의 ‘카카오톡 채널 열기’ 버튼을 사용합니다. */ }

    function report(ok) {
      setResultMessage(resultEl, ok ? copiedMessage : FORM_COPY_FAILED_MESSAGE);
      if (typeof onCopied === 'function') onCopied(ok);
    }
    if (clipboardPromise && typeof clipboardPromise.then === 'function') {
      clipboardPromise.then(
        function () { report(true); },
        function () { report(legacyOk); }
      );
    } else {
      report(legacyOk);
    }
  }

  /* ---------- 상담 예약 양식 ---------- */
  var bookingForm = document.getElementById('booking-form');
  var bookingResult = document.getElementById('booking-result');
  var bookingOutput = document.getElementById('booking-output');

  function buildBookingText() {
    return [
      '[지인교육연구소 상담 예약 신청]',
      '아이 이름: ' + (fieldValue('booking-name') || '-'),
      '나이(개월수): ' + (fieldValue('booking-age') || '-'),
      '보호자 연락처: ' + (fieldValue('booking-phone') || '-'),
      '희망 프로그램: ' + (fieldValue('booking-program') || '-'),
      '가장 고민되는 부분: ' + (fieldValue('booking-concern', true) || '-')
    ].join('\n');
  }

  function handleBookingSubmit(e) {
    if (e) e.preventDefault();
    if (!bookingForm) return;
    var anyFilled = ['booking-name', 'booking-age', 'booking-phone', 'booking-program', 'booking-concern']
      .map(function (id) {
        var el = document.getElementById(id);
        return el ? el.value.trim() : '';
      })
      .some(function (v) { return v !== ''; });

    if (!anyFilled) {
      showToast('아이 이름과 고민되는 부분을 먼저 적어 주세요.');
      var nameEl = document.getElementById('booking-name');
      if (nameEl) nameEl.focus();
      return;
    }

    var text = buildBookingText();
    if (bookingOutput) bookingOutput.textContent = text;
    if (bookingResult) bookingResult.hidden = false;

    copyAndOpenKakao(text, bookingResult, FORM_COPIED_MESSAGE, function (ok) {
      showToast(ok
        ? '신청 내용을 복사했습니다. 열린 카카오톡 채팅방에 붙여넣어 보내 주세요.'
        : '복사가 막혀 있어요. 아래 문구를 길게 눌러 직접 복사해 주세요.');
    });
    if (bookingResult && bookingResult.scrollIntoView) {
      bookingResult.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'nearest' });
    }
  }

  if (bookingForm) bookingForm.addEventListener('submit', handleBookingSubmit);

  /* ---------- 기관 강의 의뢰 양식 ---------- */
  var orgForm = document.getElementById('org-form');
  var orgResult = document.getElementById('org-result');
  var orgOutput = document.getElementById('org-output');

  function buildOrgText() {
    return [
      '[지인교육연구소 기관 강의 의뢰]',
      '기관명: ' + (fieldValue('org-agency') || '-'),
      '담당자: ' + (fieldValue('org-manager') || '-'),
      '연락처: ' + (fieldValue('org-contact') || '-'),
      '대상 / 인원: ' + (fieldValue('org-audience') || '-'),
      '회차: ' + (fieldValue('org-session') || '-'),
      '희망 일정: ' + (fieldValue('org-schedule') || '-'),
      '강의 분야: ' + (fieldValue('org-field') || '-'),
      '요청 내용: ' + (fieldValue('org-note', true) || '-')
    ].join('\n');
  }

  function handleOrgSubmit(e) {
    if (e) e.preventDefault();
    if (!orgForm) return;
    var anyFilled = ['org-agency', 'org-manager', 'org-contact', 'org-audience', 'org-session', 'org-schedule', 'org-field', 'org-note']
      .map(function (id) {
        var el = document.getElementById(id);
        return el ? el.value.trim() : '';
      })
      .some(function (v) { return v !== ''; });

    if (!anyFilled) {
      showToast('기관명과 담당자, 희망 일정을 먼저 적어 주세요.');
      var agencyEl = document.getElementById('org-agency');
      if (agencyEl) agencyEl.focus();
      return;
    }

    var text = buildOrgText();
    if (orgOutput) orgOutput.textContent = text;
    if (orgResult) orgResult.hidden = false;

    copyAndOpenKakao(text, orgResult, ORG_COPIED_MESSAGE, function (ok) {
      showToast(ok
        ? '의뢰 내용을 복사했습니다. 열린 카카오톡 채팅방에 붙여넣어 보내 주세요.'
        : '복사가 막혀 있어요. 아래 문구를 길게 눌러 직접 복사해 주세요.');
    });
    if (orgResult && orgResult.scrollIntoView) {
      orgResult.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'nearest' });
    }
  }

  if (orgForm) orgForm.addEventListener('submit', handleOrgSubmit);

  /* ---------- 스크롤 등장 효과 ---------- */
  var revealEls = Array.prototype.slice.call(document.querySelectorAll('[data-reveal]'));
  if (!reduceMotion && 'IntersectionObserver' in window && revealEls.length) {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -5% 0px' });

    revealEls.forEach(function (el) { revealObserver.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('is-visible'); });
  }

  /* ---------- 현재 섹션 내비게이션 ---------- */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.primary-nav a[href^="#"]'));
  var navSections = navLinks
    .map(function (a) { return document.querySelector(a.getAttribute('href')); })
    .filter(Boolean);

  function setActiveNav(id) {
    navLinks.forEach(function (a) {
      if (a.getAttribute('href') === '#' + id) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    });
  }

  if ('IntersectionObserver' in window && navSections.length) {
    var spyObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) setActiveNav(entry.target.id);
      });
    }, { rootMargin: '-42% 0px -52% 0px', threshold: 0 });

    navSections.forEach(function (section) { spyObserver.observe(section); });

    window.addEventListener('scroll', function () {
      var atBottom = window.innerHeight + window.scrollY >= docEl.scrollHeight - 4;
      if (atBottom) setActiveNav('contact');
    }, { passive: true });
  }
})();
