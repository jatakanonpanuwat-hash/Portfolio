/* ============================================================
  KIMURA. — script.js
  ============================================================
  วิธีแก้เร็ว:
    - เปลี่ยนความเร็วแอนิเมชัน → แก้ตรง CONFIG ข้างล่าง
    - หาฟังก์ชันที่ต้องการ → Ctrl+F ชื่อหัวข้อ เช่น "FEATURED"

  สารบัญ:
    0. CONFIG — ค่าที่แก้บ่อย (แก้ตรงนี้ที่เดียว)
    1. Helpers
    2. Navbar + สลับหน้า
    3. Works — ฟิลเตอร์
    4. Lightbox
    5. Commission — เลือกแพ็ก + สรุป + ออปชันเสริม
    6. Featured — แอนิเมชันผลงานเด่น
    7. Form — ฟอร์มบรีฟ
    8. Init
============================================================ */

// ---------- 0. CONFIG — แก้ตรงนี้ที่เดียว ----------
const CONFIG = {
  featuredInterval: 2800,   // ไฟ Spotlight วิ่งทุกกี่ ms (2.8 วิ)
  featuredTilt: 6,          // เอียงการ์ดตามเมาส์กี่องศา
  scrollTopOffset: 0,       // เลื่อนขึ้นบนสุดตอนสลับหน้า
};

// ---------- 1. Helpers ----------
const $  = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const fmtPrice = (n) => n.toLocaleString('th-TH') + '.-';

// ---------- 2. Navbar + สลับหน้า ----------
const navBtns  = $$('[data-page]');
const pages    = $$('.page');
const indicator = $('#navIndicator');
const header   = $('header');
const hamburger = $('#hamburger');

function moveIndicator(btn) {
  if (!btn || !indicator) return;
  if (getComputedStyle(btn).display === 'none') return; // โหมดมือถือไม่ต้องขยับ pill
  if (btn.classList.contains('mobile-nav-btn')) return;
  indicator.style.left  = btn.offsetLeft + 'px';
  indicator.style.width = btn.offsetWidth + 'px';
}

function closeMobileMenu() {
  if (!header) return;
  header.classList.remove('open');
  hamburger?.setAttribute('aria-expanded', 'false');
}

function toggleMobileMenu() {
  if (!header) return;
  const isOpen = header.classList.toggle('open');
  hamburger?.setAttribute('aria-expanded', String(isOpen));
  hamburger?.setAttribute('aria-label', isOpen ? 'ปิดเมนู' : 'เปิดเมนู');
}

function showPage(id) {
  pages.forEach(p => p.classList.remove('active'));
  $$('.nav-btn').forEach(b => b.classList.remove('active'));

  $('#page-' + id)?.classList.add('active');
  $$('.nav-btn[data-page="' + id + '"]').forEach(b => b.classList.add('active'));

  moveIndicator($('#mainNav .nav-btn[data-page="' + id + '"]'));
  closeMobileMenu();
  window.scrollTo({ top: CONFIG.scrollTopOffset, behavior: 'smooth' });
}

navBtns.forEach(btn => btn.addEventListener('click', () => showPage(btn.dataset.page)));
hamburger?.addEventListener('click', (e) => { e.stopPropagation(); toggleMobileMenu(); });
document.addEventListener('click', (e) => {
  if (header?.classList.contains('open') && !header.contains(e.target)) closeMobileMenu();
});
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeMobileMenu(); });

function initIndicator() {
  const active = $('#mainNav .nav-btn.active') || $('.nav-btn.active');
  requestAnimationFrame(() => moveIndicator(active)); // รอ layout นิ่งก่อนวัด pill
}
window.addEventListener('load', initIndicator);
window.addEventListener('resize', () => { initIndicator(); if (window.innerWidth > 900) closeMobileMenu(); });
setTimeout(initIndicator, 300);
window.addEventListener('scroll', () => {
  header?.classList.toggle('scrolled', window.scrollY > 10);
}, { passive: true });

