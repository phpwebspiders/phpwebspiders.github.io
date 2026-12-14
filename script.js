/* ═══════════════════════════════════════════════
   SCRIPT.JS — Interactions & Animations
   ═══════════════════════════════════════════════ */

document.addEventListener('DOMContentLoaded', () => {

  // ─── Navbar scroll effect ───
  const navbar = document.getElementById('navbar');
  const onScroll = () => {
    navbar.classList.toggle('scrolled', window.scrollY > 50);
  };
  window.addEventListener('scroll', onScroll, { passive: true });

  // ─── Background toggle ───
  const backgroundToggle = document.getElementById('backgroundToggle');
  if (backgroundToggle) {
    const root = document.documentElement;
    const updateBackgroundToggle = () => {
      const isLight = root.classList.contains('light-background');
      const label = isLight ? 'Switch to dark background' : 'Switch to light background';
      backgroundToggle.setAttribute('aria-pressed', String(isLight));
      backgroundToggle.setAttribute('aria-label', label);
      backgroundToggle.title = label;
    };

    updateBackgroundToggle();
    backgroundToggle.addEventListener('click', () => {
      const isLight = root.classList.toggle('light-background');
      updateBackgroundToggle();
      try {
        localStorage.setItem('background-theme', isLight ? 'light' : 'dark');
      } catch (error) {
        console.error('Unable to save background preference:', error);
      }
    });
  }

  // ─── Mobile menu ───
  const hamburger = document.getElementById('hamburger');
  const navLinks  = document.getElementById('navLinks');

  hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('active');
    navLinks.classList.toggle('active');
  });

  navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      hamburger.classList.remove('active');
      navLinks.classList.remove('active');
    });
  });

  // ─── Scroll-reveal with IntersectionObserver ───
  const revealElements = document.querySelectorAll('.reveal');
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry, i) => {
        if (entry.isIntersecting) {
          // stagger children slightly
          setTimeout(() => entry.target.classList.add('active'), i * 80);
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15, rootMargin: '0px 0px -40px 0px' }
  );
  revealElements.forEach(el => revealObserver.observe(el));

  // ─── Counter animation ───
  const statNums = document.querySelectorAll('.stat-num');
  const counterObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          counterObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.5 }
  );
  statNums.forEach(el => counterObserver.observe(el));

  function animateCounter(el) {
    const target = +el.dataset.target;
    const duration = 2000;
    const start = performance.now();

    function tick(now) {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      // ease-out cubic
      const ease = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.round(target * ease);
      if (progress < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  // ─── Smooth anchor links ───
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const target = document.querySelector(anchor.getAttribute('href'));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth' });
      }
    });
  });

  // ─── FAQ accordion ───
  const faqItems = document.querySelectorAll('.faq-item');
  faqItems.forEach(item => {
    const btn = item.querySelector('.faq-question');
    if (!btn) return;
    btn.addEventListener('click', () => {
      const isOpen = item.classList.contains('open');
      faqItems.forEach(other => {
        other.classList.remove('open');
        const otherBtn = other.querySelector('.faq-question');
        if (otherBtn) otherBtn.setAttribute('aria-expanded', 'false');
      });
      if (!isOpen) {
        item.classList.add('open');
        btn.setAttribute('aria-expanded', 'true');
      }
    });
  });

  // ─── Pre-fill contact form from Pricing & Solution CTAs ───
  const budgetSelect = document.getElementById('budget');
  const messageBox = document.getElementById('message');
  const requestedSolution = new URLSearchParams(window.location.search).get('solution');

  if (messageBox && requestedSolution && !messageBox.value.trim()) {
    messageBox.value = `Hi Diwakar, I'm interested in building a ${requestedSolution}. Here is what I have in mind:\n`;
  }

  document.querySelectorAll('.pricing-cta').forEach(cta => {
    cta.addEventListener('click', () => {
      const budget = cta.dataset.budget;
      const pkg = cta.dataset.package;
      if (budgetSelect && budget) {
        budgetSelect.value = budget;
      }
      if (messageBox && pkg && messageBox.value.trim() === '') {
        messageBox.value = `Hi Diwakar, I'm interested in the ${pkg} package. Here are a few details about my project:\n`;
      }
    });
  });

  document.querySelectorAll('.solution-cta').forEach(cta => {
    cta.addEventListener('click', () => {
      const solution = cta.dataset.solution;
      if (messageBox && solution) {
        messageBox.value = `Hi Diwakar, I'm interested in building a ${solution}. Here is what I have in mind:\n`;
      }
    });
  });

  // ─── Contact form (Google Forms submission) ───
  const form = document.getElementById('contactForm');
  const GOOGLE_FORM_ACTION = 'https://docs.google.com/forms/d/e/1FAIpQLSedePCBZOxSJnRIkhFCx82kqJEN0-ZYbwUsWkTtXxeCWXI3_w/formResponse';

  if (form) form.addEventListener('submit', async (e) => {
    e.preventDefault();

    // ─── Honeypot spam protection ───
    const honeypot = form.querySelector('#website_url');
    if (honeypot && honeypot.value.trim() !== '') {
      // Bot detected: fake success silently without submitting to Google Forms
      const btn = form.querySelector('button[type="submit"]');
      const original = btn.innerHTML;
      btn.innerHTML = '✓ Message Sent!';
      btn.style.background = 'linear-gradient(135deg, #22c55e, #16a34a)';
      form.reset();

      setTimeout(() => {
        btn.innerHTML = original;
        btn.style.background = '';
      }, 4000);
      return;
    }

    const btn = form.querySelector('button[type="submit"]');
    const original = btn.innerHTML;

    btn.innerHTML = 'Sending...';
    btn.disabled = true;

    try {
      const formData = new FormData(form);
      formData.delete('website_url');

      await fetch(GOOGLE_FORM_ACTION, {
        method: 'POST',
        mode: 'no-cors',
        body: formData,
      });

      btn.innerHTML = '✓ Message Sent!';
      btn.style.background = 'linear-gradient(135deg, #22c55e, #16a34a)';
      form.reset();

      setTimeout(() => {
        btn.innerHTML = original;
        btn.style.background = '';
        btn.disabled = false;
      }, 4000);
    } catch (err) {
      console.error('Submission error:', err);
      btn.innerHTML = '✕ Error! Try again';
      btn.style.background = 'linear-gradient(135deg, #ef4444, #dc2626)';

      setTimeout(() => {
        btn.innerHTML = original;
        btn.style.background = '';
        btn.disabled = false;
      }, 4000);
    }
  });

  // ─── Subtle parallax on hero glows ───
  const glows = document.querySelectorAll('.hero-glow');
  window.addEventListener('mousemove', (e) => {
    const x = (e.clientX / window.innerWidth - 0.5) * 20;
    const y = (e.clientY / window.innerHeight - 0.5) * 20;
    glows.forEach((glow, i) => {
      const factor = i === 0 ? 1 : -1;
      glow.style.transform = `translate(${x * factor}px, ${y * factor}px)`;
    });
  }, { passive: true });

});

