/* ═══════════════════════════════════════════════════════════════
   components.js — Shared Header / Footer Injector
   Fetches header.html and footer.html and injects them into every
   page. After injection fires 'components:ready' so script.js can
   initialise navigation and other interactive elements.

   ⚠️  fetch() is blocked on the file:// protocol in Chrome/Edge.
       Serve with VS Code Live Server or: python -m http.server 8080
   ═══════════════════════════════════════════════════════════════ */

(function () {
    'use strict';

    /* Determine the base path so pages in sub-directories still work */
    const base = document.currentScript
        ? document.currentScript.src.replace(/components\.js.*$/, '')
        : '';

    async function loadComponents() {
        const hEl = document.getElementById('site-header');
        const fEl = document.getElementById('site-footer');

        try {
            const [headerHTML, footerHTML] = await Promise.all([
                fetch(base + 'header.html').then(r => {
                    if (!r.ok) throw new Error('header.html not found');
                    return r.text();
                }),
                fetch(base + 'footer.html').then(r => {
                    if (!r.ok) throw new Error('footer.html not found');
                    return r.text();
                }),
            ]);

            if (hEl) hEl.innerHTML = headerHTML;
            if (fEl) fEl.innerHTML = footerHTML;

            /* Mark the active nav link based on current page */
            highlightActiveLink();

        } catch (err) {
            console.warn(
                '[components.js] Could not load shared header/footer.\n' +
                'Open with a local HTTP server (Live Server / python -m http.server).\n' +
                'Error:', err.message
            );
        } finally {
            /* Always fire the ready event so script.js can initialise */
            document.dispatchEvent(new CustomEvent('components:ready'));
        }
    }

    /* ── Highlight the active nav link ────────────────────────── */
    function highlightActiveLink() {
        const path = window.location.pathname;
        const page = path.split('/').pop() || 'index.html';

        document.querySelectorAll('.nav__link[data-page]').forEach(link => {
            const linkPage = link.getAttribute('data-page');
            const isActive =
                (linkPage === 'home' && (page === 'index.html' || page === '')) ||
                (linkPage === 'about' && page === 'about.html') ||
                (linkPage === 'contact' && page === 'contact.html');

            if (isActive) {
                link.style.color = 'var(--accent)';
            }
        });

        /* Services page — highlight the Services trigger */
        if (page === 'services.html') {
            const trigger = document.querySelector('.nav__link--trigger');
            if (trigger) trigger.style.color = 'var(--accent)';
        }
    }

    /* Run immediately — don't wait for DOMContentLoaded because the
       placeholder divs are already in the DOM when the script runs */
    loadComponents();
})();