// ---------- 3. Works — ฟิลเตอร์ + แอนิเมชันแบบนุ่มๆ ----------
const filterBtns = $$('.filter-btn');
const works = $$('.work');
let worksFilterTimer = null;

filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    // ถ้ากดปุ่มเดิมซ้ำ ไม่ต้องเล่นแอนิเมชันใหม่
    if (btn.classList.contains('active')) return;
    filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const f = btn.dataset.filter;

    // กันกดรัวๆ แล้ว timer ชนกัน
    if (worksFilterTimer) clearTimeout(worksFilterTimer);

    // 1. เฟดการ์ดที่กำลังโชว์อยู่ออกก่อน (การ์ดที่ซ่อนอยู่แล้วไม่ต้องเฟด)
    works.forEach(w => {
      w.classList.remove('is-showing');
      if (w.style.display !== 'none') w.classList.add('is-hiding');
    });

    // 2. รอเฟดออกจบ (180ms) ค่อยสลับการ์ด แล้วเฟดเข้า
    worksFilterTimer = setTimeout(() => {
      works.forEach(w => {
        const show = (f === 'all' || w.dataset.cat === f);
        w.classList.remove('is-hiding');
        w.style.display = show ? 'block' : 'none';
        if (show) {
          w.classList.remove('is-showing');
          void w.offsetWidth; // บังคับให้ animation เล่นใหม่ทุกครั้ง
          w.classList.add('is-showing');
        }
      });
      // ล้างคลาสหลังจบแอนิเมชัน เพื่อไม่ให้ไปทับ hover
      setTimeout(() => {
        works.forEach(w => w.classList.remove('is-showing'));
      }, 500);
    }, 180);
  });
});

// ---------- 4. Lightbox ----------
const lightbox = $('#lightbox');
const lightboxImg = $('#lightboxImg');
const lightboxCaption = $('#lightboxCaption');
let currentIndex = 0;
let visibleWorks = [...works];

const getVisibleWorks = () => works.filter(w => w.style.display !== 'none');

function showLightboxImage(index) {
  if (!visibleWorks.length) return;
  currentIndex = (index + visibleWorks.length) % visibleWorks.length;
  const img = visibleWorks[currentIndex].querySelector('img');
  if (!img) return;
  lightboxImg.src = img.src;
  lightboxCaption.textContent = img.alt;
}

function openLightbox(workEl) {
  visibleWorks = getVisibleWorks();
  const index = visibleWorks.indexOf(workEl);
  if (index === -1) return;
  showLightboxImage(index);
  lightbox.classList.remove('hidden');
  document.body.style.overflow = 'hidden';
}

function closeLightbox() {
  lightbox.classList.add('hidden');
  document.body.style.overflow = '';
}

