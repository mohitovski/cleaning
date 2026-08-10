/* ---------- custom cursor ---------- */
const cursor = document.getElementById('cursor');
if (cursor && window.matchMedia('(min-width:901px)').matches) {
  window.addEventListener('mousemove', e => {
    cursor.style.left = e.clientX + 'px';
    cursor.style.top = e.clientY + 'px';
  });
  document.querySelectorAll('a,button,.opt-btn,.tab-btn,input[type=range],.ba').forEach(el => {
    el.addEventListener('mouseenter', () => cursor.classList.add('grow'));
    el.addEventListener('mouseleave', () => cursor.classList.remove('grow'));
  });
}

/* ---------- nav scroll state + active link ---------- */
const navEl = document.getElementById('siteNav');
if (navEl) {
  window.addEventListener('scroll', () => navEl.classList.toggle('scrolled', window.scrollY > 10));
}
(function markActiveNav() {
  const page = (location.pathname.split('/').pop() || 'index.html');
  document.querySelectorAll('.nav-links a, .mobile-panel a').forEach(a => {
    const href = a.getAttribute('href');
    if (href === page || (page === '' && href === 'index.html')) a.classList.add('active');
  });
})();

/* ---------- mobile menu ---------- */
const burger = document.getElementById('burger');
const mobileMenu = document.getElementById('mobileMenu');
const mobileClose = document.getElementById('mobileClose');
if (burger && mobileMenu) {
  burger.addEventListener('click', () => { mobileMenu.classList.add('open'); document.body.style.overflow = 'hidden'; });
  const close = () => { mobileMenu.classList.remove('open'); document.body.style.overflow = ''; };
  mobileClose.addEventListener('click', close);
  mobileMenu.addEventListener('click', e => { if (e.target === mobileMenu) close(); });
  mobileMenu.querySelectorAll('a').forEach(a => a.addEventListener('click', close));
}

/* ---------- reveal on scroll ---------- */
const io = new IntersectionObserver((entries) => {
  entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
}, { threshold: 0.15 });
document.querySelectorAll('.reveal').forEach(el => io.observe(el));

/* ---------- before/after sliders (works for any number on the page) ---------- */
document.querySelectorAll('.ba').forEach(ba => {
  const range = ba.querySelector('.ba-range');
  if (!range) return;
  const setPos = (pct) => ba.style.setProperty('--pos', pct + '%');
  range.addEventListener('input', () => setPos(range.value));
  setPos(range.value || 50);
});

/* ---------- order modal ---------- */
const modal = document.getElementById('orderModal');
document.querySelectorAll('.js-open-order').forEach(b => b.addEventListener('click', () => {
  if (!modal) return;
  modal.classList.add('open');
  document.body.style.overflow = 'hidden';
}));
function closeOrderModal() {
  if (!modal) return;
  modal.classList.remove('open');
  document.body.style.overflow = '';
}
const modalCloseBtn = document.getElementById('modalClose');
if (modalCloseBtn) modalCloseBtn.addEventListener('click', closeOrderModal);
if (modal) modal.addEventListener('click', e => { if (e.target === modal) closeOrderModal(); });

const toast = document.getElementById('toast');
function showToast(msg) {
  if (!toast) return;
  toast.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="m4 12 5 5L20 6"/></svg> ' + msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 4200);
}
const orderForm = document.getElementById('orderForm');
if (orderForm) {
  orderForm.addEventListener('submit', e => {
    e.preventDefault();
    closeOrderModal();
    showToast('Спасибо! Мы перезвоним в течение 15 минут');
    e.target.reset();
  });
}

/* ---------- services page: category tabs ---------- */
const tabBtns = document.querySelectorAll('.tab-btn');
if (tabBtns.length) {
  tabBtns.forEach(btn => btn.addEventListener('click', () => {
    tabBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const cat = btn.dataset.cat;
    document.querySelectorAll('.svc-card').forEach(card => {
      card.style.display = (cat === 'all' || card.dataset.cat === cat) ? '' : 'none';
    });
  }));
}

/* ---------- mini calculator (home + services) ---------- */
const objBtns = document.querySelectorAll('#objType .opt-btn');
const cleanBtns = document.querySelectorAll('#cleanType .opt-btn');
const areaRange = document.getElementById('areaRange');
const areaVal = document.getElementById('areaVal');

if (areaRange) {
  let mult = 1, rate = 70, area = parseFloat(areaRange.value);

  function fmt(n) { return Math.round(n).toLocaleString('ru-RU'); }

  function calc() {
    const cleanCost = rate * area * mult;
    const visit = 500;
    const total = cleanCost + visit;
    const priceNum = document.getElementById('priceNum');
    const pbClean = document.getElementById('pbClean');
    const pbVisit = document.getElementById('pbVisit');
    const pbTotal = document.getElementById('pbTotal');
    if (priceNum) priceNum.innerHTML = fmt(total) + ' <span>₽</span>';
    if (pbClean) pbClean.textContent = fmt(cleanCost) + ' ₽';
    if (pbVisit) pbVisit.textContent = fmt(visit) + ' ₽';
    if (pbTotal) pbTotal.textContent = fmt(total) + ' ₽';
  }

  objBtns.forEach(b => b.addEventListener('click', () => {
    objBtns.forEach(x => x.classList.remove('active')); b.classList.add('active');
    mult = parseFloat(b.dataset.mult); calc();
  }));
  cleanBtns.forEach(b => b.addEventListener('click', () => {
    cleanBtns.forEach(x => x.classList.remove('active')); b.classList.add('active');
    rate = parseFloat(b.dataset.rate); calc();
  }));
  areaRange.addEventListener('input', () => {
    area = parseFloat(areaRange.value);
    if (areaVal) areaVal.textContent = area + ' м²';
    calc();
  });
  calc();
}

/* ---------- animated stat count-up ---------- */
const countEls = document.querySelectorAll('[data-countup]');
if (countEls.length) {
  const countIo = new IntersectionObserver((entries) => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      countIo.unobserve(en.target);
      const el = en.target;
      const target = parseFloat(el.dataset.countup);
      const decimals = parseInt(el.dataset.decimals || '0', 10);
      const suffix = el.dataset.suffix || '';
      const duration = 1100;
      const start = performance.now();
      function tick(now) {
        const p = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - p, 3);
        const val = target * eased;
        el.textContent = (decimals ? val.toFixed(decimals) : Math.round(val).toLocaleString('ru-RU')) + suffix;
        if (p < 1) requestAnimationFrame(tick);
        else el.textContent = (decimals ? target.toFixed(decimals) : target.toLocaleString('ru-RU')) + suffix;
      }
      requestAnimationFrame(tick);
    });
  }, { threshold: 0.6 });
  countEls.forEach(el => countIo.observe(el));
}
