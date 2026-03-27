/* ═══════════════════════════════════════════════════════════════
   Anna Khodzhaian · Personal Trainer · script.js  (v3)
   ═══════════════════════════════════════════════════════════════ */

'use strict';

/* ── PAGE FEATURES: always initialise on DOMContentLoaded ───────
   Scroll animations, parallax, stats, FAQ, slider, contact form.
   These do NOT depend on the injected header, so they run immediately
   and never stay invisible due to a failed fetch(). */
document.addEventListener('DOMContentLoaded', () => {
    initHeroParallax();
    initScrollAnimations();
    initStatsCountUp();
    initFAQ();
    initContactForm();
    initSlider();

    /* Fallback: if the nav is already in the DOM (e.g. no components.js
       or file:// protocol), initialise it now so the page isn't broken.
       components:ready will call these again if injection succeeds first. */
    if (document.getElementById('nav')) {
        initNav();
        initModal();
        initScheduleModal();
    }
});

/* ── NAV FEATURES: initialise once header.html has been injected ─
   components.js dispatches 'components:ready' after fetch + inject.
   Even if fetch() fails it still fires, so tryInitNav() runs and
   checks whether #nav was ultimately loaded. */
document.addEventListener('components:ready', () => {
    tryInitNav();
});

let _navInitDone = false;
function tryInitNav() {
    if (_navInitDone || !document.getElementById('nav')) return;
    _navInitDone = true;
    initNav();
    initModal();
    initScheduleModal();
}


/* ══════════════════════════════════════════════════════════════
   [1] NAVIGATION
   ══════════════════════════════════════════════════════════════ */
function initNav() {
    const nav = document.getElementById('nav');
    const hamburger = document.getElementById('hamburger');
    const navLinks = document.getElementById('navLinks');
    const dropdownParents = document.querySelectorAll('.nav__item--has-dropdown');

    // Scroll: transparent → solid
    const onScroll = () => nav.classList.toggle('scrolled', window.scrollY > 40);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    // Hamburger
    hamburger.addEventListener('click', () => {
        const isOpen = navLinks.classList.toggle('open');
        hamburger.classList.toggle('active', isOpen);
        hamburger.setAttribute('aria-expanded', isOpen);
    });

    // Close mobile menu on link click
    navLinks.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => {
            if (window.innerWidth <= 768 && link.classList.contains('nav__link--trigger')) return;
            navLinks.classList.remove('open');
            hamburger.classList.remove('active');
            hamburger.setAttribute('aria-expanded', 'false');
        });
    });

    // Dropdown toggles
    dropdownParents.forEach(item => {
        const trigger = item.querySelector('.nav__link--trigger');
        if (!trigger) return;

        trigger.addEventListener('click', e => {
            // On desktop (>1024px), hover handles the dropdown.
            // On mobile (<=1024px), we toggle the 'open' class.
            if (window.innerWidth > 1024) return;

            e.preventDefault();
            e.stopPropagation();
            const isOpen = item.classList.contains('open');
            dropdownParents.forEach(other => other.classList.remove('open'));
            if (!isOpen) item.classList.add('open');
        });
    });

    document.addEventListener('click', () => {
        dropdownParents.forEach(item => item.classList.remove('open'));
    });

    // Smooth scroll
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', e => {
            const href = anchor.getAttribute('href');
            if (href === '#') return;
            const target = document.querySelector(href);
            if (!target) return;
            e.preventDefault();
            const top = target.getBoundingClientRect().top + window.scrollY - 80;
            window.scrollTo({ top, behavior: 'smooth' });
        });
    });
}


/* ══════════════════════════════════════════════════════════════
   [2] HERO PARALLAX
   ══════════════════════════════════════════════════════════════ */
function initHeroParallax() {
    const heroBg = document.querySelector('.hero__bg');
    if (!heroBg) return;
    window.addEventListener('scroll', () => {
        if (window.scrollY < window.innerHeight) {
            heroBg.style.transform = `translate3d(0, ${window.scrollY * 0.35}px, 0)`;
        }
    }, { passive: true });
}


