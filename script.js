/* ============================================
   THE MAKERS MEET — Interactive Scripts
   Cursor trails, particles, animations, forms
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {
  // ─── LOADER ───
  const loader = document.getElementById('loader');
  window.addEventListener('load', () => {
    setTimeout(() => {
      loader.classList.add('hidden');
      document.body.style.overflow = 'auto';
    }, 1500);
  });
  // Fallback in case load event already fired
  setTimeout(() => loader.classList.add('hidden'), 3000);

  // ─── NAVBAR SCROLL & SCROLL INDICATOR HIDE ───
  const navbar = document.getElementById('navbar');
  const scrollIndicator = document.querySelector('.scroll-indicator');
  let lastScroll = 0;

  window.addEventListener('scroll', () => {
    const currentScroll = window.scrollY;
    if (currentScroll > 50) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
    // Hide scroll indicator after scrolling
    if (scrollIndicator) {
      if (currentScroll > 100) {
        scrollIndicator.style.opacity = '0';
        scrollIndicator.style.pointerEvents = 'none';
        scrollIndicator.style.transform = 'translateX(-50%) translateY(20px)';
      } else {
        scrollIndicator.style.opacity = '';
        scrollIndicator.style.pointerEvents = '';
        scrollIndicator.style.transform = '';
      }
    }
    lastScroll = currentScroll;
  });

  // ─── MOBILE NAV ───
  const hamburger = document.getElementById('hamburger');
  const navLinks = document.getElementById('navLinks');
  const navOverlay = document.getElementById('navOverlay');

  function toggleNav() {
    hamburger.classList.toggle('active');
    navLinks.classList.toggle('open');
    navOverlay.classList.toggle('active');
    document.body.style.overflow = navLinks.classList.contains('open') ? 'hidden' : 'auto';
  }

  hamburger.addEventListener('click', toggleNav);
  navOverlay.addEventListener('click', toggleNav);

  // Close nav on link click
  navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      if (navLinks.classList.contains('open')) toggleNav();
    });
  });

  // ─── SMOOTH SCROLL ───
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      e.preventDefault();
      const target = document.querySelector(anchor.getAttribute('href'));
      if (target) {
        const offset = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nav-height')) || 72;
        const top = target.getBoundingClientRect().top + window.scrollY - offset;
        window.scrollTo({ top, behavior: 'smooth' });
      }
    });
  });

  // ─── CURSOR PAINT TRAILS ───
  const canvas = document.getElementById('cursorCanvas');
  if (canvas && window.innerWidth > 768) {
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    window.addEventListener('resize', () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    });

    const trails = [];
    const colors = [
      'rgba(196, 106, 58, 0.4)',
      'rgba(212, 132, 90, 0.35)',
      'rgba(232, 168, 124, 0.3)',
      'rgba(245, 240, 235, 0.2)',
      'rgba(196, 106, 58, 0.25)'
    ];

    let mouseX = 0, mouseY = 0;
    let isMoving = false;
    let moveTimeout;

    document.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      isMoving = true;

      trails.push({
        x: mouseX,
        y: mouseY,
        radius: Math.random() * 12 + 4,
        color: colors[Math.floor(Math.random() * colors.length)],
        alpha: 0.6,
        decay: 0.015 + Math.random() * 0.01,
        vx: (Math.random() - 0.5) * 2,
        vy: (Math.random() - 0.5) * 2
      });

      // Limit trail length for performance
      if (trails.length > 80) trails.shift();

      clearTimeout(moveTimeout);
      moveTimeout = setTimeout(() => { isMoving = false; }, 100);
    });

    function animateTrails() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      for (let i = trails.length - 1; i >= 0; i--) {
        const t = trails[i];
        t.alpha -= t.decay;
        t.x += t.vx;
        t.y += t.vy;
        t.radius *= 0.98;

        if (t.alpha <= 0) {
          trails.splice(i, 1);
          continue;
        }

        ctx.beginPath();
        ctx.arc(t.x, t.y, t.radius, 0, Math.PI * 2);
        ctx.fillStyle = t.color.replace(/[\d.]+\)$/, t.alpha + ')');
        ctx.fill();
      }

      requestAnimationFrame(animateTrails);
    }
    animateTrails();
  }

  // ─── FLOATING PARTICLES ───
  const particleEmojis = ['🧶', '🎨', '✂️', '🖌️', '🪡', '🧵', '🎭', '🪄', '✨', '🎪'];

  function createParticles() {
    for (let i = 0; i < 12; i++) {
      const particle = document.createElement('div');
      particle.classList.add('particle');
      particle.textContent = particleEmojis[Math.floor(Math.random() * particleEmojis.length)];
      particle.style.left = Math.random() * 100 + '%';
      particle.style.animationDuration = 15 + Math.random() * 20 + 's';
      particle.style.animationDelay = Math.random() * 15 + 's';
      particle.style.fontSize = 0.8 + Math.random() * 1.2 + 'rem';
      document.body.appendChild(particle);
    }
  }
  createParticles();

  // ─── SCROLL REVEAL ANIMATIONS ───
  const revealElements = document.querySelectorAll('.reveal, .reveal-left, .reveal-right');

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('active');
      }
    });
  }, {
    threshold: 0.15,
    rootMargin: '0px 0px -50px 0px'
  });

  revealElements.forEach(el => revealObserver.observe(el));

  // ─── COUNTER ANIMATION ───
  const counters = document.querySelectorAll('.stat-number');

  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const counter = entry.target;
        const target = parseInt(counter.getAttribute('data-count'));
        const duration = 2000;
        const startTime = performance.now();

        function updateCounter(currentTime) {
          const elapsed = currentTime - startTime;
          const progress = Math.min(elapsed / duration, 1);
          // Ease out cubic
          const eased = 1 - Math.pow(1 - progress, 3);
          counter.textContent = Math.floor(target * eased) + '+';

          if (progress < 1) {
            requestAnimationFrame(updateCounter);
          }
        }

        requestAnimationFrame(updateCounter);
        counterObserver.unobserve(counter);
      }
    });
  }, { threshold: 0.5 });

  counters.forEach(counter => counterObserver.observe(counter));

  // ─── GALLERY LIGHTBOX ───
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxClose = document.getElementById('lightboxClose');
  const galleryItems = document.querySelectorAll('.gallery-item');

  galleryItems.forEach(item => {
    item.addEventListener('click', () => {
      const img = item.querySelector('img');
      lightboxImg.src = img.src;
      lightboxImg.alt = img.alt;
      lightbox.classList.add('active');
      document.body.style.overflow = 'hidden';
    });
  });

  function closeLightbox() {
    lightbox.classList.remove('active');
    document.body.style.overflow = 'auto';
  }

  lightboxClose.addEventListener('click', closeLightbox);
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && lightbox.classList.contains('active')) {
      closeLightbox();
    }
  });

  // ─── CONTACT FORM → WHATSAPP ───
  const contactForm = document.getElementById('contactForm');

  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const name = document.getElementById('name').value.trim();
    const phone = document.getElementById('phone').value.trim();
    const email = document.getElementById('email').value.trim();
    const workshop = document.getElementById('workshop').value;
    const message = document.getElementById('message').value.trim();

    const workshopLabels = {
      tufting: '🧶 Tufting Workshop',
      paint: '🎨 Art & Paint Night',
      craft: '✂️ Craft & DIY',
      private: '🎉 Private Event',
      other: '💡 Other / Custom'
    };

    let whatsappMsg = `✨ *New Booking Inquiry — The Makers Meet* ✨\n\n`;
    whatsappMsg += `👤 *Name:* ${name}\n`;
    whatsappMsg += `📱 *Phone:* ${phone}\n`;
    if (email) whatsappMsg += `📧 *Email:* ${email}\n`;
    if (workshop) whatsappMsg += `🎨 *Workshop:* ${workshopLabels[workshop] || workshop}\n`;
    if (message) whatsappMsg += `💬 *Message:* ${message}\n`;
    whatsappMsg += `\n_Sent from The Makers Meet website_ 🌐`;

    const encoded = encodeURIComponent(whatsappMsg);
    window.open(`https://wa.me/919940382339?text=${encoded}`, '_blank');
  });

  // ─── ACTIVE NAV LINK HIGHLIGHT ───
  const sections = document.querySelectorAll('section[id]');

  function highlightNav() {
    const scrollPos = window.scrollY + 200;

    sections.forEach(section => {
      const top = section.offsetTop;
      const height = section.offsetHeight;
      const id = section.getAttribute('id');
      const link = document.querySelector(`.nav-links a[href="#${id}"]`);

      if (link) {
        if (scrollPos >= top && scrollPos < top + height) {
          link.style.color = '#C46A3A';
        } else {
          link.style.color = '';
        }
      }
    });
  }

  window.addEventListener('scroll', highlightNav);

  // ─── PARALLAX PAINT STROKES ───
  const paintStrokes = document.querySelectorAll('.paint-stroke');

  window.addEventListener('scroll', () => {
    const scrolled = window.scrollY;
    paintStrokes.forEach((stroke, i) => {
      const speed = 0.1 + (i * 0.05);
      stroke.style.transform = `translateY(${scrolled * speed}px)`;
    });
  });

  // ─── WORKSHOP CARDS: TOUCH SUPPORT FOR MOBILE ───
  if ('ontouchstart' in window || navigator.maxTouchPoints > 0) {
    document.querySelectorAll('.workshop-card').forEach(card => {
      card.addEventListener('click', (e) => {
        // Prevent flipping when clicking "Book Now" link
        if (e.target.closest('.btn')) return;
        const inner = card.querySelector('.workshop-card-inner');
        inner.classList.toggle('flipped');
      });
    });
  }

  // ─── MAGNETIC BUTTON EFFECT ───
  document.querySelectorAll('.btn-primary').forEach(btn => {
    btn.addEventListener('mousemove', (e) => {
      const rect = btn.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;
      btn.style.transform = `translate(${x * 0.15}px, ${y * 0.15}px)`;
    });

    btn.addEventListener('mouseleave', () => {
      btn.style.transform = '';
    });
  });

  // ─── TILT EFFECT ON GAME PREVIEW CARDS ───
  document.querySelectorAll('.game-preview').forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width;
      const y = (e.clientY - rect.top) / rect.height;
      const rotateX = (y - 0.5) * -10;
      const rotateY = (x - 0.5) * 10;
      card.style.transform = `perspective(600px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-8px)`;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });

  // ─── TYPING EFFECT FOR HERO LABEL ───
  const heroLabel = document.querySelector('.hero-label');
  if (heroLabel) {
    const originalText = heroLabel.textContent;
    heroLabel.textContent = '';
    heroLabel.style.opacity = '1';
    heroLabel.style.animation = 'none';

    let charIndex = 0;
    setTimeout(() => {
      function typeChar() {
        if (charIndex < originalText.length) {
          heroLabel.textContent += originalText[charIndex];
          charIndex++;
          setTimeout(typeChar, 50);
        }
      }
      typeChar();
    }, 1600); // Start after loader
  }

  // ─── EASTER EGG: KONAMI CODE ───
  const konamiCode = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
  let konamiIndex = 0;

  document.addEventListener('keydown', (e) => {
    if (e.key === konamiCode[konamiIndex]) {
      konamiIndex++;
      if (konamiIndex === konamiCode.length) {
        // Trigger confetti!
        triggerConfetti();
        konamiIndex = 0;
      }
    } else {
      konamiIndex = 0;
    }
  });

  function triggerConfetti() {
    const confettiColors = ['#C46A3A', '#D4845A', '#E8A87C', '#F5F0EB', '#FFD700', '#FF6B6B', '#4ECDC4'];
    for (let i = 0; i < 100; i++) {
      const confetti = document.createElement('div');
      confetti.style.cssText = `
        position: fixed;
        top: -10px;
        left: ${Math.random() * 100}vw;
        width: ${Math.random() * 10 + 5}px;
        height: ${Math.random() * 10 + 5}px;
        background: ${confettiColors[Math.floor(Math.random() * confettiColors.length)]};
        border-radius: ${Math.random() > 0.5 ? '50%' : '0'};
        pointer-events: none;
        z-index: 99999;
        animation: confettiFall ${2 + Math.random() * 3}s ease forwards;
        animation-delay: ${Math.random() * 0.5}s;
      `;
      document.body.appendChild(confetti);
      setTimeout(() => confetti.remove(), 5000);
    }

    // Inject keyframes if not already
    if (!document.getElementById('confettiStyle')) {
      const style = document.createElement('style');
      style.id = 'confettiStyle';
      style.textContent = `
        @keyframes confettiFall {
          0% { transform: translateY(0) rotate(0deg); opacity: 1; }
          100% { transform: translateY(100vh) rotate(${360 + Math.random() * 360}deg); opacity: 0; }
        }
      `;
      document.head.appendChild(style);
    }
  }

  console.log(
    '%c🎨 The Makers Meet',
    'font-size: 24px; font-weight: bold; color: #C46A3A; font-family: Georgia, serif;'
  );
  console.log(
    '%cBringing Makers & Dreamers Together ✨',
    'font-size: 14px; color: #D4845A; font-style: italic;'
  );
  console.log(
    '%c💡 Try the Konami Code for a surprise!',
    'font-size: 12px; color: #888;'
  );
});
