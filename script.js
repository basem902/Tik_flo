// ==========================================
// Aqar Flow - Investor Pitch Website
// Complete JavaScript
// ==========================================

document.addEventListener('DOMContentLoaded', () => {
  // Helpers
  const qs = (sel, parent) => (parent || document).querySelector(sel);
  const qsa = (sel, parent) => [...(parent || document).querySelectorAll(sel)];

  // Throttle via requestAnimationFrame
  const rafThrottle = (fn) => {
    let ticking = false;
    return (...args) => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(() => { fn(...args); ticking = false; });
      }
    };
  };

  // ==========================================
  // 1. Dark Mode Toggle
  // ==========================================
  const initTheme = () => {
    const toggle = qs('#themeToggle');
    if (!toggle) return;

    const saved = localStorage.getItem('theme');
    if (saved === 'dark') document.body.classList.add('dark');

    const updateIcon = () => {
      const icon = qs('i', toggle);
      if (!icon) return;
      const isDark = document.body.classList.contains('dark');
      icon.className = isDark ? 'fas fa-sun' : 'fas fa-moon';
    };
    updateIcon();

    toggle.addEventListener('click', () => {
      document.body.classList.toggle('dark');
      localStorage.setItem('theme', document.body.classList.contains('dark') ? 'dark' : 'light');
      updateIcon();
      toggle.style.transform = 'rotate(360deg)';
      setTimeout(() => { toggle.style.transform = ''; }, 400);
    });
  };

  // ==========================================
  // 2. Mobile Navigation
  // ==========================================
  const initMobileNav = () => {
    const hamburger = qs('#hamburger');
    const navLinks = qs('#navLinks');
    const overlay = qs('#navOverlay');
    if (!hamburger || !navLinks) return;

    const toggle = () => {
      hamburger.classList.toggle('active');
      navLinks.classList.toggle('active');
      if (overlay) overlay.classList.toggle('active');
      document.body.style.overflow = navLinks.classList.contains('active') ? 'hidden' : '';
    };

    const close = () => {
      hamburger.classList.remove('active');
      navLinks.classList.remove('active');
      if (overlay) overlay.classList.remove('active');
      document.body.style.overflow = '';
    };

    hamburger.addEventListener('click', toggle);
    if (overlay) overlay.addEventListener('click', close);
    qsa('.nav__link', navLinks).forEach(link => link.addEventListener('click', close));
  };

  // ==========================================
  // 3. Smooth Scrolling
  // ==========================================
  const initSmoothScroll = () => {
    qsa('a[href^="#"]').forEach(anchor => {
      anchor.addEventListener('click', (e) => {
        e.preventDefault();
        const id = anchor.getAttribute('href');
        if (id === '#') return;
        const target = qs(id);
        if (!target) return;
        const offset = 80;
        const top = target.getBoundingClientRect().top + window.pageYOffset - offset;
        window.scrollTo({ top, behavior: 'smooth' });
      });
    });
  };

  // ==========================================
  // 4. Navbar on Scroll
  // ==========================================
  const initNavbarScroll = () => {
    const navbar = qs('#navbar');
    if (!navbar) return;

    const update = () => {
      if (window.scrollY > 50) {
        navbar.classList.add('scrolled');
      } else {
        navbar.classList.remove('scrolled');
      }
    };

    window.addEventListener('scroll', rafThrottle(update), { passive: true });
    update();
  };

  // ==========================================
  // 5. Active Nav Link Highlighting
  // ==========================================
  const initActiveNavHighlight = () => {
    const sections = qsa('section[id]');
    const links = qsa('.nav__link');
    if (!sections.length || !links.length) return;

    const update = () => {
      const scrollPos = window.scrollY + 100;
      let currentId = '';
      sections.forEach(section => {
        if (section.offsetTop <= scrollPos) {
          currentId = section.id;
        }
      });
      links.forEach(link => {
        link.classList.toggle('active', link.getAttribute('href') === '#' + currentId);
      });
    };

    window.addEventListener('scroll', rafThrottle(update), { passive: true });
    update();
  };

  // ==========================================
  // 6. Scroll Progress Bar
  // ==========================================
  const initScrollProgress = () => {
    const bar = qs('#scrollProgress');
    if (!bar) return;

    const update = () => {
      const scrollTop = window.pageYOffset;
      const docHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
      const progress = docHeight > 0 ? scrollTop / docHeight : 0;
      bar.style.transform = 'scaleX(' + progress + ')';
    };

    window.addEventListener('scroll', rafThrottle(update), { passive: true });
    update();
  };

  // ==========================================
  // 7. Scroll Animations (Intersection Observer)
  // ==========================================
  const initScrollAnimations = () => {
    const elements = qsa('[data-animate]');
    if (!elements.length) return;

    elements.forEach(el => {
      el.style.opacity = '0';
      el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
      const type = el.getAttribute('data-animate') || 'fade-up';
      switch (type) {
        case 'fade-up': el.style.transform = 'translateY(40px)'; break;
        case 'fade-left': el.style.transform = 'translateX(-40px)'; break;
        case 'fade-right': el.style.transform = 'translateX(40px)'; break;
        case 'zoom-in': el.style.transform = 'scale(0.85)'; break;
        case 'fade-in': break;
        default: el.style.transform = 'translateY(40px)';
      }
    });

    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const el = entry.target;
          const delay = parseInt(el.getAttribute('data-delay'), 10) || 0;
          setTimeout(() => {
            el.style.opacity = '1';
            el.style.transform = 'translate(0, 0) scale(1)';
            el.classList.add('animate');
          }, delay);
          obs.unobserve(el);
        }
      });
    }, { threshold: 0.15 });

    elements.forEach(el => observer.observe(el));
  };

  // ==========================================
  // 8. Counter Animation
  // ==========================================
  const initCounters = () => {
    const counters = qsa('.counter');
    if (!counters.length) return;

    const DURATION = 2000;

    const animateCounter = (el) => {
      const target = parseFloat(el.getAttribute('data-target'));
      if (isNaN(target)) return;
      const suffix = el.getAttribute('data-suffix') || '';
      const isDecimal = el.getAttribute('data-decimal') === 'true' || String(target).includes('.');
      const decimalPlaces = isDecimal ? (String(target).split('.')[1] || '').length || 1 : 0;
      const startTime = performance.now();

      const step = (now) => {
        const elapsed = now - startTime;
        const progress = Math.min(elapsed / DURATION, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = eased * target;

        if (isDecimal) {
          el.textContent = current.toFixed(decimalPlaces) + suffix;
        } else {
          el.textContent = Math.floor(current).toLocaleString('ar-SA') + suffix;
        }

        if (progress < 1) {
          requestAnimationFrame(step);
        } else {
          el.textContent = (isDecimal ? target.toFixed(decimalPlaces) : target.toLocaleString('ar-SA')) + suffix;
        }
      };

      requestAnimationFrame(step);
    };

    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const delay = parseInt(entry.target.getAttribute('data-delay'), 10) || 0;
          setTimeout(() => animateCounter(entry.target), delay);
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.3 });

    counters.forEach(c => observer.observe(c));
  };

  // ==========================================
  // 9. Typing Animation for AI Section
  // ==========================================
  const initTypingAnimation = () => {
    const typingEl = qs('.typing-text');
    if (!typingEl) return;

    const texts = [
      '\u0623\u062f\u0627\u0624\u0643 \u0647\u0630\u0627 \u0627\u0644\u0634\u0647\u0631 \u062a\u062d\u0633\u0646 \u0628\u0640 15% \u0641\u064a \u0627\u0644\u0645\u0634\u0627\u0647\u062f\u0627\u062a...',
      '\u0623\u0641\u0636\u0644 \u0648\u0642\u062a \u0646\u0634\u0631 \u0639\u0646\u062f\u0643: \u0627\u0644\u0623\u062d\u062f 9 \u0645\u0633\u0627\u0621\u064b',
      '\u0646\u0646\u0635\u062d \u0628\u0627\u0644\u062a\u0631\u0643\u064a\u0632 \u0639\u0644\u0649 \u062d\u064a \u0627\u0644\u064a\u0627\u0633\u0645\u064a\u0646 \u2014 \u0627\u0644\u0637\u0644\u0628 \u0627\u0631\u062a\u0641\u0639 25%',
    ];

    let textIndex = 0;
    let charIndex = 0;
    let isDeleting = false;

    const TYPING_SPEED = 50;
    const PAUSE_AFTER = 2000;
    const DELETE_SPEED = 25;

    const type = () => {
      const current = texts[textIndex];

      if (!isDeleting) {
        typingEl.textContent = current.substring(0, charIndex + 1);
        charIndex++;
        if (charIndex >= current.length) {
          setTimeout(() => { isDeleting = true; type(); }, PAUSE_AFTER);
          return;
        }
        setTimeout(type, TYPING_SPEED);
      } else {
        typingEl.textContent = current.substring(0, charIndex - 1);
        charIndex--;
        if (charIndex <= 0) {
          isDeleting = false;
          textIndex = (textIndex + 1) % texts.length;
          setTimeout(type, TYPING_SPEED * 4);
          return;
        }
        setTimeout(type, DELETE_SPEED);
      }
    };

    const observer = new IntersectionObserver((entries, obs) => {
      if (entries[0].isIntersecting) {
        type();
        obs.unobserve(typingEl);
      }
    }, { threshold: 0.3 });

    observer.observe(typingEl);
  };

  // ==========================================
  // 10. Parallax on Hero
  // ==========================================
  const initParallax = () => {
    const hero = qs('.hero');
    if (!hero) return;

    const update = () => {
      if (window.innerWidth <= 768) return;
      const scrolled = window.pageYOffset;
      hero.style.backgroundPositionY = (scrolled * 0.4) + 'px';
    };

    window.addEventListener('scroll', rafThrottle(update), { passive: true });
  };

  // ==========================================
  // 11. Back to Top Button
  // ==========================================
  const initBackToTop = () => {
    const btn = qs('#backToTop');
    if (!btn) return;

    const toggle = () => {
      btn.classList.toggle('visible', window.scrollY > 500);
    };

    window.addEventListener('scroll', rafThrottle(toggle), { passive: true });
    toggle();

    btn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  };

  // ==========================================
  // 12. Toast Notification System
  // ==========================================
  const showToast = (message, type = 'info') => {
    let container = qs('#toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toast-container';
      document.body.appendChild(container);
    }

    const colors = {
      success: { bg: '#10b981', icon: 'fa-check-circle' },
      error: { bg: '#ef4444', icon: 'fa-exclamation-circle' },
      info: { bg: '#3b82f6', icon: 'fa-info-circle' },
    };
    const config = colors[type] || colors.info;

    const toast = document.createElement('div');
    toast.style.cssText = 'background:' + config.bg + ';color:#fff;padding:14px 24px;border-radius:12px;display:flex;align-items:center;gap:12px;font-size:14px;font-family:inherit;box-shadow:0 8px 30px rgba(0,0,0,0.2);transform:translateY(-20px);opacity:0;transition:transform 0.4s ease,opacity 0.4s ease;pointer-events:auto;direction:rtl;max-width:90vw;';

    toast.innerHTML = '<i class="fas ' + config.icon + '"></i><span>' + message + '</span>';
    container.appendChild(toast);

    requestAnimationFrame(() => {
      toast.style.transform = 'translateY(0)';
      toast.style.opacity = '1';
    });

    const dismiss = () => {
      toast.style.transform = 'translateY(-20px)';
      toast.style.opacity = '0';
      setTimeout(() => toast.remove(), 400);
    };

    setTimeout(dismiss, 3000);
  };

  window.showToast = showToast;

  // ==========================================
  // 13. Contact Form Handling
  // ==========================================
  const initContactForm = () => {
    const form = qs('#contactForm');
    if (!form) return;

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    form.addEventListener('submit', (e) => {
      e.preventDefault();

      const nameInput = qs('input[name="name"]', form);
      const emailInput = qs('input[name="email"]', form);

      const name = nameInput ? nameInput.value.trim() : '';
      if (!name) {
        showToast('\u064a\u0631\u062c\u0649 \u0625\u062f\u062e\u0627\u0644 \u0627\u0644\u0627\u0633\u0645', 'error');
        if (nameInput) nameInput.focus();
        return;
      }

      const email = emailInput ? emailInput.value.trim() : '';
      if (!email || !emailRegex.test(email)) {
        showToast('\u064a\u0631\u062c\u0649 \u0625\u062f\u062e\u0627\u0644 \u0628\u0631\u064a\u062f \u0625\u0644\u0643\u062a\u0631\u0648\u0646\u064a \u0635\u062d\u064a\u062d', 'error');
        if (emailInput) emailInput.focus();
        return;
      }

      showToast('\u062a\u0645 \u0625\u0631\u0633\u0627\u0644 \u0631\u0633\u0627\u0644\u062a\u0643 \u0628\u0646\u062c\u0627\u062d! \u0633\u0646\u062a\u0648\u0627\u0635\u0644 \u0645\u0639\u0643 \u0642\u0631\u064a\u0628\u0627\u064b.', 'success');
      form.reset();
    });
  };

  // ==========================================
  // 14. Hero Floating Particles
  // ==========================================
  const initHeroParticles = () => {
    const container = qs('#heroParticles');
    if (!container) return;

    const count = 18;
    const fragment = document.createDocumentFragment();

    if (!qs('#particle-style')) {
      const style = document.createElement('style');
      style.id = 'particle-style';
      style.textContent = '@keyframes float-particle{0%,100%{transform:translate(0,0)}25%{transform:translate(10px,-20px)}50%{transform:translate(-5px,-35px)}75%{transform:translate(15px,-15px)}}';
      document.head.appendChild(style);
    }

    for (let i = 0; i < count; i++) {
      const dot = document.createElement('span');
      const size = Math.random() * 5 + 3;
      const opacity = Math.random() * 0.3 + 0.1;
      const duration = Math.random() * 5 + 3;
      const left = Math.random() * 100;
      const top = Math.random() * 100;
      const delay = Math.random() * 5;
      const color = Math.random() > 0.5
        ? 'rgba(108,92,231,' + opacity + ')'
        : 'rgba(0,206,206,' + opacity + ')';

      dot.style.cssText = 'position:absolute;width:' + size + 'px;height:' + size + 'px;border-radius:50%;background:' + color + ';left:' + left + '%;top:' + top + '%;animation:float-particle ' + duration + 's ease-in-out ' + delay + 's infinite;pointer-events:none;';
      fragment.appendChild(dot);
    }

    container.appendChild(fragment);
  };

  // ==========================================
  // 15. 3D Tilt Effect on Cards
  // ==========================================
  const initCardTilt = () => {
    const cards = qsa('.tilt-card');
    if (!cards.length) return;

    const MAX_ROT = 5;

    cards.forEach(card => {
      card.style.transition = 'transform 0.15s ease';

      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const cx = rect.width / 2;
        const cy = rect.height / 2;
        const rotY = ((x - cx) / cx) * MAX_ROT;
        const rotX = ((cy - y) / cy) * MAX_ROT;
        card.style.transform = 'perspective(800px) rotateX(' + rotX + 'deg) rotateY(' + rotY + 'deg) translateY(-4px)';
      });

      card.addEventListener('mouseleave', () => {
        card.style.transform = 'perspective(800px) rotateX(0) rotateY(0) translateY(0)';
      });
    });
  };

  // ==========================================
  // 16. Lazy Image Enhancement
  // ==========================================
  const initLazyImages = () => {
    qsa('img:not([loading])').forEach(img => img.setAttribute('loading', 'lazy'));

    qsa('img').forEach(img => {
      if (img.complete && img.naturalWidth > 0) return;
      img.style.opacity = '0';
      img.style.transition = 'opacity 0.5s ease';
      img.addEventListener('load', () => { img.style.opacity = '1'; }, { once: true });
    });
  };

  // ==========================================
  // Initialize Everything
  // ==========================================
  initTheme();
  initMobileNav();
  initSmoothScroll();
  initNavbarScroll();
  initActiveNavHighlight();
  initScrollProgress();
  initScrollAnimations();
  initCounters();
  initTypingAnimation();
  initParallax();
  initBackToTop();
  initHeroParticles();
  initCardTilt();
  initLazyImages();
  initContactForm();

  console.log(
    '%c Aqar Flow %c Investor Pitch Loaded ',
    'background: #6C5CE7; color: #fff; padding: 4px 8px; border-radius: 4px 0 0 4px; font-weight: bold;',
    'background: #00CECE; color: #fff; padding: 4px 8px; border-radius: 0 4px 4px 0;'
  );
});