/* ══════════════════════════════════════════════════════════════
   [3] SCROLL ANIMATIONS
   ══════════════════════════════════════════════════════════════ */
function initScrollAnimations() {
    const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            const el = entry.target;
            const parent = el.parentElement;
            const index = parent ? Array.from(parent.children).indexOf(el) : 0;

            if (el.classList.contains('scroll-fade-up') && parent?.closest('.services')) {
                el.style.transitionDelay = `${index * 150}ms`;
            } else if (el.classList.contains('scroll-scale') && parent?.closest('.pricing')) {
                el.style.transitionDelay = `${index * 200}ms`;
            } else if (el.classList.contains('scroll-fade-up') && parent?.closest('.faq')) {
                el.style.transitionDelay = `${(index % 2) * 100}ms`;
            }

            el.classList.add('is-visible');
            observer.unobserve(el);
        });
    }, { threshold: 0.12 });

    document.querySelectorAll(
        '.scroll-slide-left, .scroll-slide-right, .scroll-fade-up, .scroll-fade, .scroll-scale'
    ).forEach(el => observer.observe(el));
}


/* ══════════════════════════════════════════════════════════════
   [4] STATS COUNT-UP
   ══════════════════════════════════════════════════════════════ */
function initStatsCountUp() {
    const counters = document.querySelectorAll('.stats__number');
    let triggered = false;

    const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (entry.isIntersecting && !triggered) {
                triggered = true;
                counters.forEach(animateCounter);
                observer.disconnect();
            }
        });
    }, { threshold: 0.4 });

    const section = document.getElementById('stats');
    if (section) observer.observe(section);
}

