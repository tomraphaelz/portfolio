document.addEventListener('DOMContentLoaded', () => {

  // =========================================
  // 0. LANGUAGE MEMORY
  // =========================================
  const langLinks = document.querySelectorAll('.lang-pill-custom a, .lang-pill-mobile a');
  langLinks.forEach(link => {
    link.addEventListener('click', () => {
      try {
        if (link.classList.contains('lang-link-en')) {
          localStorage.setItem('preferredLang', 'en');
        } else if (link.classList.contains('lang-link-de')) {
          localStorage.setItem('preferredLang', 'de');
        }
      } catch (_) {
        // Ignore storage errors on restricted origins
      }
    });
  });

  // =========================================
  // 1. GLOBALE FUNKTIONEN (Laufen überall)
  // =========================================

  // --- Copyright Jahr (sprachbewusst) ---
  const copyEl = document.getElementById('copyright-text');
  if (copyEl) {
    const isEnglishDoc = document.documentElement.lang === 'en';
    const rightsText = isEnglishDoc ? 'All rights reserved.' : 'Alle Rechte vorbehalten.';
    copyEl.innerHTML = `&copy; ${new Date().getFullYear()} Tom Ziegler. ${rightsText}`;
  }

  // --- Scroll to Top Button ---
  const scrollToTopBtn = document.getElementById('scrollToTop');
  if (scrollToTopBtn) {
    window.addEventListener('scroll', () => {
      const shouldShow = window.scrollY > 300;
      scrollToTopBtn.style.opacity = shouldShow ? '1' : '0';
      scrollToTopBtn.style.pointerEvents = shouldShow ? 'auto' : 'none';
    });
    scrollToTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // =========================================
  // 2. HOMEPAGE LOGIK (Nur Index.html)
  // =========================================

  // --- Mobile Menu (Nur wenn Button existiert) ---
  const menuBtn = document.getElementById('menu-btn');
  const mobileMenu = document.getElementById('mobile-menu');
  const mobileLinks = mobileMenu ? mobileMenu.querySelectorAll('a') : [];
  let isMenuOpen = false;

  function toggleMenu(forceClose = false) {
    if (!menuBtn || !mobileMenu) return;

    isMenuOpen = forceClose ? false : !isMenuOpen;

    if (isMenuOpen) {
      mobileMenu.classList.remove('opacity-0', 'pointer-events-none');
      mobileMenu.classList.add('opacity-100');
      menuBtn.setAttribute('aria-expanded', 'true');
    } else {
      mobileMenu.classList.add('opacity-0', 'pointer-events-none');
      mobileMenu.classList.remove('opacity-100');
      menuBtn.setAttribute('aria-expanded', 'false');
    }

    // Hamburger Animation
    const bar1 = document.getElementById('bar1');
    const bar2 = document.getElementById('bar2');
    const bar3 = document.getElementById('bar3');
    if (bar1 && bar2 && bar3) {
      if (isMenuOpen) {
        bar1.classList.add('rotate-45', 'translate-y-2');
        bar2.classList.add('opacity-0');
        bar3.classList.add('-rotate-45', '-translate-y-2');
      } else {
        bar1.classList.remove('rotate-45', 'translate-y-2');
        bar2.classList.remove('opacity-0');
        bar3.classList.remove('-rotate-45', '-translate-y-2');
      }
    }
  }

  if (menuBtn) {
    menuBtn.addEventListener('click', () => toggleMenu());
    mobileLinks.forEach(link => link.addEventListener('click', () => toggleMenu(true)));
    window.addEventListener('resize', () => {
      if (window.innerWidth >= 1024) toggleMenu(true);
    });
  }

  // --- Dezenter Navigation Scroll-Spy (Homepage) ---
  const desktopNavSectionLinks = Array.from(document.querySelectorAll('.nav-header nav a[href^="#"]'));
  if (desktopNavSectionLinks.length > 0) {
    const mobileNavSectionLinks = Array.from(document.querySelectorAll('#mobile-menu a[href^="#"]'));
    const navHeaderEl = document.querySelector('.nav-header');

    const spyTargets = desktopNavSectionLinks
      .map(link => {
        const hash = link.getAttribute('href');
        const section = hash ? document.querySelector(hash) : null;
        return section ? { hash, section } : null;
      })
      .filter(Boolean);

    if (spyTargets.length > 0) {
      let currentActiveHash = null;
      let spyTicking = false;

      const setActiveNav = (hash) => {
        if (hash === currentActiveHash) return;
        currentActiveHash = hash;

        desktopNavSectionLinks.forEach(link => {
          const isMatch = link.getAttribute('href') === hash;
          link.classList.toggle('is-active', isMatch);
          if (isMatch) {
            link.setAttribute('aria-current', 'location');
          } else {
            link.removeAttribute('aria-current');
          }
        });

        mobileNavSectionLinks.forEach(link => {
          const isMatch = link.getAttribute('href') === hash;
          link.classList.toggle('is-active', isMatch);
          if (isMatch) {
            link.setAttribute('aria-current', 'location');
          } else {
            link.removeAttribute('aria-current');
          }
        });
      };

      const updateScrollSpy = () => {
        spyTicking = false;
        const navBottom = navHeaderEl ? navHeaderEl.getBoundingClientRect().bottom : 80;
        const readingLine = navBottom + window.innerHeight * 0.28;
        const nearBottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 40;

        if (nearBottom) {
          setActiveNav(spyTargets[spyTargets.length - 1].hash);
          return;
        }

        let activeHash = null;
        for (const target of spyTargets) {
          if (target.section.getBoundingClientRect().top <= readingLine) {
            activeHash = target.hash;
          }
        }
        setActiveNav(activeHash);
      };

      const requestSpyUpdate = () => {
        if (!spyTicking) {
          spyTicking = true;
          requestAnimationFrame(updateScrollSpy);
        }
      };

      updateScrollSpy();
      window.addEventListener('scroll', requestSpyUpdate, { passive: true });
      window.addEventListener('resize', requestSpyUpdate, { passive: true });
    }
  }

  // --- Tabs (Lebenslauf) ---
  const tabExp = document.getElementById('tab-exp');
  const tabCert = document.getElementById('tab-cert');
  const expPanel = document.getElementById('exp-panel');
  const certPanel = document.getElementById('cert-panel');

  if (tabExp && tabCert && expPanel && certPanel) {
    const pillContainer = tabExp.closest('.cv-pill-custom');
    const switchTab = (isExp) => {
      // Toggle container wrapper class
      if (pillContainer) {
        pillContainer.classList.toggle('cv-pill-exp', isExp);
        pillContainer.classList.toggle('cv-pill-cert', !isExp);
      }

      // Accessibility attributes
      tabExp.setAttribute('aria-selected', isExp ? 'true' : 'false');
      tabCert.setAttribute('aria-selected', isExp ? 'false' : 'true');

      // Panels
      isExp ? expPanel.classList.remove('hidden') : expPanel.classList.add('hidden');
      isExp ? certPanel.classList.add('hidden') : certPanel.classList.remove('hidden');
    };

    tabExp.addEventListener('click', () => switchTab(true));
    tabCert.addEventListener('click', () => switchTab(false));
  }

  // --- CV Accordions (Always active on desktop & mobile) ---
  const cvItems = document.querySelectorAll('.cv-item');
  if (cvItems.length > 0) {
    cvItems.forEach(item => {
      item.addEventListener('click', (e) => {
        // If clicking a link inside, proceed normally
        if (e.target.closest('a')) {
          return;
        }

        const accordion = item.querySelector('.cv-accordion');
        if (!accordion) return;

        const isExpanded = accordion.classList.contains('is-expanded');
        
        // Get the parent container to only close items in the same tab/list panel
        const parentContainer = item.closest('.cv-list-container');
        if (parentContainer) {
          const otherItems = parentContainer.querySelectorAll('.cv-item');
          otherItems.forEach(otherItem => {
            if (otherItem !== item) {
              const otherAccordion = otherItem.querySelector('.cv-accordion');
              if (otherAccordion && otherAccordion.classList.contains('is-expanded')) {
                otherAccordion.style.maxHeight = '0';
                otherAccordion.classList.remove('is-expanded');
                otherItem.setAttribute('aria-expanded', 'false');
              }
            }
          });
        }

        // Toggle current accordion
        if (isExpanded) {
          accordion.style.maxHeight = '0';
          accordion.classList.remove('is-expanded');
          item.setAttribute('aria-expanded', 'false');
        } else {
          accordion.classList.add('is-expanded');
          accordion.style.maxHeight = accordion.scrollHeight + 'px';
          item.setAttribute('aria-expanded', 'true');
        }
      });

      item.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          item.click();
        }
      });
    });

    // Resize handler to adjust max-height of active accordions dynamically
    window.addEventListener('resize', () => {
      document.querySelectorAll('.cv-item[aria-expanded="true"]').forEach(item => {
        const accordion = item.querySelector('.cv-accordion');
        if (accordion && accordion.classList.contains('is-expanded')) {
          accordion.style.maxHeight = accordion.scrollHeight + 'px';
        }
      });
    });
  }


  // --- Fade In Observer (Home & Project Pages) ---
  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('fadein-visible');
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });
  document.querySelectorAll('.project-fadein').forEach(el => observer.observe(el));

  // --- EDITORIAL FILMSTRIP RAIL & MOBILE ACCORDION LOGIK ---
  const projectItems = Array.from(document.querySelectorAll('.project-item'));
  const projectListContainer = document.querySelector('.project-list-container');
  const filmstripRail = document.querySelector('.project-filmstrip-rail');
  const hoverImageContainer = document.getElementById('project-hover-image');
  const filmstripTrack = document.getElementById('project-filmstrip-track');
  const filmstripIndexEl = document.getElementById('filmstrip-index');
  const filmstripLabelEl = document.getElementById('filmstrip-label');
  const navHeader = document.querySelector('.nav-header');

  if (projectItems.length > 0 && filmstripRail && hoverImageContainer && filmstripTrack) {
    const isEnglish = document.documentElement.lang === 'en';
    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const totalCountStr = String(projectItems.length).padStart(2, '0');

    // Build vertical filmstrip slides dynamically from project rows (preloaded, zero flicker)
    filmstripTrack.innerHTML = '';
    const slideElements = projectItems.map((item, idx) => {
      const imgSrc = item.getAttribute('data-image');
      const title = item.querySelector('h3') ? item.querySelector('h3').textContent.trim() : `Project ${idx + 1}`;
      const numStr = String(idx + 1).padStart(2, '0');
      const slide = document.createElement('div');
      slide.className = 'filmstrip-slide';

      if (imgSrc) {
        const img = document.createElement('img');
        img.src = imgSrc;
        img.alt = `${title} Preview`;
        img.decoding = 'async';
        slide.appendChild(img);
      } else {
        slide.classList.add('filmstrip-nda-slide', 'flex', 'flex-col', 'items-center', 'justify-center', 'p-6', 'text-center', 'gap-3');
        const ndaTitle = isEnglish ? `${numStr} // CONFIDENTIAL` : `${numStr} // VERTRAULICH`;
        const ndaSub = isEnglish
          ? 'No public preview available (under NDA)'
          : 'Keine öffentliche Vorschau (Geheimhaltungsvereinbarung)';
        slide.innerHTML = `
          <div class="w-10 h-10 rounded-full bg-white border border-neutral-200/80 shadow-xs flex items-center justify-center text-neutral-500">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" class="w-4 h-4">
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
              <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
            </svg>
          </div>
          <div class="space-y-1">
            <p class="font-mono text-[10px] tracking-widest uppercase text-neutral-500">${ndaTitle}</p>
            <p class="text-xs font-light text-neutral-500">${ndaSub}</p>
          </div>
        `;
      }
      filmstripTrack.appendChild(slide);
      return { slide, title, numStr, hasImage: Boolean(imgSrc) };
    });

    // Rail physics state (rAF runs ONLY while animating — zero idle CPU load)
    let activeIndex = 0;
    let isInteracting = false;
    let currentY = 24;
    let targetY = 24;
    let currentParallaxX = 0;
    let targetParallaxX = 0;
    let currentParallaxY = 0;
    let targetParallaxY = 0;
    let rafId = null;

    const LERP_RAIL = 0.14;
    const LERP_PARALLAX = 0.12;
    const NAV_CLEARANCE = 24;
    const VIEWPORT_BOTTOM_CLEARANCE = 24;
    const RAIL_TOP_PAD = 24;
    const RAIL_BOTTOM_PAD = 24;

    function computeClampedTargetY(index) {
      const item = projectItems[index];
      if (!item || window.innerWidth < 1024) return RAIL_TOP_PAD;

      const railRect = filmstripRail.getBoundingClientRect();
      const itemRect = item.getBoundingClientRect();
      const stageHeight = hoverImageContainer.offsetHeight || 242;
      const navBottom = navHeader ? navHeader.getBoundingClientRect().bottom : 80;

      // Ideal Y: vertically centered on the active project row
      const idealLocalY = (itemRect.top - railRect.top) + (itemRect.height - stageHeight) / 2;

      // Hard safety bounds: never enter sticky nav zone, never leave viewport or rail
      const minViewportLocalY = (navBottom + NAV_CLEARANCE) - railRect.top;
      const maxViewportLocalY = (window.innerHeight - stageHeight - VIEWPORT_BOTTOM_CLEARANCE) - railRect.top;

      const minLocalY = Math.max(RAIL_TOP_PAD, minViewportLocalY);
      const maxRailLocalY = Math.max(RAIL_TOP_PAD, railRect.height - stageHeight - RAIL_BOTTOM_PAD);
      const maxLocalY = Math.min(maxRailLocalY, maxViewportLocalY);

      if (minLocalY > maxLocalY) {
        return Math.min(maxRailLocalY, Math.max(RAIL_TOP_PAD, minLocalY));
      }

      return Math.max(minLocalY, Math.min(maxLocalY, idealLocalY));
    }

    function applyTransforms() {
      // Clamp vertical micro-parallax within rail bounds & below sticky nav clearance zone
      const railRect = filmstripRail.getBoundingClientRect();
      const stageHeight = hoverImageContainer.offsetHeight || 242;
      const navBottom = navHeader ? navHeader.getBoundingClientRect().bottom : 80;
      const maxRailLocalY = Math.max(RAIL_TOP_PAD, railRect.height - stageHeight - RAIL_BOTTOM_PAD);
      const minSafeY = Math.min(maxRailLocalY, Math.max(RAIL_TOP_PAD, (navBottom + NAV_CLEARANCE) - railRect.top));
      const finalY = Math.min(maxRailLocalY, Math.max(minSafeY, currentY + currentParallaxY));
      const finalX = currentParallaxX;

      hoverImageContainer.style.transform = `translate3d(${finalX.toFixed(2)}px, ${finalY.toFixed(2)}px, 0)`;

      // Counter-parallax on active slide image for subtle optical depth
      const activeSlide = slideElements[activeIndex];
      if (activeSlide && activeSlide.hasImage) {
        activeSlide.slide.style.setProperty('--img-px', `${(-finalX * 0.65).toFixed(2)}px`);
        activeSlide.slide.style.setProperty('--img-py', `${(-currentParallaxY * 0.5).toFixed(2)}px`);
      }
    }

    function tick() {
      if (reducedMotionQuery.matches) {
        currentY = targetY;
        currentParallaxX = 0;
        currentParallaxY = 0;
        applyTransforms();
        rafId = null;
        return;
      }

      currentY += (targetY - currentY) * LERP_RAIL;
      currentParallaxX += (targetParallaxX - currentParallaxX) * LERP_PARALLAX;
      currentParallaxY += (targetParallaxY - currentParallaxY) * LERP_PARALLAX;

      applyTransforms();

      const settled =
        Math.abs(targetY - currentY) < 0.2 &&
        Math.abs(targetParallaxX - currentParallaxX) < 0.08 &&
        Math.abs(targetParallaxY - currentParallaxY) < 0.08;

      if (!settled || isInteracting) {
        rafId = requestAnimationFrame(tick);
      } else {
        currentY = targetY;
        currentParallaxX = targetParallaxX;
        currentParallaxY = targetParallaxY;
        applyTransforms();
        rafId = null;
      }
    }

    function ensureAnimating() {
      if (rafId === null && window.innerWidth >= 1024) {
        rafId = requestAnimationFrame(tick);
      }
    }

    function updateMeta(index) {
      const meta = slideElements[index];
      if (!meta) return;
      if (filmstripIndexEl) {
        filmstripIndexEl.textContent = `${meta.numStr} / ${totalCountStr}`;
      }
      if (filmstripLabelEl) {
        filmstripLabelEl.textContent = meta.title;
      }
    }

    function activateProject(index, { snap = false } = {}) {
      if (window.innerWidth < 1024) return;

      // Reset counter-parallax on previous slide
      const prevSlide = slideElements[activeIndex];
      if (prevSlide && prevSlide.hasImage && activeIndex !== index) {
        prevSlide.slide.style.setProperty('--img-px', '0px');
        prevSlide.slide.style.setProperty('--img-py', '0px');
      }

      activeIndex = index;
      updateMeta(index);

      if (snap || reducedMotionQuery.matches) {
        filmstripTrack.classList.add('no-transition');
        filmstripTrack.style.transform = `translate3d(0, ${-index * 100}%, 0)`;
        void filmstripTrack.offsetHeight;
        filmstripTrack.classList.remove('no-transition');
      } else {
        filmstripTrack.style.transform = `translate3d(0, ${-index * 100}%, 0)`;
      }

      targetY = computeClampedTargetY(index);
      if (snap || reducedMotionQuery.matches) {
        currentY = targetY;
        currentParallaxX = 0;
        currentParallaxY = 0;
        applyTransforms();
      } else {
        ensureAnimating();
      }
    }

    // Initialize resting position aligned to Project 01 (and re-sync once custom fonts finish loading)
    if (window.innerWidth >= 1024) {
      activateProject(0, { snap: true });
      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(() => {
          if (window.innerWidth >= 1024 && !isInteracting) {
            activateProject(activeIndex, { snap: true });
          }
        });
      }
    }

    // Bind Desktop Hover, Micro-Parallax, Keyboard Focus & Click/Mobile Accordion
    projectItems.forEach((item, index) => {
      item.addEventListener('mouseenter', () => {
        if (window.innerWidth >= 1024) {
          isInteracting = true;
          hoverImageContainer.classList.add('is-active');
          activateProject(index);
        }
      });

      item.addEventListener('mousemove', (e) => {
        if (window.innerWidth >= 1024 && !reducedMotionQuery.matches) {
          const rect = item.getBoundingClientRect();
          const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
          const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
          targetParallaxX = Math.max(-1, Math.min(1, nx)) * 6;
          targetParallaxY = Math.max(-1, Math.min(1, ny)) * 8;
          ensureAnimating();
        }
      });

      item.addEventListener('focusin', () => {
        if (window.innerWidth >= 1024) {
          isInteracting = true;
          hoverImageContainer.classList.add('is-active');
          targetParallaxX = 0;
          targetParallaxY = 0;
          activateProject(index);
        }
      });

      // Keyboard toggle for non-link (NDA) items on mobile
      item.addEventListener('keydown', (e) => {
        if (window.innerWidth < 768 && !item.querySelector('a.project-main-row') && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          item.click();
        }
      });

      // Native link navigation on desktop (>= 768px) & Accordion toggle on mobile (< 768px)
      item.addEventListener('click', (e) => {
        // On desktop: native <a class="project-main-row"> handles click, Cmd+Click, middle-click & context menu
        if (window.innerWidth >= 768) {
          return;
        }

        // On mobile: let explicit links inside the expanded accordion navigate natively
        if (e.target.closest('.mobile-accordion a')) {
          return;
        }

        // Allow modifier-clicks (Cmd/Ctrl/Shift/middle-click) to open native link directly
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) {
          return;
        }

        e.preventDefault();
        e.stopPropagation();

        const accordion = item.querySelector('.mobile-accordion');
        const arrow = item.querySelector('.md\\:hidden svg');
        if (!accordion) return;

        const isExpanded = accordion.classList.contains('is-expanded');

        // Collapse all other accordions first
        projectItems.forEach(otherItem => {
          if (otherItem !== item) {
            const otherAccordion = otherItem.querySelector('.mobile-accordion');
            const otherArrow = otherItem.querySelector('.md\\:hidden svg');
            if (otherAccordion && otherAccordion.classList.contains('is-expanded')) {
              otherAccordion.style.maxHeight = '0';
              otherAccordion.classList.remove('is-expanded');
              if (otherArrow) otherArrow.classList.remove('rotate-90');
              otherItem.setAttribute('aria-expanded', 'false');
            }
          }
        });

        // Toggle current accordion
        if (isExpanded) {
          accordion.style.maxHeight = '0';
          accordion.classList.remove('is-expanded');
          if (arrow) arrow.classList.remove('rotate-90');
          item.setAttribute('aria-expanded', 'false');
        } else {
          accordion.classList.add('is-expanded');
          accordion.style.maxHeight = accordion.scrollHeight + 'px';
          if (arrow) arrow.classList.add('rotate-90');
          item.setAttribute('aria-expanded', 'true');
        }
      });
    });

    if (projectListContainer) {
      const relaxRail = () => {
        isInteracting = false;
        hoverImageContainer.classList.remove('is-active');
        targetParallaxX = 0;
        targetParallaxY = 0;
        ensureAnimating();
      };

      projectListContainer.addEventListener('mouseleave', relaxRail);
      projectListContainer.addEventListener('focusout', (e) => {
        if (!projectListContainer.contains(e.relatedTarget)) {
          relaxRail();
        }
      });
    }

    // Keep preview gracefully clear of sticky navigation while scrolling
    window.addEventListener('scroll', () => {
      if (window.innerWidth >= 1024) {
        targetY = computeClampedTargetY(activeIndex);
        ensureAnimating();
      }
    }, { passive: true });

    // Close accordion & re-sync rail on resize
    window.addEventListener('resize', () => {
      if (window.innerWidth >= 768) {
        projectItems.forEach(item => {
          const accordion = item.querySelector('.mobile-accordion');
          const arrow = item.querySelector('.md\\:hidden svg');
          if (accordion && accordion.classList.contains('is-expanded')) {
            accordion.style.maxHeight = '0';
            accordion.classList.remove('is-expanded');
            if (arrow) arrow.classList.remove('rotate-90');
            item.setAttribute('aria-expanded', 'false');
          }
        });
      }
      if (window.innerWidth >= 1024) {
        activateProject(activeIndex, { snap: true });
      }
    });
  }


  // =========================================
  // 3. PROJEKT-SEITEN LOGIK (Modal für Einzelbilder)
  // =========================================

  const imageModal = document.getElementById('imageModal');
  const modalImage = document.getElementById('modalImage');
  const closeModalBtn = document.getElementById('closeModal');

  if (imageModal && modalImage) {
    let focusedElementBeforeModal = null;

    const openModal = (src, alt) => {
      focusedElementBeforeModal = document.activeElement;
      modalImage.src = src;
      modalImage.alt = alt;
      imageModal.classList.remove('hidden');
      imageModal.classList.add('flex');
      document.body.style.overflow = 'hidden'; // Scroll lock
      if (closeModalBtn) {
        closeModalBtn.focus();
      }
    };

    const closeModal = () => {
      imageModal.classList.add('hidden');
      imageModal.classList.remove('flex');
      document.body.style.overflow = '';
      if (focusedElementBeforeModal) {
        focusedElementBeforeModal.focus();
      }
    };

    // Klick auf normales Bild (alle Bilder in figure Elementen)
    document.querySelectorAll('figure img').forEach(img => {
      img.style.cursor = 'pointer';
      img.addEventListener('click', () => openModal(img.src, img.alt));
    });

    if (closeModalBtn) closeModalBtn.addEventListener('click', closeModal);
    imageModal.addEventListener('click', (e) => { if (e.target === imageModal) closeModal(); });

    // Focus Trap & Keyboard Navigation for close
    imageModal.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeModal();
      }
      if (e.key === 'Tab') {
        // Tab key focus trap
        const allFocusable = Array.from(imageModal.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'))
          .filter(el => el.style.display !== 'none' && !el.disabled);

        if (allFocusable.length === 0) {
          e.preventDefault();
          return;
        }

        const firstEl = allFocusable[0];
        const lastEl = allFocusable[allFocusable.length - 1];

        if (e.shiftKey) {
          if (document.activeElement === firstEl) {
            lastEl.focus();
            e.preventDefault();
          }
        } else {
          if (document.activeElement === lastEl) {
            firstEl.focus();
            e.preventDefault();
          }
        }
      }
    });
  }

  // =========================================
  // 4. CONTACT SECTION (Copy Email)
  // =========================================
  const copyEmailBtn = document.getElementById('copy-email-btn');
  const copyEmailText = document.getElementById('copy-email-text');
  const copyEmailIcon = document.getElementById('copy-email-icon');
  const copyEmailSuccess = document.getElementById('copy-email-success');

  if (copyEmailBtn && copyEmailText && copyEmailIcon && copyEmailSuccess) {
    const originalText = copyEmailText.textContent;
    const emailToCopy = copyEmailBtn.getAttribute('data-email');

    // Set transitions
    copyEmailText.style.transition = 'opacity 0.15s ease';
    copyEmailIcon.style.transition = 'opacity 0.15s ease';
    copyEmailSuccess.style.transition = 'opacity 0.15s ease';

    copyEmailBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(emailToCopy);
        
        // Fade out
        copyEmailText.style.opacity = '0';
        copyEmailIcon.style.opacity = '0';
        copyEmailSuccess.style.opacity = '0';

        setTimeout(() => {
          // Show success state
          const isEnglish = document.documentElement.lang === 'en';
          copyEmailText.textContent = isEnglish ? 'Copied!' : 'Kopiert!';
          copyEmailIcon.classList.add('hidden');
          copyEmailSuccess.classList.remove('hidden');
          
          // Fade in
          copyEmailText.style.opacity = '1';
          copyEmailSuccess.style.opacity = '1';
        }, 150);

        // Revert after 2 seconds
        setTimeout(() => {
          // Fade out success state
          copyEmailText.style.opacity = '0';
          copyEmailSuccess.style.opacity = '0';

          setTimeout(() => {
            copyEmailText.textContent = originalText;
            copyEmailIcon.classList.remove('hidden');
            copyEmailSuccess.classList.add('hidden');
            
            // Fade in original state
            copyEmailText.style.opacity = '1';
            copyEmailIcon.style.opacity = '1';
          }, 150);
        }, 2000);
      } catch (err) {
        console.error('Failed to copy: ', err);
      }
    });
  }

  // --- Awwward-winning Button Hover Glow Spotlight (Airbnb style) ---
  document.addEventListener('mousemove', (e) => {
    const target = e.target.closest('.super-btn');
    if (target) {
      const rect = target.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      target.style.setProperty('--x', `${x}px`);
      target.style.setProperty('--y', `${y}px`);
    }
  });
});