if (lightbox) {
  works.forEach(w => {
    w.querySelector('img')?.addEventListener('click', () => openLightbox(w));
  });
  $('#closeLightbox')?.addEventListener('click', closeLightbox);
  lightbox.addEventListener('click', (e) => { if (e.target === lightbox) closeLightbox(); });
  $('#prevImg')?.addEventListener('click', (e) => { e.stopPropagation(); showLightboxImage(currentIndex - 1); });
  $('#nextImg')?.addEventListener('click', (e) => { e.stopPropagation(); showLightboxImage(currentIndex + 1); });
  document.addEventListener('keydown', (e) => {
    if (lightbox.classList.contains('hidden')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') showLightboxImage(currentIndex - 1);
    if (e.key === 'ArrowRight') showLightboxImage(currentIndex + 1);
  });
}

// ---------- 5. Commission — เลือกแพ็ก + สรุป + ออปชันเสริม ----------
const priceCards = $$('.price-grid-new .price');
const fType = $('#fType');

// DOM ของการ์ดสรุป (ถ้าไม่มี ไม่ต้องทำอะไร)
const summaryEls = {
  name:   $('#summaryName'),
  days:   $('#summaryDays'),
  price:  $('#summaryPrice'),
  icon:   $('#summaryIcon'),
  total:  $('#summaryTotal'),
  deposit: $('#summaryDeposit'),
  addons: $('#summaryAddons'),
  chip:   $('#selectedChip'),
};

let currentPackage = { name: 'Full Body', price: 1890, days: '7-10 วัน', icon: '🦸' };

function updateSummary() {
  if (!summaryEls.name) return;
  summaryEls.name.textContent = currentPackage.name;
  summaryEls.days.textContent = 'ส่ง ' + currentPackage.days + ' • แก้ได้ 2 ครั้ง';
  summaryEls.price.textContent = fmtPrice(currentPackage.price);
  if (summaryEls.icon) summaryEls.icon.textContent = currentPackage.icon;
  if (summaryEls.chip) summaryEls.chip.textContent = currentPackage.icon + ' ' + currentPackage.name + ' • ' + fmtPrice(currentPackage.price);

  const checked = $$('.addon-check:checked');
  let addonsTotal = 0;
  if (summaryEls.addons) {
    summaryEls.addons.innerHTML = checked.length === 0
      ? '<span class="summary-empty">ยังไม่มีออปชันเสริม</span>'
      : checked.map(c => '<div><span>+ ' + c.dataset.name + '</span><b>' + fmtPrice(Number(c.dataset.price)) + '</b></div>').join('');
  }
  checked.forEach(c => addonsTotal += Number(c.dataset.price) || 0);

  const total = currentPackage.price + addonsTotal;
  if (summaryEls.total) summaryEls.total.textContent = fmtPrice(total);
  if (summaryEls.deposit) summaryEls.deposit.textContent = fmtPrice(Math.round(total / 2));
}

function highlightForm() {
  const form = $('#briefForm');
  form?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  $('#fName')?.focus({ preventScroll: true });
  form?.animate([
    { boxShadow: '0 0 0 0 rgba(230,0,35,0)' },
    { boxShadow: '0 0 0 4px rgba(230,0,35,.25)' },
    { boxShadow: '0 0 0 0 rgba(230,0,35,0)' },
  ], { duration: 900 });
}

function selectPackage(card, scroll = true) {
  if (!card) return;
  priceCards.forEach(c => c.classList.remove('selected'));
  card.classList.add('selected');

  currentPackage = {
    name:  card.dataset.name  || 'Full Body',
    price: Number(card.dataset.price) || 1890,
    days:  card.dataset.days  || '7-10 วัน',
    icon:  card.querySelector('.price-icon')?.textContent?.trim() || '🦸',
  };

  // sync dropdown ในฟอร์ม
  if (fType) {
    const opt = [...fType.options].find(o => o.text.startsWith(currentPackage.name));
    if (opt) fType.value = opt.value;
  }
  updateSummary();
  if (scroll) highlightForm();
}

$$('.select-price').forEach(btn => {
  btn.addEventListener('click', () => selectPackage(btn.closest('.price'), true));
});
fType?.addEventListener('change', () => {
  const card = priceCards.find(c => fType.value.startsWith(c.dataset.name));
  if (card) selectPackage(card, false);
});
$$('.addon-check').forEach(cb => cb.addEventListener('change', updateSummary));
$('#goToPrice')?.addEventListener('click', () => $('#priceSection')?.scrollIntoView({ behavior: 'smooth' }));
$('#goToForm')?.addEventListener('click', () => $('#briefForm')?.scrollIntoView({ behavior: 'smooth', block: 'center' }));

// ตั้งค่าเริ่มต้น: Full Body ถูกเลือกไว้แล้ว
const defaultCard = $('.price-grid-new .price.hot');
if (defaultCard) { defaultCard.classList.add('selected'); updateSummary(); }

// ---------- 6. Featured — แอนิเมชันผลงานเด่น ----------
const featuredCards = $$('.featured-card');
const featuredDots  = $$('.f-dot');
let featuredIndex = 0;
let featuredTimer = null;

function setSpotlight(i) {
  featuredIndex = i;
  featuredCards.forEach((c, idx) => c.classList.toggle('spotlight', idx === i));
  featuredDots.forEach((d, idx) => d.classList.toggle('active', idx === i));
}
function startSpotlight() {
  stopSpotlight();
  featuredTimer = setInterval(() => setSpotlight((featuredIndex + 1) % featuredCards.length), CONFIG.featuredInterval);
}
function stopSpotlight() { if (featuredTimer) clearInterval(featuredTimer); }

if (featuredCards.length) {
  // 6.1 เลื่อนมาถึง → ค่อยๆ ลอยขึ้นทีละใบ
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visible'); io.unobserve(e.target); } });
    }, { threshold: 0.2 });
    featuredCards.forEach(c => io.observe(c));
  } else {
    featuredCards.forEach(c => c.classList.add('visible'));
  }

  // 6.2 ไฟ Spotlight วิ่งอัตโนมัติ — หยุดตอนเอาเมาส์ไปวาง
  setSpotlight(0);
  startSpotlight();
  $('#featuredGrid')?.addEventListener('mouseenter', stopSpotlight);
  $('#featuredGrid')?.addEventListener('mouseleave', startSpotlight);
  featuredDots.forEach(d => d.addEventListener('click', () => { setSpotlight(Number(d.dataset.dot)); startSpotlight(); }));

  // 6.3 เอียงตามเมาส์ + กดไปหน้าผลงาน
  featuredCards.forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      card.style.transform = 'perspective(900px) rotateY(' + (x * CONFIG.featuredTilt) + 'deg) rotateX(' + (-y * CONFIG.featuredTilt) + 'deg) translateY(-6px)';
    });
    card.addEventListener('mouseleave', () => { card.style.transform = ''; });
    const goWorks = () => showPage('works');
    card.addEventListener('click', goWorks);
    card.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); goWorks(); } });
  });
}