function animateCounter(el) {
    const target = parseInt(el.dataset.target, 10);
    const suffix = el.dataset.suffix || '';
    const duration = 2000;
    const start = performance.now();

    const step = now => {
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        el.textContent = Math.round(eased * target) + suffix;
        if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
}


/* ══════════════════════════════════════════════════════════════
   [5] FAQ ACCORDION
   ══════════════════════════════════════════════════════════════ */
function initFAQ() {
    const items = document.querySelectorAll('.faq__item');
    items.forEach(item => {
        const btn = item.querySelector('.faq__question');
        btn.addEventListener('click', () => {
            const isOpen = item.classList.contains('open');
            items.forEach(other => {
                other.classList.remove('open');
                other.querySelector('.faq__question').setAttribute('aria-expanded', 'false');
            });
            if (!isOpen) {
                item.classList.add('open');
                btn.setAttribute('aria-expanded', 'true');
            }
        });
    });
}


/* ══════════════════════════════════════════════════════════════
   [6] CONTACT FORM
   ══════════════════════════════════════════════════════════════ */
function initContactForm() {
    const form = document.getElementById('contactForm');
    if (!form) return;

    form.addEventListener('submit', e => {
        e.preventDefault();
        const submitBtn = form.querySelector('.contact__submit');
        const original = submitBtn.textContent;
        const name = form.querySelector('#name').value.trim();
        const email = form.querySelector('#email').value.trim();
        const message = form.querySelector('#message').value.trim();

        if (!name || !email || !message) { shakeButton(submitBtn); return; }

        submitBtn.textContent = 'Sending...';
        submitBtn.disabled = true;
        submitBtn.style.opacity = '0.7';

        setTimeout(() => {
            submitBtn.textContent = '✓ Message Sent!';
            submitBtn.style.background = '#22c55e';
            submitBtn.style.borderColor = '#22c55e';
            submitBtn.style.color = '#fff';
            submitBtn.style.opacity = '1';
            form.reset();
            setTimeout(() => {
                submitBtn.textContent = original;
                submitBtn.style.background = '';
                submitBtn.style.borderColor = '';
                submitBtn.style.color = '';
                submitBtn.disabled = false;
            }, 3000);
        }, 1200);
    });
}

function shakeButton(btn) {
    btn.style.animation = 'none';
    btn.offsetHeight;
    btn.style.animation = 'shake 0.4s ease';
    btn.addEventListener('animationend', () => { btn.style.animation = ''; }, { once: true });
}

const _shakeStyle = document.createElement('style');
_shakeStyle.textContent = `
  @keyframes shake {
    0%,100% { transform: translateX(0); }
    20%      { transform: translateX(-6px); }
    40%      { transform: translateX(6px); }
    60%      { transform: translateX(-4px); }
    80%      { transform: translateX(4px); }
  }
`;
document.head.appendChild(_shakeStyle);


/* ══════════════════════════════════════════════════════════════
   [7] SLIDER  — touch-drag + mouse-drag + buttons + dots
   ══════════════════════════════════════════════════════════════ */
function initSlider() {
    const track = document.getElementById('sliderTrack');
    const wrapper = track ? track.parentElement : null;  // .slider-wrapper — stays fixed
    const dotsWrap = document.getElementById('sliderDots');
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');
    if (!track || !wrapper || !dotsWrap || !prevBtn || !nextBtn) return;

    const cards = Array.from(track.querySelectorAll('.team__card'));
    const total = cards.length;
    let current = 0;

    /* -- Disable image drag so images never steal touches -- */
    track.querySelectorAll('img').forEach(img => {
        img.draggable = false;
        img.style.pointerEvents = 'none';
        img.style.userSelect = 'none';
        img.style.webkitUserSelect = 'none';
    });

    /* -- Build dots -- */
    cards.forEach((_, i) => {
        const dot = document.createElement('button');
        dot.className = 'dot' + (i === 0 ? ' active' : '');
        dot.setAttribute('aria-label', 'Go to slide ' + (i + 1));
        dot.addEventListener('click', () => goTo(i));
        dotsWrap.appendChild(dot);
    });

    /* -- Compute centred translateX for a given index -- */
    function targetOffset(index) {
        const wrapW = track.parentElement.offsetWidth;
        const card = cards[index];
        const cardW = card.offsetWidth;
        return -card.offsetLeft + (wrapW - cardW) / 2;
    }

    /* -- Apply transform -- */
    function applyTransform(x, animated) {
        track.style.transition = animated
            ? 'transform 0.45s cubic-bezier(0.4,0,0.2,1)'
            : 'none';
        track.style.transform = `translateX(${x}px)`;
    }

    /* -- Full state update -- */
    function goTo(index, animated = true) {
        current = Math.max(0, Math.min(index, total - 1));
        applyTransform(targetOffset(current), animated);

        cards.forEach((c, i) => {
            c.classList.toggle('active', i === current);
            c.classList.toggle('side', i !== current);
        });

        dotsWrap.querySelectorAll('.dot').forEach((d, i) =>
            d.classList.toggle('active', i === current)
        );

        prevBtn.disabled = current === 0;
        nextBtn.disabled = current === total - 1;
    }

    /* -- Buttons -- */
    prevBtn.addEventListener('click', () => goTo(current - 1));
    nextBtn.addEventListener('click', () => goTo(current + 1));

    /* -- Click side card to navigate -- */
    cards.forEach((card, i) => {
        card.addEventListener('click', () => { if (i !== current) goTo(i); });
    });

    /* -- Keyboard -- */
    document.addEventListener('keydown', e => {
        if (e.key === 'ArrowRight') goTo(current + 1);
        if (e.key === 'ArrowLeft') goTo(current - 1);
    });

    /* ── Touch + Mouse drag ──────────────────────────────────────
       Strategy:
       1. On start  — record finger/cursor position + current offset.
       2. On move   — determine axis on first movement > 5px.
                      If horizontal: follow finger live (no transition).
                      If vertical:   skip moving, let browser scroll.
                      IMPORTANT: do NOT set dragging = false on vertical
                      so that touchend always runs clean-up correctly.
       3. On end    — if dragged > THRESHOLD, snap to next/prev, else
                      snap back to current slide.
    ─────────────────────────────────────────────────────────────── */
    const THRESHOLD = 50; // px to count as intentional swipe
    let startX = 0;
    let startY = 0;
    let startOff = 0;   // translateX at drag start
    let isDragging = false;
    let axis = null;    // 'h' | 'v' | null (determined once per gesture)

    function getCurrentTranslateX() {
        const m = new DOMMatrix(getComputedStyle(track).transform);
        return m.m41;
    }

    function dragStart(x, y) {
        startX = x;
        startY = y;
        startOff = getCurrentTranslateX();
        isDragging = true;
        axis = null;
        track.style.transition = 'none';
    }

    function dragMove(x, y) {
        if (!isDragging) return;
        const dx = x - startX;
        const dy = y - startY;

        // Determine axis once we have enough movement (5px deadzone)
        if (axis === null && (Math.abs(dx) > 5 || Math.abs(dy) > 5)) {
            axis = Math.abs(dx) >= Math.abs(dy) ? 'h' : 'v';
        }

        // Only move the track for confirmed horizontal drags
        if (axis === 'h') {
            const min = targetOffset(total - 1) - 60;
            const max = targetOffset(0) + 60;
            const clamped = Math.max(min, Math.min(max, startOff + dx));
            applyTransform(clamped, false);
        }
        // For 'v' or null: do nothing — browser handles vertical scroll
    }

    function dragEnd(x) {
        if (!isDragging) return;
        isDragging = false;

        if (axis !== 'h') {
            // Not a horizontal gesture — snap back without animation change
            // (track was never moved, so nothing to do)
            return;
        }

        const dx = x - startX;
        if (dx < -THRESHOLD && current < total - 1) {
            goTo(current + 1);
        } else if (dx > THRESHOLD && current > 0) {
            goTo(current - 1);
        } else {
            goTo(current); // snap back
        }
    }

    /* Touch — listeners on the WRAPPER (not the track) so the hit-area
       never shifts when the track is translateX'd to show slides 2, 3, 4.
       touch-action:pan-y on .slider-wrapper (CSS) tells the browser to
       handle vertical scroll natively; all touch events pass to JS here. */
    wrapper.addEventListener('touchstart', e => {
        dragStart(e.touches[0].clientX, e.touches[0].clientY);
    }, { passive: true });

    wrapper.addEventListener('touchmove', e => {
        dragMove(e.touches[0].clientX, e.touches[0].clientY);
    }, { passive: true });

    wrapper.addEventListener('touchend', e => {
        dragEnd(e.changedTouches[0].clientX);
    }, { passive: true });

    wrapper.addEventListener('touchcancel', e => {
        dragEnd(e.changedTouches[0].clientX);
    }, { passive: true });

    /* Mouse — also on wrapper for consistency */
    wrapper.addEventListener('mousedown', e => {
        dragStart(e.clientX, e.clientY);
        e.preventDefault(); // prevent text selection during mouse drag
    });

    window.addEventListener('mousemove', e => {
        if (isDragging) dragMove(e.clientX, e.clientY);
    });

    window.addEventListener('mouseup', e => {
        if (isDragging) dragEnd(e.clientX);
    });

    /* Resize */
    let resizeTimer;
    window.addEventListener('resize', () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => goTo(current, false), 120);
    });

    /* Init */
    window.addEventListener('load', () => goTo(0, false));
    goTo(0, false);
}



