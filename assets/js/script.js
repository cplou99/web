'use strict';

document.addEventListener('DOMContentLoaded', () => {
  /* ------------------------------------------------------------------------
     1. Theme Toggle (Light default, persisted in localStorage)
     ------------------------------------------------------------------------ */
  const root = document.documentElement;
  const themeButtons = document.querySelectorAll('[data-theme-toggle]');

  const setTheme = (theme) => {
    if (theme === 'dark') {
      root.setAttribute('data-theme', 'dark');
    } else {
      root.removeAttribute('data-theme');
    }
    try {
      localStorage.setItem('theme', theme);
    } catch (_) {}
  };

  themeButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      setTheme(next);
    });
  });

  /* ------------------------------------------------------------------------
     2. Copy Email Button
     ------------------------------------------------------------------------ */
  const copyText = async (text) => {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return;
    }
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
  };

  document.querySelectorAll('[data-copy-email]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const email = btn.getAttribute('data-copy-email');
      try {
        await copyText(email);
        btn.classList.add('copied');
        btn.setAttribute('title', 'Copied!');
        setTimeout(() => {
          btn.classList.remove('copied');
          btn.setAttribute('title', 'Copy email');
        }, 1800);
      } catch (_) {}
    });
  });

  /* ------------------------------------------------------------------------
     3. News Expandable Toggle
     ------------------------------------------------------------------------ */
  const newsToggle = document.querySelector('[data-news-toggle]');
  const extraNews = document.querySelectorAll('.news-extra');

  if (newsToggle && extraNews.length > 0) {
    newsToggle.addEventListener('click', () => {
      const expanded = newsToggle.getAttribute('aria-expanded') === 'true';
      const nextExpanded = !expanded;
      extraNews.forEach((item) => {
        item.hidden = !nextExpanded;
      });
      newsToggle.setAttribute('aria-expanded', String(nextExpanded));
      newsToggle.textContent = nextExpanded
        ? 'Show fewer updates'
        : 'Show earlier updates (2024)';
    });
  }

  /* ------------------------------------------------------------------------
     4. Publications Topic Filter + Dynamic Counts
     ------------------------------------------------------------------------ */
  const filterButtons = document.querySelectorAll('[data-filter]');
  const pubItems = Array.from(document.querySelectorAll('.pub-item'));

  const matchesFilter = (item, filter) => {
    if (filter === 'all') return true;
    const tags = (item.dataset.tags || '').split(/\s+/);
    return tags.includes(filter);
  };

  // Populate accurate counts on each filter pill
  filterButtons.forEach((btn) => {
    const filter = btn.dataset.filter;
    const countEl = btn.querySelector('.filter-count');
    if (countEl) {
      const count = pubItems.filter((item) => matchesFilter(item, filter)).length;
      countEl.textContent = count;
    }

    btn.addEventListener('click', () => {
      filterButtons.forEach((b) => {
        const isActive = b === btn;
        b.classList.toggle('active', isActive);
        b.setAttribute('aria-selected', String(isActive));
      });

      pubItems.forEach((item) => {
        item.classList.toggle('is-hidden', !matchesFilter(item, filter));
      });
    });
  });

  /* ------------------------------------------------------------------------
     5. Expandable [Abs] & [BibTeX] Drawers + Copy BibTeX
     ------------------------------------------------------------------------ */
  document.querySelectorAll('[data-drawer-trigger]').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const targetId = trigger.getAttribute('data-drawer-trigger');
      const drawer = document.getElementById(targetId);
      if (!drawer) return;

      const card = trigger.closest('.pub-body');
      const isCurrentlyOpen = !drawer.hidden;

      // Close any other open drawer inside the same publication item
      if (card) {
        card.querySelectorAll('.pub-drawer').forEach((d) => {
          d.hidden = true;
        });
        card.querySelectorAll('[data-drawer-trigger]').forEach((t) => {
          t.setAttribute('aria-expanded', 'false');
        });
      }

      if (!isCurrentlyOpen) {
        drawer.hidden = false;
        trigger.setAttribute('aria-expanded', 'true');
      }
    });
  });

  document.querySelectorAll('[data-copy-bib]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const pre = btn.parentElement.querySelector('pre');
      if (!pre) return;
      try {
        await copyText(pre.innerText.trim());
        btn.textContent = 'Copied!';
        btn.classList.add('copied');
        setTimeout(() => {
          btn.textContent = 'Copy';
          btn.classList.remove('copied');
        }, 1800);
      } catch (_) {}
    });
  });

  /* ------------------------------------------------------------------------
     6. Publication Figure Lightbox Modal (Images, Animated GIFs & MP4/WebM)
     ------------------------------------------------------------------------ */
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxVideo = document.getElementById('lightbox-video');
  const lightboxCaption = document.getElementById('lightbox-caption');
  let lastFocusedEl = null;

  const isVideoSrc = (src) => /\.(mp4|webm|mov)(\?.*)?$/i.test(src || '');

  const openLightbox = (src, caption, alt) => {
    if (!lightbox || !lightboxImg) return;
    lastFocusedEl = document.activeElement;

    if (lightboxVideo && isVideoSrc(src)) {
      lightboxImg.hidden = true;
      lightboxImg.src = '';
      lightboxVideo.src = src;
      lightboxVideo.hidden = false;
      lightboxVideo.play().catch(() => {});
    } else {
      if (lightboxVideo) {
        lightboxVideo.pause();
        lightboxVideo.removeAttribute('src');
        lightboxVideo.hidden = true;
      }
      lightboxImg.hidden = false;
      lightboxImg.src = src;
      lightboxImg.alt = alt || caption || 'Publication figure';
    }

    if (lightboxCaption) lightboxCaption.textContent = caption || '';
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
    const closeBtn = lightbox.querySelector('.lightbox-close');
    if (closeBtn) closeBtn.focus();
  };

  const closeLightbox = () => {
    if (!lightbox || lightbox.hidden) return;
    lightbox.hidden = true;
    if (lightboxVideo && !lightboxVideo.hidden) {
      lightboxVideo.pause();
      lightboxVideo.removeAttribute('src');
      lightboxVideo.hidden = true;
    }
    document.body.style.overflow = '';
    if (lastFocusedEl && typeof lastFocusedEl.focus === 'function') {
      lastFocusedEl.focus();
    }
  };

  document.querySelectorAll('[data-lightbox]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const src = btn.getAttribute('data-lightbox');
      const caption = btn.getAttribute('data-caption');
      const img = btn.querySelector('img');
      openLightbox(src, caption, img ? img.alt : '');
    });
  });

  document.querySelectorAll('[data-lightbox-close]').forEach((el) => {
    el.addEventListener('click', closeLightbox);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeLightbox();
  });

  /* ------------------------------------------------------------------------
     7. Scroll-Spy for Sticky Sidebar Navigation
     ------------------------------------------------------------------------ */
  const sections = Array.from(document.querySelectorAll('[data-section]'));
  const navLinks = Array.from(document.querySelectorAll('[data-section-link]'));

  const setActiveNav = (id) => {
    navLinks.forEach((link) => {
      link.classList.toggle('active', link.getAttribute('data-section-link') === id);
    });
  };

  if (sections.length > 0 && navLinks.length > 0) {
    let ticking = false;
    const updateActiveSection = () => {
      ticking = false;
      if (window.innerHeight + window.scrollY >= document.body.offsetHeight - 24) {
        setActiveNav(sections[sections.length - 1].id);
        return;
      }
      let current = sections[0].id;
      for (const sec of sections) {
        if (sec.getBoundingClientRect().top <= 160) {
          current = sec.id;
        }
      }
      setActiveNav(current);
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(updateActiveSection);
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    updateActiveSection();
  }
});