// ---------- 7. Form — ฟอร์มบรีฟ ----------
const form = $('#briefForm');
const successBox = $('#formSuccess');

if (form && successBox) {
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = $('#fName')?.value || '';
    const type = $('#fType')?.value || '';
    const successText = $('#successText');
    if (successText) successText.textContent = 'คุณ ' + name + ' • ประเภทงาน: ' + type;
    form.classList.add('hidden');
    successBox.classList.remove('hidden');
    successBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });
  $('#resetFormBtn')?.addEventListener('click', () => {
    form.reset();
    form.classList.remove('hidden');
    successBox.classList.add('hidden');
  });
}

// ---------- 8. Init ----------
updateSummary();

// ---------- 9. Hero Slideshow — เฟดสลับรูปอัตโนมัติ ----------
const heroSlides = $$('.hero-slides .hero-slide');
const heroFlip   = $('#heroFlip');
const HERO_INTERVAL = 3000; // เปลี่ยนรูปทุกกี่ ms (แก้ตรงนี้)

let heroSlideIndex = 0;
let heroTimer = null;
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function showHeroSlide(i) {
  heroSlideIndex = (i + heroSlides.length) % heroSlides.length;
  heroSlides.forEach((img, idx) => img.classList.toggle('active', idx === heroSlideIndex));
}

function startHeroSlideshow() {
  if (reduceMotion || heroSlides.length < 2) return;
  stopHeroSlideshow();
  heroTimer = setInterval(() => showHeroSlide(heroSlideIndex + 1), HERO_INTERVAL);
}

function stopHeroSlideshow() {
  if (heroTimer) clearInterval(heroTimer);
  heroTimer = null;
}

if (heroSlides.length > 1) {
  showHeroSlide(0);
  startHeroSlideshow();

  // หยุดตอนเอาเมาส์วาง (เดสก์ท็อป)
  heroFlip?.addEventListener('mouseenter', stopHeroSlideshow);
  heroFlip?.addEventListener('mouseleave', () => {
    if (!heroFlip.classList.contains('is-flipped')) startHeroSlideshow();
  });

  // หยุดตอนพลิกการ์ด (มือถือ)
  heroFlip?.addEventListener('click', () => {
    if (heroFlip.classList.contains('is-flipped')) stopHeroSlideshow();
    else startHeroSlideshow();
  });

  // หยุดเมื่อแท็บถูกซ่อน (ประหยัดทรัพยากร)
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopHeroSlideshow();
    else startHeroSlideshow();
  });
}