/* ══════════════════════════════════════════════════════════════
   [8] CONTACT MODAL
   ══════════════════════════════════════════════════════════════ */
function initModal() {
    const overlay = document.getElementById('contactModal');
    const triggers = document.querySelectorAll('.js-open-modal');
    const closeBtn = document.getElementById('closeModalBtn');
    const form = document.getElementById('contactModalForm');
    if (!overlay || !triggers.length || !closeBtn || !form) return;

    const open = () => { overlay.classList.add('active'); document.body.style.overflow = 'hidden'; };
    const close = () => { overlay.classList.remove('active'); document.body.style.overflow = ''; };

    triggers.forEach(btn => btn.addEventListener('click', e => { e.preventDefault(); open(); }));
    closeBtn.addEventListener('click', close);
    overlay.addEventListener('click', e => { if (e.target === overlay) close(); });

    form.addEventListener('submit', e => {
        e.preventDefault();
        const submitBtn = form.querySelector('.contact__submit');
        const originalText = submitBtn.textContent;
        const name = form.querySelector('#modal-name').value.trim();
        const phone = form.querySelector('#modal-phone').value.trim();
        const email = form.querySelector('#modal-email').value.trim();
        const msg = form.querySelector('#modal-message').value.trim();

        if (!name || !phone) { shakeButton(submitBtn); return; }

        submitBtn.textContent = 'Sending...';
        submitBtn.disabled = true;
        submitBtn.style.opacity = '0.7';

        fetch(form.action, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
            body: JSON.stringify({
                _captcha: 'false',
                name, phone,
                email: email || 'Not provided',
                message: msg || 'Not provided',
            }),
        })
            .then(r => { if (!r.ok) throw new Error('Network error'); return r.json(); })
            .then(() => {
                submitBtn.textContent = '✓ Request Sent!';
                submitBtn.style.background = '#22c55e';
                submitBtn.style.borderColor = '#22c55e';
                submitBtn.style.color = '#fff';
                submitBtn.style.opacity = '1';
                form.reset();
                setTimeout(() => {
                    close();
                    setTimeout(() => {
                        submitBtn.textContent = originalText;
                        submitBtn.style.background = '';
                        submitBtn.style.borderColor = '';
                        submitBtn.style.color = '';
                        submitBtn.disabled = false;
                    }, 400);
                }, 2000);
            })
            .catch(() => {
                submitBtn.textContent = 'Error. Try Again.';
                shakeButton(submitBtn);
                setTimeout(() => {
                    submitBtn.textContent = originalText;
                    submitBtn.style.opacity = '1';
                    submitBtn.disabled = false;
                }, 3000);
            });
    });
}


