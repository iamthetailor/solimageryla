// Sol Imagery — homepage behaviour (vanilla JS, no build step).
(function () {
  'use strict';

  // Swap between two space-separated class sets stored in data attributes,
  // e.g. data-top="text-white" / data-scrolled="text-neutral-600".
  function swap(el, fromAttr, toAttr) {
    var from = (el.getAttribute(fromAttr) || '').split(/\s+/).filter(Boolean);
    var to = (el.getAttribute(toAttr) || '').split(/\s+/).filter(Boolean);
    el.classList.remove.apply(el.classList, from);
    el.classList.add.apply(el.classList, to);
  }

  var nav = document.getElementById('site-nav');
  var navHome = document.getElementById('nav-home');
  var menu = document.getElementById('mobile-menu');
  var menuToggle = document.getElementById('mobile-menu-toggle');
  var modal = document.getElementById('contact-modal');
  var panel = document.getElementById('contact-modal-panel');
  var form = document.getElementById('contact-form');
  var serviceSelect = document.getElementById('serviceType');
  var errorBox = document.getElementById('contact-error');
  var submitBtn = document.getElementById('contact-submit');

  // ---- Nav: transparent over the hero, white once scrolled ----------------
  var isScrolled = null;
  function onScroll() {
    var scrolled = window.scrollY > 50;
    if (scrolled === isScrolled) return;
    isScrolled = scrolled;
    var els = [nav].concat(Array.prototype.slice.call(nav.querySelectorAll('[data-scrolled]')));
    els.forEach(function (el) {
      if (scrolled) swap(el, 'data-top', 'data-scrolled');
      else swap(el, 'data-scrolled', 'data-top');
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // ---- Mobile menu ---------------------------------------------------------
  var isMenuOpen = false;
  function setMenu(open) {
    isMenuOpen = open;
    var targets = [nav, menu].concat(Array.prototype.slice.call(menu.querySelectorAll('[data-menu-open]')));
    targets.forEach(function (el) {
      if (open) swap(el, 'data-menu-closed', 'data-menu-open');
      else swap(el, 'data-menu-open', 'data-menu-closed');
    });
    var icon = menuToggle.querySelector('svg');
    icon.classList.toggle('rotate-90', open);
    icon.querySelector('[data-icon="open"]').classList.toggle('hidden', open);
    icon.querySelector('[data-icon="close"]').classList.toggle('hidden', !open);
    menuToggle.setAttribute('aria-expanded', String(open));
  }
  menuToggle.addEventListener('click', function () { setMenu(!isMenuOpen); });

  // ---- Contact modal -------------------------------------------------------
  var isModalOpen = false;
  var previouslyFocused = null;
  var previousOverflow = '';

  function getFocusable() {
    return Array.prototype.slice.call(
      panel.querySelectorAll(
        'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
      )
    ).filter(function (el) { return el.offsetParent !== null; });
  }

  function onModalKeyDown(e) {
    if (e.key === 'Escape') { closeModal(); return; }
    if (e.key !== 'Tab') return;
    var items = getFocusable();
    if (!items.length) return;
    var first = items[0];
    var last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }

  function openModal(service) {
    // A package CTA passes its tier; a generic CTA passes '' and resets the select,
    // so a previously chosen package can't linger and be submitted by mistake.
    serviceSelect.value = service || '';
    errorBox.classList.add('hidden');
    if (isModalOpen) return;
    isModalOpen = true;
    previouslyFocused = document.activeElement;
    previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    swap(modal, 'data-modal-closed', 'data-modal-open');
    modal.setAttribute('aria-hidden', 'false');
    // Wait a frame so the now-visible controls are focusable.
    requestAnimationFrame(function () {
      var items = getFocusable();
      (items[0] || panel).focus();
    });
    window.addEventListener('keydown', onModalKeyDown);
  }

  function closeModal() {
    if (!isModalOpen) return;
    isModalOpen = false;
    document.body.style.overflow = previousOverflow;
    swap(modal, 'data-modal-open', 'data-modal-closed');
    modal.setAttribute('aria-hidden', 'true');
    window.removeEventListener('keydown', onModalKeyDown);
    // Restore focus to the trigger if it's still visible (a trigger inside the closed
    // mobile drawer isn't), otherwise fall back to the always-visible nav logo.
    // (The drawer hides with visibility:hidden, which offsetParent alone can't detect.)
    var trigger = previouslyFocused;
    var visible = trigger && trigger.isConnected && (trigger.checkVisibility
      ? trigger.checkVisibility({ visibilityProperty: true })
      : trigger.offsetParent !== null);
    if (visible && trigger.focus) trigger.focus();
    else if (navHome) navHome.focus();
  }

  modal.addEventListener('click', function (e) { if (e.target === modal) closeModal(); });

  // Delegated clicks: "open contact" CTAs and "close menu" links.
  document.addEventListener('click', function (e) {
    var opener = e.target.closest('[data-open-contact]');
    if (opener) {
      e.preventDefault();
      if (isMenuOpen) setMenu(false);
      openModal(opener.getAttribute('data-open-contact'));
      return;
    }
    if (e.target.closest('[data-close-contact]')) { closeModal(); return; }
    if (e.target.closest('[data-close-menu]')) setMenu(false);
  });

  // ---- Form submission (Netlify Forms) ------------------------------------
  function setSubmitting(busy) {
    submitBtn.disabled = busy;
    submitBtn.querySelector('[data-submit-idle]').classList.toggle('hidden', busy);
    var busyEl = submitBtn.querySelector('[data-submit-busy]');
    busyEl.classList.toggle('hidden', !busy);
    busyEl.classList.toggle('flex', busy);
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (submitBtn.disabled) return;
    setSubmitting(true);
    errorBox.classList.add('hidden');

    var data = new FormData(form);
    var service = String(data.get('serviceType') || '');
    var name = String(data.get('fullName') || '').replace(/[\r\n]+/g, ' ').trim().slice(0, 100);
    // Subject line of the Netlify notification email.
    data.set('subject', 'New ' + (service || 'consultation') + ' inquiry from ' + name + ' — respond within 2 hours!');

    fetch('/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams(data).toString()
    })
      .then(function (res) {
        if (!res.ok) throw new Error('Form submission failed: ' + res.status);
        // Stash the chosen service as the "pending lead" signal; /thank-you/ consumes
        // it to fire the Meta Lead exactly once per real submission.
        try { sessionStorage.setItem('sol_pending_lead', service); } catch (err) { /* private mode */ }
        // Leave the button disabled while /thank-you/ loads to prevent double submits.
        window.location.assign('/thank-you/');
      })
      .catch(function (err) {
        console.error('Form submission error:', err);
        errorBox.classList.remove('hidden');
        setSubmitting(false);
      });
  });

  // Returning via Back from /thank-you/ either restores this page from the back/forward
  // cache exactly as it was left (modal open, submit disabled) or refills the fields
  // the browser remembered — start with a fresh, closed form either way.
  // Only on history navigation: on a first visit pageshow fires after every photo has
  // loaded, and the visitor may already be typing in the form.
  window.addEventListener('pageshow', function (e) {
    var nav = window.performance && performance.getEntriesByType && performance.getEntriesByType('navigation')[0];
    if (!e.persisted && !(nav && nav.type === 'back_forward')) return;
    form.reset();
    setSubmitting(false);
    errorBox.classList.add('hidden');
    closeModal();
  });

  // ---- Scroll-in animations -----------------------------------------------
  var animated = document.querySelectorAll('.scroll-animate');
  if ('IntersectionObserver' in window) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('animate-in');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });
    animated.forEach(function (el) { observer.observe(el); });
  } else {
    animated.forEach(function (el) { el.classList.add('animate-in'); });
  }
})();
