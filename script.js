/* ===== script.js : JavaScript ของหน้าพอร์ตโฟลิโอ ===== */
(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $  = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* 1) ส่วนต่าง ๆ ค่อย ๆ เลื่อนขึ้นมาตอนเลื่อนหน้าไปถึง (และแถบทักษะวิ่งตามตอนปรากฏ) */
  if (!reduceMotion && 'IntersectionObserver' in window) {
    const targets = $$('.section-title, .about-text, .skills, .card, .contact-left, .contact-form');
    targets.forEach((el, i) => {
      el.classList.add('reveal');
      if (el.classList.contains('card')) el.style.setProperty('--i', $$('.card').indexOf(el));
    });
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.15 });
    targets.forEach((el) => io.observe(el));
  }

  /* 2) ไฮไลต์เมนูตามส่วนที่กำลังดูอยู่ */
  const links = $$('.nav-links a');
  const ids = ['home', 'about', 'skills', 'works', 'contact'];
  const setActive = () => {
    const probe = window.innerHeight * 0.35;
    let current = 'home';
    const inBox = (el) => { const r = el.getBoundingClientRect(); return r.top <= probe && r.bottom >= probe; };
    if (window.innerHeight + window.scrollY >= document.body.scrollHeight - 4) current = 'contact';
    else if (inBox($('#skills'))) current = 'skills';
    else {
      ['home', 'about', 'works', 'contact'].forEach((id) => { const el = $('#' + id); if (el && el.getBoundingClientRect().top <= probe) current = id; });
    }
    links.forEach((a) => a.classList.toggle('active', a.getAttribute('href') === '#' + current));
  };

  /* 3) ปุ่มกลับขึ้นด้านบน */
  const toTop = $('.to-top');
  const onScroll = () => {
    setActive();
    if (toTop) toTop.classList.toggle('show', window.scrollY > 600);
  };
  let ticking = false;
  window.addEventListener('scroll', () => {
    if (!ticking) { requestAnimationFrame(() => { onScroll(); ticking = false; }); ticking = true; }
  }, { passive: true });
  onScroll();
  if (toTop) toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' }));

  /* 4) ฟอร์มติดต่อ: ตรวจข้อมูลแล้วเปิดโปรแกรมอีเมลพร้อมข้อความที่กรอก */
  const form = $('.contact-form');
  const status = $('.form-status');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = form.name.value.trim();
      const email = form.email.value.trim();
      const msg = form.message.value.trim();
      if (!name || !email || !msg) { if (status) status.textContent = 'กรุณากรอกข้อมูลให้ครบทุกช่องนะคะ'; return; }
      const subject = encodeURIComponent('ติดต่อจากเว็บพอร์ตโฟลิโอ: ' + name);
      const body = encodeURIComponent(msg + '\n\n— ' + name + ' (' + email + ')');
      if (status) status.textContent = '✦ กำลังเปิดโปรแกรมอีเมลของคุณ... ขอบคุณที่ติดต่อมานะคะ';
      window.location.href = 'mailto:sutthiporn741@gmail.com?subject=' + subject + '&body=' + body;
      form.reset();
    });
  }

  /* 5) เมาส์ลากแล้วมีดาว/หัวใจร่วงเป็นทาง (เฉพาะจอที่ใช้เมาส์) */
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (fine && !reduceMotion) {
    const shapes = ['✦', '♥', '✿', '✦'];
    let last = 0;
    window.addEventListener('mousemove', (e) => {
      const now = performance.now();
      if (now - last < 70) return;
      last = now;
      const s = document.createElement('span');
      s.className = 'trail';
      s.textContent = shapes[Math.floor(Math.random() * shapes.length)];
      s.style.left = e.clientX + 'px';
      s.style.top = e.clientY + 'px';
      s.style.setProperty('--dx', (Math.random() * 40 - 20) + 'px');
      s.style.color = Math.random() > 0.5 ? 'var(--yellow)' : 'var(--accent)';
      document.body.appendChild(s);
      setTimeout(() => s.remove(), 900);
    });
  }
})();


/* ===== ลูกเล่นชุดที่ 2 ===== */
(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s);

  /* A) พิมพ์ตำแหน่งงานวนไปเรื่อย ๆ */
  const typeEl = $('.type-text');
  if (typeEl && !reduceMotion) {
    const words = typeEl.dataset.words.split('|');
    let w = 0, i = 0, del = false;
    typeEl.textContent = '';
    const tick = () => {
      const word = words[w];
      i += del ? -1 : 1;
      typeEl.textContent = word.slice(0, i);
      let wait = del ? 45 : 90;
      if (!del && i === word.length) { del = true; wait = 1400; }
      else if (del && i === 0) { del = false; w = (w + 1) % words.length; wait = 350; }
      setTimeout(tick, wait);
    };
    tick();
  }

  /* B) นาฬิกาจริงใน terminal */
  const clock = $('.clock');
  if (clock) {
    const upd = () => { clock.textContent = new Date().toLocaleTimeString('th-TH', { hour12: false }); };
    upd(); setInterval(upd, 1000);
  }

  /* C) แถบความคืบหน้าการเลื่อนหน้า */
  const bar = $('.progress i');
  if (bar) {
    const setBar = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.width = (max > 0 ? Math.min(100, (window.scrollY / max) * 100) : 0) + '%';
    };
    window.addEventListener('scroll', setBar, { passive: true });
    window.addEventListener('resize', setBar);
    setBar();
  }

  /* D) สลับธีมสี (จำค่าที่เลือกไว้) */
  const themes = ['', 'lavender', 'mint', 'sun'];
  const root = document.documentElement;
  const btn = $('.theme-btn');
  const apply = (t) => { if (t) root.setAttribute('data-theme', t); else root.removeAttribute('data-theme'); };
  let idx = 0;
  try { idx = Math.max(0, themes.indexOf(localStorage.getItem('theme') || '')); } catch (e) {}
  apply(themes[idx]);
  if (btn) btn.addEventListener('click', () => {
    idx = (idx + 1) % themes.length;
    apply(themes[idx]);
    try { localStorage.setItem('theme', themes[idx]); } catch (e) {}
  });

  /* E) รูปโปรไฟล์เอียงตามเมาส์ */
  const hv = $('.hero-visual'), pw = $('.photo-wrap');
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (hv && pw && fine && !reduceMotion) {
    hv.addEventListener('mousemove', (e) => {
      const r = pw.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      pw.style.transform = 'perspective(900px) rotateY(' + (x * 12) + 'deg) rotateX(' + (-y * 10) + 'deg)';
    });
    hv.addEventListener('mouseleave', () => { pw.style.transform = ''; });
  }

  /* F) คลิกที่ไหนก็มีดาว/หัวใจพุ่งออกมา */
  if (!reduceMotion) {
    const shapes = ['✦', '♥', '✿', '✦', '♥'];
    document.addEventListener('click', (e) => {
      for (let k = 0; k < 8; k++) {
        const s = document.createElement('span');
        s.className = 'burst';
        s.textContent = shapes[k % shapes.length];
        const ang = (Math.PI * 2 * k) / 8 + Math.random() * 0.5;
        const dist = 40 + Math.random() * 40;
        s.style.left = e.clientX + 'px';
        s.style.top = e.clientY + 'px';
        s.style.setProperty('--bx', Math.cos(ang) * dist + 'px');
        s.style.setProperty('--by', Math.sin(ang) * dist + 'px');
        s.style.color = k % 2 ? 'var(--yellow)' : 'var(--accent)';
        document.body.appendChild(s);
        setTimeout(() => s.remove(), 850);
      }
    });
  }
})();