/* ==========================================================================
   지인교육연구소 · 지인아틀리에 — 인터랙션 스크립트
   - 모바일 메뉴 · 대상 탭(학부모/기관) · FAQ 아코디언 · 모달(문의/제안)
   - 문구 복사 · 스크롤 등장 효과 · 현재 섹션 내비게이션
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

    // 메뉴 바깥 클릭 시 닫기
    document.addEventListener('click', function (e) {
      if (!menuOpen) return;
      if (mobileMenu.contains(e.target) || navToggle.contains(e.target)) return;
      setMenu(false);
    });

    // 넓은 화면으로 돌아가면 닫기
    window.addEventListener('resize', function () {
      if (window.innerWidth > 980 && menuOpen) setMenu(false);
    });
  }

  /* ---------- 대상 탭 (학부모 / 기관·학교) ---------- */
  var audTabs = Array.prototype.slice.call(document.querySelectorAll('.aud-tab'));
  var audPanels = Array.prototype.slice.call(document.querySelectorAll('.aud-panel'));

  function selectAudience(aud, focusTab) {
    audTabs.forEach(function (tab) {
      var active = tab.dataset.aud === aud;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', active ? 'true' : 'false');
      tab.tabIndex = active ? 0 : -1;
      if (active && focusTab) tab.focus();
    });
    audPanels.forEach(function (panel) {
      var active = panel.dataset.aud === aud;
      if (active) {
        panel.hidden = false;
      } else {
        panel.hidden = true;
      }
    });
    document.body.dataset.audience = aud;
  }

  audTabs.forEach(function (tab, index) {
    tab.addEventListener('click', function () {
      selectAudience(tab.dataset.aud, false);
    });
    tab.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      e.preventDefault();
      var dir = e.key === 'ArrowRight' ? 1 : -1;
      var next = audTabs[(index + dir + audTabs.length) % audTabs.length];
      selectAudience(next.dataset.aud, true);
    });
  });
  if (audTabs.length) selectAudience('parent', false);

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
    var card = e.target.closest ? e.target.closest('.program-card[data-program]') : null;
    if (card) {
      e.preventDefault();
      openProgram(card.getAttribute('data-program'));
      return;
    }
    var jumper = e.target.closest ? e.target.closest('[data-booking-jump]') : null;
    if (jumper) {
      e.preventDefault();
      jumpToBooking(jumper.getAttribute('data-booking-jump'));
      return;
    }
    var opener = e.target.closest ? e.target.closest('[data-modal-open]') : null;
    if (opener) {
      e.preventDefault();
      openModal(opener.getAttribute('data-modal-open'));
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
    }, 3200);
  }

  function legacyCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '0';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (err) { ok = false; }
    document.body.removeChild(ta);
    return ok;
  }

  document.addEventListener('click', function (e) {
    var btn = e.target.closest ? e.target.closest('[data-copy-target]') : null;
    if (!btn) return;
    var source = document.querySelector(btn.getAttribute('data-copy-target'));
    if (!source) return;
    var text = source.textContent.replace(/^\s+|\s+$/g, '');
    var toastMessage = btn.getAttribute('data-toast') || '복사했어요.';

    function done(ok) {
      showToast(ok ? toastMessage : '복사가 되지 않으면 문구를 길게 눌러 직접 복사해 주세요.');
    }

    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(legacyCopy(text)); });
    } else {
      done(legacyCopy(text));
    }
  });

  /* ---------- 프로그램(상담 메뉴) 상세 모달 ---------- */
  var programModal = document.getElementById('program-modal');
  var programDetails = Array.prototype.slice.call(document.querySelectorAll('.program-detail'));

  var PROGRAM_SELECT_MAP = {
    early: '얼리 기질',
    core: '코어 기질',
    learning: '학습 설계(웩슬러 포함)',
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
      showToast('예약 양식에 ‘' + map[program] + '’을 채워 두었어요.');
    }
  }

  /* ---------- 상담 예약 양식 ---------- */
  var bookingForm = document.getElementById('booking-form');
  var bookingResult = document.getElementById('booking-result');
  var bookingOutput = document.getElementById('booking-output');

  function cleanField(value, keepLines) {
    var text = String(value == null ? '' : value).trim();
    if (keepLines) {
      return text.replace(/\r?\n+/g, ' / ').replace(/[ \t]+/g, ' ').trim();
    }
    return text.replace(/\s+/g, ' ').trim();
  }

  function buildBookingText() {
    function val(id, keepLines) {
      var el = document.getElementById(id);
      return el ? cleanField(el.value, keepLines) : '';
    }
    return [
      '[지인에듀 상담 예약 신청]',
      '아이 이름: ' + (val('booking-name') || '-'),
      '나이(개월수): ' + (val('booking-age') || '-'),
      '보호자 연락처: ' + (val('booking-phone') || '-'),
      '희망 프로그램: ' + (val('booking-program') || '-'),
      '가장 고민되는 부분: ' + (val('booking-concern', true) || '-')
    ].join('\n');
  }

  function handleBookingSubmit(e) {
    if (e) e.preventDefault();
    if (!bookingForm) return;
    var requiredAny = ['booking-name', 'booking-age', 'booking-phone', 'booking-program', 'booking-concern']
      .map(function (id) {
        var el = document.getElementById(id);
        return el ? el.value.trim() : '';
      })
      .some(function (v) { return v !== ''; });

    if (!requiredAny) {
      showToast('아이 이름과 고민되는 부분을 먼저 적어 주세요.');
      var nameEl = document.getElementById('booking-name');
      if (nameEl) nameEl.focus();
      return;
    }

    var text = buildBookingText();
    if (bookingOutput) bookingOutput.textContent = text;
    if (bookingResult) bookingResult.hidden = false;

    function finish(ok) {
      showToast(ok
        ? '신청 내용을 복사했어요. 카카오톡 채널에 붙여넣어 보내 주세요.'
        : '복사가 막혀 있어요. 아래 문구를 길게 눌러 직접 복사해 주세요.');
      if (bookingResult && bookingResult.scrollIntoView) {
        bookingResult.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'nearest' });
      }
    }

    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(function () { finish(true); }, function () { finish(legacyCopy(text)); });
    } else {
      finish(legacyCopy(text));
    }
  }

  if (bookingForm) bookingForm.addEventListener('submit', handleBookingSubmit);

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
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });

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

    // 화면 끝까지 내려가면 '문의' 활성화
    window.addEventListener('scroll', function () {
      var atBottom = window.innerHeight + window.scrollY >= docEl.scrollHeight - 4;
      if (atBottom) setActiveNav('contact');
    }, { passive: true });
  }
})();