/* ══════════════════════════════════════════════════════════════
   [9] SCHEDULE MODAL
   ══════════════════════════════════════════════════════════════ */
function initScheduleModal() {
    const overlay = document.getElementById('scheduleModal');
    const triggers = document.querySelectorAll('.js-open-schedule-modal');
    const closeBtn = document.getElementById('scheduleCloseModalBtn');
    const form = document.getElementById('scheduleModalForm');
    if (!overlay || !triggers.length || !closeBtn || !form) return;

    const open = () => { overlay.classList.add('active'); document.body.style.overflow = 'hidden'; };
    const close = () => { overlay.classList.remove('active'); document.body.style.overflow = ''; };

    triggers.forEach(btn => btn.addEventListener('click', e => { e.preventDefault(); open(); }));
    closeBtn.addEventListener('click', close);
    overlay.addEventListener('click', e => { if (e.target === overlay) close(); });

    form.addEventListener('submit', e => {
        e.preventDefault();
        const submitBtn = form.querySelector('.contact__submit');
        const originalText = submitBtn.textContent;
        const name = form.querySelector('#sched-name').value.trim();
        const phone = form.querySelector('#sched-phone').value.trim();
        const email = form.querySelector('#sched-email').value.trim();
        const msg = form.querySelector('#sched-message').value.trim();

        if (!name || !phone || !msg) { shakeButton(submitBtn); return; }

        submitBtn.textContent = 'Sending...';
        submitBtn.disabled = true;
        submitBtn.style.opacity = '0.7';

        fetch(form.action, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
            body: JSON.stringify({
                _captcha: 'false',
                _subject: 'Schedule Request from Website',
                name, phone,
                email: email || 'Not provided',
                message: msg,
            }),
        })
            .then(r => { if (!r.ok) throw new Error('Network error'); return r.json(); })
            .then(() => {
                submitBtn.textContent = '✓ Request Sent!';
                submitBtn.style.background = '#22c55e';
                submitBtn.style.borderColor = '#22c55e';
                submitBtn.style.color = '#fff';
                submitBtn.style.opacity = '1';
                setTimeout(() => {
                    close();
                    setTimeout(() => {
                        submitBtn.textContent = originalText;
                        submitBtn.style.background = '';
                        submitBtn.style.borderColor = '';
                        submitBtn.style.color = '';
                        submitBtn.disabled = false;
                    }, 400);
                }, 2000);
            })
            .catch(() => {
                submitBtn.textContent = 'Error. Try Again.';
                shakeButton(submitBtn);
                setTimeout(() => {
                    submitBtn.textContent = originalText;
                    submitBtn.style.opacity = '1';
                    submitBtn.disabled = false;
                }, 3000);
            });
    });
}