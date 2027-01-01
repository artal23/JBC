document.addEventListener('DOMContentLoaded', () => {

  // 0. Render Feather Icons
  if (window.feather) {
    feather.replace();
  }

  // 1. Navbar scroll effect
  const navbar = document.getElementById('navbar');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 40) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  });

  // 2. Mobile menu toggle
  const menuToggle = document.getElementById('menuToggle');
  const navLinks = document.getElementById('navLinks');

  menuToggle.addEventListener('click', () => {
    const isOpen = navLinks.classList.toggle('open');
    menuToggle.setAttribute('aria-expanded', isOpen);
    menuToggle.innerHTML = isOpen
      ? '<i data-feather="x"></i>'
      : '<i data-feather="menu"></i>';
    if (window.feather) feather.replace();
  });

  // Close mobile menu after tapping a link
  navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('open');
      menuToggle.setAttribute('aria-expanded', 'false');
      menuToggle.innerHTML = '<i data-feather="menu"></i>';
      if (window.feather) feather.replace();
    });
  });

  // 3. Aparición suave de bloques al entrar en pantalla
  const revealTargets = document.querySelectorAll(
    '.section-tag, .section-title, .section-versicle, .section-text, .mission-card, .feature-grid, .quote, .gallery-scroll'
  );
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });
    revealTargets.forEach(el => {
      el.classList.add('reveal');
      observer.observe(el);
    });
  }

  // 4. Gallery auto-scroll based on mouse position near edges
  const galleryScroll = document.getElementById('galleryScroll');
  if (galleryScroll) {
    const EDGE_ZONE = 0.22;   // 22% de cada borde activa el scroll
    const MAX_SPEED = 14;     // px por frame en el borde extremo
    let scrollSpeed = 0;

    galleryScroll.addEventListener('mousemove', (e) => {
      const rect = galleryScroll.getBoundingClientRect();
      const percent = (e.clientX - rect.left) / rect.width;

      if (percent < EDGE_ZONE) {
        scrollSpeed = -((EDGE_ZONE - percent) / EDGE_ZONE) * MAX_SPEED;
      } else if (percent > 1 - EDGE_ZONE) {
        scrollSpeed = ((percent - (1 - EDGE_ZONE)) / EDGE_ZONE) * MAX_SPEED;
      } else {
        scrollSpeed = 0;
      }
    });

    galleryScroll.addEventListener('mouseleave', () => {
      scrollSpeed = 0;
    });

    (function autoScroll() {
      if (scrollSpeed !== 0) {
        galleryScroll.scrollLeft += scrollSpeed;
      }
      requestAnimationFrame(autoScroll);
    })();
  }

  // 5. Lightbox: abrir foto en grande al hacer clic, con navegación izq/der
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxClose = document.getElementById('lightboxClose');
  const lightboxPrev = document.getElementById('lightboxPrev');
  const lightboxNext = document.getElementById('lightboxNext');

  const galleryPhotos = Array.from(document.querySelectorAll('.gallery-photo'));
  let currentIndex = 0;

  function showAt(index) {
    currentIndex = (index + galleryPhotos.length) % galleryPhotos.length;
    const btn = galleryPhotos[currentIndex];
    const img = btn.querySelector('img');
    lightboxImg.src = btn.dataset.full;
    lightboxImg.alt = img ? img.alt : '';
  }
  function openLightbox(index) {
    showAt(index);
    lightbox.classList.add('open');
    document.body.style.overflow = 'hidden';
  }
  function closeLightbox() {
    lightbox.classList.remove('open');
    document.body.style.overflow = '';
  }

  galleryPhotos.forEach((btn, index) => {
    btn.addEventListener('click', () => openLightbox(index));
  });

  lightboxPrev.addEventListener('click', () => showAt(currentIndex - 1));
  lightboxNext.addEventListener('click', () => showAt(currentIndex + 1));

  lightboxClose.addEventListener('click', closeLightbox);
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });
  document.addEventListener('keydown', (e) => {
    if (!lightbox.classList.contains('open')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') showAt(currentIndex - 1);
    if (e.key === 'ArrowRight') showAt(currentIndex + 1);
  });

  // 6. Popup de Año Nuevo con fuegos artificiales
  // Aparece desde las 00:00 del 1 de enero de 2027 hasta el 6 de enero (hora de Perú).
  // Si la página ya está abierta a medianoche, sale en ese momento.
  // Para verlo en cualquier otra fecha: agregar ?anionuevo a la URL.
  const newYear = document.getElementById('newYear');
  const NEW_YEAR_START = Date.parse('2027-01-01T00:00:00-05:00');
  const NEW_YEAR_END = Date.parse('2027-01-07T00:00:00-05:00');
  const isPreview = new URLSearchParams(location.search).has('anionuevo');

  if (newYear && newYear.showModal && (Date.now() < NEW_YEAR_END || isPreview)) {
    document.getElementById('newYearNumber').textContent = '2027';

    let stopFireworks = () => {};
    newYear.addEventListener('close', () => {
      stopFireworks();
      document.body.style.overflow = '';
    });
    document.getElementById('newYearClose').addEventListener('click', () => newYear.close());
    document.getElementById('newYearOk').addEventListener('click', () => newYear.close());
    newYear.addEventListener('click', (e) => {
      if (e.target === newYear) newYear.close();
    });

    const openNewYear = () => {
      newYear.showModal();
      document.body.style.overflow = 'hidden';
      if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        stopFireworks = startFireworks(document.getElementById('newYearCanvas'));
      }
    };

    if (isPreview || Date.now() >= NEW_YEAR_START) {
      openNewYear();
    } else {
      // Se revisa cada segundo para que funcione aunque el equipo se suspenda
      const timer = setInterval(() => {
        if (Date.now() < NEW_YEAR_START) return;
        clearInterval(timer);
        if (Date.now() < NEW_YEAR_END) openNewYear();
      }, 1000);
    }
  }

  // Inicia la animación y devuelve una función para detenerla
  function startFireworks(canvas) {
    const ctx = canvas.getContext('2d');
    const COLORS = ['#FFB627', '#FF5A5F', '#4285F4', '#34C77B', '#F2EFE9', '#C77DFF', '#FF8A3D'];
    const GRAVITY = 100;    // px/s², caída de las chispas
    const ROCKET_GRAVITY = 420;
    const SPARKS = 80;      // chispas por explosión
    let rockets = [];
    let sparks = [];
    let width, height, frameId;
    let nextLaunch = 0;
    let last = performance.now();

    const random = (min, max) => min + Math.random() * (max - min);

    function resize() {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      ctx.lineCap = 'round';
    }

    function launch() {
      const rise = height * random(0.55, 0.9);
      rockets.push({
        x: width * random(0.08, 0.92),
        y: height,
        vx: random(-30, 30),
        vy: -Math.sqrt(2 * ROCKET_GRAVITY * rise),   // velocidad justa para llegar a esa altura
        color: COLORS[Math.floor(Math.random() * COLORS.length)]
      });
    }

    function explode(rocket) {
      const power = random(170, 300);
      const second = COLORS[Math.floor(Math.random() * COLORS.length)];
      for (let i = 0; i < SPARKS; i++) {
        const angle = random(0, Math.PI * 2);
        const speed = power * Math.sqrt(Math.random());
        sparks.push({
          x: rocket.x,
          y: rocket.y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          age: 0,
          life: random(1.1, 2),
          color: i % 3 ? rocket.color : second
        });
      }
    }

    // Cada partícula se dibuja como una estela en sentido contrario a su velocidad
    function drawStreak(p, length, size, alpha) {
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = p.color;
      ctx.lineWidth = size;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(p.x - p.vx * length, p.y - p.vy * length);
      ctx.stroke();
    }

    function frame(now) {
      const dt = Math.min(Math.max(now - last, 0) / 1000, 0.05);
      last = now;

      nextLaunch -= dt;
      if (nextLaunch <= 0) {
        launch();
        if (Math.random() < 0.35) launch();
        nextLaunch = random(0.3, 0.8);
      }

      ctx.clearRect(0, 0, width, height);
      ctx.globalCompositeOperation = 'lighter';

      rockets = rockets.filter(r => {
        r.vy += ROCKET_GRAVITY * dt;
        r.x += r.vx * dt;
        r.y += r.vy * dt;
        if (r.vy > -40) {
          explode(r);
          return false;
        }
        drawStreak(r, 0.07, 3, 0.9);
        return true;
      });

      const drag = Math.exp(-1.6 * dt);
      sparks = sparks.filter(s => {
        s.age += dt;
        if (s.age >= s.life) return false;
        s.vx *= drag;
        s.vy = s.vy * drag + GRAVITY * dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        drawStreak(s, 0.09, 2.4, 1 - s.age / s.life);
        return true;
      });

      frameId = requestAnimationFrame(frame);
    }

    resize();
    window.addEventListener('resize', resize);
    frameId = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener('resize', resize);
    };
  }

});
