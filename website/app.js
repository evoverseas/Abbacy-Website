/* ============================================================
   ABBACY GLOBAL GROUP — app.js
   Next-Level · Interactive · Performant
   ============================================================ */

'use strict';

/* ── Animated Counters ─────────────────────────────────── */
function animateCounters() {
  document.querySelectorAll('.counter').forEach(el => {
    if (el.dataset.animated) return;
    el.dataset.animated = '1';
    const target = parseFloat(el.dataset.target);
    const isDecimal = el.hasAttribute('data-decimal');
    const dur = 2200;
    const start = performance.now();

    function tick(now) {
      const p = Math.min((now - start) / dur, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      const val = eased * target;
      el.textContent = isDecimal ? val.toFixed(1) : Math.floor(val).toLocaleString('en-IN');
      if (p < 1) requestAnimationFrame(tick);
      else el.textContent = isDecimal ? target.toFixed(1) : target.toLocaleString('en-IN');
    }
    requestAnimationFrame(tick);
  });
}

const statsBlock = document.querySelector('.hero-stats');
if (statsBlock) {
  const io = new IntersectionObserver(entries => {
    if (entries[0].isIntersecting) { animateCounters(); io.disconnect(); }
  }, { threshold: 0.3 });
  io.observe(statsBlock);
}

/* ── Centralized rAF Scroll Dispatcher (CWV & INP Optimization) ── */
const scrollCallbacks = [];
let scrollTicking = false;

function onWindowScroll(cb) {
  scrollCallbacks.push(cb);
}

window.addEventListener('scroll', () => {
  if (!scrollTicking) {
    window.requestAnimationFrame(() => {
      const scrollY = window.scrollY || window.pageYOffset || 0;
      for (let i = 0; i < scrollCallbacks.length; i++) {
        scrollCallbacks[i](scrollY);
      }
      scrollTicking = false;
    });
    scrollTicking = true;
  }
}, { passive: true });

/* ── Navbar scroll effect ──────────────────────────────── */
const navbar = document.getElementById('navbar');
if (navbar) {
  onWindowScroll((scrollY) => {
    navbar.classList.toggle('scrolled', scrollY > 40);
  });
}

/* ── Active nav link on scroll ─────────────────────────── */
const sections = document.querySelectorAll('section[id], .hero[id]');
const navLinks = document.querySelectorAll('.nav-links a[href^="#"]');
if (navLinks.length) {
  onWindowScroll((scrollY) => {
    const offset = scrollY + 100;
    sections.forEach(sec => {
      if (offset >= sec.offsetTop && offset < sec.offsetTop + sec.offsetHeight) {
        navLinks.forEach(a => {
          a.classList.toggle('active', a.getAttribute('href') === '#' + sec.id);
        });
      }
    });
  });
}

/* ── Hamburger / Mobile Menu ───────────────────────────── */
const hamburger = document.getElementById('hamburger');
const mobileMenu = document.getElementById('mobile-menu') || document.getElementById('mobileMenu');
if (hamburger && mobileMenu) {
  hamburger.addEventListener('click', () => {
    const open = mobileMenu.classList.toggle('open');
    hamburger.classList.toggle('open', open);
    hamburger.setAttribute('aria-expanded', open);
    document.body.style.overflow = open ? 'hidden' : '';
  });

  mobileMenu.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
      mobileMenu.classList.remove('open');
      hamburger.classList.remove('open');
      hamburger.setAttribute('aria-expanded', false);
      document.body.style.overflow = '';
    });
  });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && mobileMenu.classList.contains('open')) {
      mobileMenu.classList.remove('open');
      hamburger.classList.remove('open');
      hamburger.setAttribute('aria-expanded', false);
      document.body.style.overflow = '';
    }
  });
}

/* ── Smooth Scroll ─────────────────────────────────────── */
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const id = a.getAttribute('href').slice(1);
    if (!id) return;
    const target = document.getElementById(id);
    if (target) {
      e.preventDefault();
      const top = target.getBoundingClientRect().top + window.scrollY - 76;
      // Long jumps (e.g. bottom CTA back to the hero form) go instantly; short ones glide
      window.scrollTo({ top, behavior: Math.abs(top - window.scrollY) > 2500 ? 'instant' : 'smooth' });
    }
  });
});

/* Scroll-reveal removed (Oct 2026): it hid FAQ items and contact cards at opacity 0 until
   scrolled into view, so content skipped by anchors, print or capture stayed invisible. */

/* ── FAQ Accordion ─────────────────────────────────────── */
const faqContainers = document.querySelectorAll('.faq-list, .faq-accordion');
faqContainers.forEach(container => {
  container.addEventListener('click', e => {
    const btn = e.target.closest('.faq-q');
    if (!btn) return;
    const item = btn.closest('.faq-item') || btn.parentElement;
    if (!item) return;
    const isOpen = item.classList.contains('open');

    container.querySelectorAll('.faq-item.open').forEach(i => {
      i.classList.remove('open');
      const q = i.querySelector('.faq-q');
      if (q) q.setAttribute('aria-expanded', 'false');
    });

    if (!isOpen) {
      item.classList.add('open');
      btn.setAttribute('aria-expanded', 'true');
    }
  });
});

/* ── Static Crawlable Hero Subtitle (Zero H1 Mutation) ── */
// Hero H1 is strictly static to ensure Googlebot indexes full text without character truncation.

/* ── Testimonials Carousel ─────────────────────────────── */
const carouselTrack = document.getElementById('testimonialsTrack');
const carouselDots = document.getElementById('carouselDots');
const carouselPrev = document.getElementById('carouselPrev');
const carouselNext = document.getElementById('carouselNext');

if (carouselTrack && carouselDots) {
  const cards = carouselTrack.querySelectorAll('.tcard');
  let currentSlide = 0;
  let slidesPerView = 3;
  let totalSlides = 0;
  let autoplayInterval;

  function getSlideConfig() {
    const w = window.innerWidth;
    if (w <= 768) return 1;
    if (w <= 1024) return 2;
    return 3;
  }

  function updateCarousel() {
    slidesPerView = getSlideConfig();
    totalSlides = Math.ceil(cards.length / slidesPerView);
    if (currentSlide >= totalSlides) currentSlide = totalSlides - 1;

    // Update track position
    const cardWidth = cards[0].offsetWidth + 22; // card width + gap
    const offset = currentSlide * slidesPerView * cardWidth;
    carouselTrack.style.transform = `translateX(-${offset}px)`;

    // Update dots
    carouselDots.innerHTML = '';
    for (let i = 0; i < totalSlides; i++) {
      const dot = document.createElement('button');
      dot.className = 'carousel-dot' + (i === currentSlide ? ' active' : '');
      dot.setAttribute('aria-label', `Go to slide ${i + 1}`);
      dot.addEventListener('click', () => { currentSlide = i; updateCarousel(); resetAutoplay(); });
      carouselDots.appendChild(dot);
    }
  }

  function nextSlide() {
    currentSlide = (currentSlide + 1) % totalSlides;
    updateCarousel();
  }

  function prevSlide() {
    currentSlide = (currentSlide - 1 + totalSlides) % totalSlides;
    updateCarousel();
  }

  function resetAutoplay() {
    clearInterval(autoplayInterval);
    autoplayInterval = setInterval(nextSlide, 5000);
  }

  if (carouselPrev) carouselPrev.addEventListener('click', () => { prevSlide(); resetAutoplay(); });
  if (carouselNext) carouselNext.addEventListener('click', () => { nextSlide(); resetAutoplay(); });

  // Pause on hover
  const carouselContainer = document.getElementById('testimonialsCarousel');
  if (carouselContainer) {
    carouselContainer.addEventListener('mouseenter', () => clearInterval(autoplayInterval));
    carouselContainer.addEventListener('mouseleave', resetAutoplay);
  }

  // Touch/swipe support
  let touchStartX = 0;
  let touchEndX = 0;
  if (carouselContainer) {
    carouselContainer.addEventListener('touchstart', e => { touchStartX = e.changedTouches[0].screenX; }, { passive: true });
    carouselContainer.addEventListener('touchend', e => {
      touchEndX = e.changedTouches[0].screenX;
      const diff = touchStartX - touchEndX;
      if (Math.abs(diff) > 50) {
        if (diff > 0) nextSlide(); else prevSlide();
        resetAutoplay();
      }
    }, { passive: true });
  }

  // Init
  updateCarousel();
  resetAutoplay();
  window.addEventListener('resize', () => { updateCarousel(); });
}

/* ── Eligibility Checker ───────────────────────────────── */
(function() {
  const card = document.querySelector('.eligibility-card');
  if (!card) return;

  const indicators = card.querySelectorAll('.eligibility-step-indicator');
  const labels = card.querySelectorAll('.eligibility-progress-labels span');
  const prevBtn = document.getElementById('eligPrev');
  const nextBtn = document.getElementById('eligNext');
  const navDiv = document.getElementById('eligNav');
  const restartBtn = document.getElementById('eligRestart');
  const loader = document.getElementById('eligEngineLoader');
  const loaderText = document.getElementById('engineText');
  const gaugeFill = document.getElementById('eligGaugeFill');
  const gaugePct = document.getElementById('eligGaugePct');
  
  // The lead form lives inside <template id="eligibility-result-template">, so these
  // are null until the result step is cloned into the page (see goTo('result')).
  let leadCard = document.getElementById('eligLeadCard');
  let successState = document.getElementById('eligSuccessState');
  let leadForm = document.getElementById('eligForm');

  let currentStep = 1;
  const total = 4;
  const answers = {};
  let transitionPending = false;

  /* ── Core: switch to a step using class toggling ── */
  function goTo(n) {
    if (n === 'result') {
      const resultEl = card.querySelector('.eligibility-step[data-step="result"]');
      const tpl = document.getElementById('eligibility-result-template');
      if (resultEl && tpl && resultEl.children.length === 0) {
        resultEl.appendChild(tpl.content.cloneNode(true));
        leadCard = resultEl.querySelector('#eligLeadCard');
        successState = resultEl.querySelector('#eligSuccessState');
        leadForm = resultEl.querySelector('#eligForm');
        bindLeadForm();
        const newRestartBtn = resultEl.querySelector('#eligRestart');
        if (newRestartBtn) {
          newRestartBtn.addEventListener('click', function() {
            card.querySelectorAll('.elig-option.selected').forEach(o => o.classList.remove('selected'));
            Object.keys(answers).forEach(k => delete answers[k]);
            const rf = resultEl.querySelector('#eligForm');
            const rc = resultEl.querySelector('#eligLeadCard');
            const rs = resultEl.querySelector('#eligSuccessState');
            if (rf) rf.reset();
            if (rc) rc.style.display = 'block';
            if (rs) rs.style.display = 'none';
            goTo(1);
          });
        }
      }
      card.querySelectorAll('.eligibility-step').forEach(s => s.classList.remove('active'));
      if (resultEl) resultEl.classList.add('active');
      navDiv.classList.add('elig-hidden');
      indicators.forEach(ind => { ind.classList.remove('active'); ind.classList.add('done'); });
      labels.forEach(lbl => { lbl.classList.remove('active'); lbl.classList.add('done'); });
      buildResult();
      currentStep = 'result';
      return;
    }

    const nextStepEl = card.querySelector('.eligibility-step[data-step="' + n + '"]');
    if (!nextStepEl) return;

    card.querySelectorAll('.eligibility-step').forEach(s => s.classList.remove('active'));
    nextStepEl.classList.add('active');
    navDiv.classList.remove('elig-hidden');
    currentStep = n;

    // Progress indicators & labels
    indicators.forEach(ind => {
      const s = parseInt(ind.getAttribute('data-step'));
      ind.classList.remove('active', 'done');
      if (s < n) ind.classList.add('done');
      else if (s === n) ind.classList.add('active');
    });

    labels.forEach(lbl => {
      const s = parseInt(lbl.getAttribute('data-step'));
      lbl.classList.remove('active', 'done');
      if (s < n) lbl.classList.add('done');
      else if (s === n) lbl.classList.add('active');
    });

    // Prev button
    prevBtn.style.visibility = n <= 1 ? 'hidden' : 'visible';

    // Next button label
    nextBtn.innerHTML = n >= total
      ? 'See Results <i class="fas fa-check"></i>'
      : 'Next <i class="fas fa-arrow-right"></i>';

    // Enable/disable next based on prior selection
    nextBtn.disabled = !nextStepEl.querySelector('.elig-option.selected');
  }

  /* ── Simulated AI Engine Overlay & Auto Advance ── */
  function simulateEngineAndAdvance(nextStep) {
    if (transitionPending) return;
    transitionPending = true;

    let loadText = "Analyzing Background...";
    if (currentStep === 1) loadText = "Analyzing academic profile compatibility...";
    else if (currentStep === 2) loadText = "Analyzing global student visa and stayback matrices...";
    else if (currentStep === 3) loadText = "Optimizing educational budget & scholarships...";
    else if (currentStep === 4) loadText = "Generating personalized Overseas Blueprint...";

    if (loader && loaderText) {
      loaderText.textContent = loadText;
      loader.classList.add('active');
    }

    setTimeout(function() {
      if (loader) loader.classList.remove('active');
      transitionPending = false;
      goTo(nextStep);
    }, 450); // Slick, responsive 450ms simulated engine latency
  }

  /* ── Clickable Indicator Progress Tabs ── */
  indicators.forEach(ind => {
    ind.addEventListener('click', function() {
      if (transitionPending || currentStep === 'result') return;
      const targetStep = parseInt(ind.getAttribute('data-step'));
      
      // Allow moving back, or moving forward only if predecessors are already selected
      if (targetStep < currentStep) {
        goTo(targetStep);
      } else if (targetStep > currentStep) {
        let canJump = true;
        for (let i = 1; i < targetStep; i++) {
          const stepEl = card.querySelector('.eligibility-step[data-step="' + i + '"]');
          if (!stepEl || !stepEl.querySelector('.elig-option.selected')) {
            canJump = false;
            break;
          }
        }
        if (canJump) goTo(targetStep);
      }
    });
  });

  // Make text labels clickable too
  labels.forEach(lbl => {
    lbl.addEventListener('click', function() {
      if (transitionPending || currentStep === 'result') return;
      const targetStep = parseInt(lbl.getAttribute('data-step'));
      const matchingIndicator = card.querySelector('.eligibility-step-indicator[data-step="' + targetStep + '"]');
      if (matchingIndicator) matchingIndicator.click();
    });
  });

  /* ── Option Selection click (with Auto-Advance) ── */
  card.addEventListener('click', function(e) {
    if (transitionPending) return;
    const opt = e.target.closest('.elig-option');
    if (!opt) return;
    const parent = opt.closest('.eligibility-step');
    if (!parent || !parent.classList.contains('active')) return;

    const sNum = parseInt(parent.getAttribute('data-step'));
    if (isNaN(sNum)) return;

    // Visual selection change
    parent.querySelectorAll('.elig-option').forEach(o => o.classList.remove('selected'));
    opt.classList.add('selected');
    answers[sNum] = opt.getAttribute('data-value');
    
    // Enable manual Next progression just in case
    nextBtn.disabled = false;

    // Frictionless Auto-Advance!
    if (sNum < total) {
      simulateEngineAndAdvance(sNum + 1);
    } else {
      simulateEngineAndAdvance('result');
    }
  });

  /* ── Next / Prev Navigation Buttons ── */
  nextBtn.addEventListener('click', function() {
    if (nextBtn.disabled || transitionPending) return;
    if (currentStep === 'result') return;
    
    if (currentStep < total) {
      goTo(currentStep + 1);
    } else {
      goTo('result');
    }
  });

  prevBtn.addEventListener('click', function() {
    if (transitionPending) return;
    if (currentStep > 1) {
      goTo(currentStep - 1);
    }
  });

  /* ── Restart Checker ── */
  if (restartBtn) {
    restartBtn.addEventListener('click', function() {
      card.querySelectorAll('.elig-option.selected').forEach(o => o.classList.remove('selected'));
      Object.keys(answers).forEach(k => delete answers[k]);
      
      // Reset forms and success views
      if (leadForm) leadForm.reset();
      if (leadCard) leadCard.style.display = 'block';
      if (successState) successState.style.display = 'none';
      
      goTo(1);
    });
  }

  /* ── Results Recommendations Tab Switcher ── */
  card.addEventListener('click', function(e) {
    const tabBtn = e.target.closest('.elig-tab-btn');
    if (!tabBtn) return;
    
    const tabsNav = tabBtn.parentNode;
    tabsNav.querySelectorAll('.elig-tab-btn').forEach(btn => btn.classList.remove('active'));
    tabBtn.classList.add('active');

    const tabType = tabBtn.getAttribute('data-tab');
    const container = tabBtn.closest('.eligibility-step');
    
    container.querySelectorAll('.elig-tab-content').forEach(box => box.classList.remove('active'));
    const targetBox = container.querySelector('#tab-' + tabType);
    if (targetBox) targetBox.classList.add('active');
  });

  /* ── Dynamic Profile Result Generator ── */
  function buildResult() {
    const dest = answers[2] || 'USA';
    const edu = answers[1] || 'bachelors';
    const budget = answers[3] || 'any';
    const ielts = answers[4] || 'no';

    // 1. Calculate Match Score
    let matchScore = 85;
    if (dest === 'Germany' && budget === 'low') matchScore = 98;
    else if (dest === 'USA' && budget === 'high') matchScore = 97;
    else if (dest === 'USA' && budget !== 'low') matchScore = 95;
    else if (dest === 'UK' && ielts === 'without') matchScore = 94;
    else if (dest === 'Canada' && edu === 'bachelors') matchScore = 92;
    else if (budget === 'any') matchScore = 91;
    else matchScore = 90;

    // 2. Animate Circular Match Gauge
    const gPct = document.getElementById('eligGaugePct');
    const gFill = document.getElementById('eligGaugeFill');
    if (gPct && gFill) {
      gPct.textContent = '0%';
      // Radius = 54, circumference = 2 * PI * r = ~339.29
      const circ = 339.29;
      gFill.style.strokeDashoffset = circ;
      
      // No percentage: the quiz can't measure a real "match score", so the dial just fills and shows a tick
      setTimeout(function() {
        gPct.textContent = '\u2713';
        gPct.style.setProperty('color', '#22C55E', 'important');  // green tick, never inherited red
        gFill.style.stroke = '#22C55E';
      }, 600);

      setTimeout(function() {
        const offset = 0;
        gFill.style.strokeDashoffset = offset;
      }, 50);
    }

    // Determine Language Step text
    let langStep = 'Initiate strategic mock training at our Himayatnagar coaching center.';
    if (ielts === 'without') {
      langStep = 'Procure Medium of Instruction (MOI) verification letter from your Hyd university to waive IELTS exam.';
    } else if (ielts === 'preparing') {
      langStep = 'Submit existing IELTS/PTE/Duolingo scorecard to lock in fast-track visa processing.';
    }

    // Determine Ideal Course level
    let idealCourse = 'Masters Degree (MS/MSc/MBA)';
    if (edu === '12th') idealCourse = 'International Bachelors Degree (UG)';
    else if (edu === 'masters') idealCourse = 'Postgraduate Specialization / Ph.D. Pathways';
    else if (edu === 'working') idealCourse = 'Fast-track Executive Masters / PG Diploma';

    // 3. Tab 1 & Tab 2 & Tab 3 data structure compilation
    let pathwayHtml = '';
    let scholarshipHtml = '';
    let checklistHtml = '';

    if (dest === 'USA') {
      pathwayHtml = `
        <div style="font-size: 0.88rem; line-height: 1.6; color: rgba(255,255,255,0.9);">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px; background: rgba(255,255,255,0.04); padding: 8px 12px; border-radius: 6px;">
            <span>Next step:</span>
            <strong style="color: #4ADE80;">Free counsellor review</strong>
          </div>
          <p style="margin: 0 0 12px;">Matched course tier: <strong style="color: var(--gold-light);">${idealCourse}</strong></p>
          <ul style="list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 8px;">
            <li style="display: flex; gap: 8px; align-items: flex-start;"><i class="fas fa-check-circle" style="color: var(--gold-light); margin-top: 3px; font-size: 0.85rem;"></i> <span><strong>Target Country:</strong> Matched for direct university applications in the United States.</span></li>
            <li style="display: flex; gap: 8px; align-items: flex-start;"><i class="fas fa-check-circle" style="color: var(--gold-light); margin-top: 3px; font-size: 0.85rem;"></i> <span><strong>3-Year STEM OPT Stayback:</strong> Work legally in the US in top tech/engineering fields for 36 months after graduation.</span></li>
            <li style="display: flex; gap: 8px; align-items: flex-start;"><i class="fas fa-check-circle" style="color: var(--gold-light); margin-top: 3px; font-size: 0.85rem;"></i> <span><strong>High ROI:</strong> STEM graduates can use up to 3 years of OPT work experience in the US.</span></li>
          </ul>
        </div>
      `;

      let scholarshipText = 'Your profile qualifies you for merit-based fee waivers and fellowship grants.';
      let scholarshipAmt = 'Merit scholarships &amp; fee waivers to check';
      if (budget === 'low') {
        scholarshipText = 'Target public universities and maximum merit-based assistantships (TA/RA) to minimize costs.';
        scholarshipAmt = 'Merit scholarships &amp; assistantships to check';
      }

      scholarshipHtml = `
        <div style="font-size: 0.88rem; line-height: 1.6; color: rgba(255,255,255,0.9);">
          <div style="background: rgba(201,151,58,0.12); border-left: 4px solid var(--gold); padding: 12px; border-radius: 6px; margin-bottom: 14px;">
            <strong style="color: var(--gold-light); font-size: 0.72rem; text-transform: uppercase; display: block; margin-bottom: 4px;">US Funding Strategy:</strong>
            <span style="font-size: 1rem; font-weight: 800; color: var(--white);">${scholarshipAmt}</span>
          </div>
          <p style="margin: 0 0 10px; color: rgba(255,255,255,0.8); font-size: 0.82rem;">${scholarshipText}</p>
          <ul style="list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 8px;">
            <li style="display: flex; gap: 8px; align-items: flex-start;"><i class="fas fa-hand-holding-usd" style="color: var(--gold-light); margin-top: 3px; font-size: 0.85rem;"></i> <span><strong>TA/RA Assistantships:</strong> Earn hourly stipends and tuition waivers by assisting professors.</span></li>
            <li style="display: flex; gap: 8px; align-items: flex-start;"><i class="fas fa-file-invoice-dollar" style="color: var(--gold-light); margin-top: 3px; font-size: 0.85rem;"></i> <span><strong>Unsecured Student Loans:</strong> Pre-screened for collateral-free education loans up to ₹50 Lakhs (and ₹1 Crore+ with collateral).</span></li>
          </ul>
        </div>
      `;

      checklistHtml = `
        <div style="font-size: 0.88rem; line-height: 1.6; color: rgba(255,255,255,0.9);">
          <p style="margin: 0 0 12px; font-weight: 700; color: var(--gold-light); font-size: 0.82rem; text-transform: uppercase; letter-spacing: 0.03em;">US Admission &amp; F-1 Visa Steps:</p>
          <div style="display: flex; flex-direction: column; gap: 12px;">
            <div style="display: flex; gap: 10px; align-items: flex-start;">
              <span style="display: flex; align-items: center; justify-content: center; width: 22px; height: 22px; border-radius: 50%; background: rgba(201,151,58,0.2); color: var(--gold-light); font-size: 0.72rem; font-weight: 800; flex-shrink: 0; margin-top: 2px;">1</span>
              <div>
                <strong style="display: block; font-size: 0.82rem; color: var(--white);">Document Compilation</strong>
                <span style="font-size: 0.76rem; color: rgba(255,255,255,0.5);">Consolidate mark sheets, draft Statement of Purpose (SOP), and secure LORs.</span>
              </div>
            </div>
            <div style="display: flex; gap: 10px; align-items: flex-start;">
              <span style="display: flex; align-items: center; justify-content: center; width: 22px; height: 22px; border-radius: 50%; background: rgba(201,151,58,0.2); color: var(--gold-light); font-size: 0.72rem; font-weight: 800; flex-shrink: 0; margin-top: 2px;">2</span>
              <div>
                <strong style="display: block; font-size: 0.82rem; color: var(--white);">English Proficiency &amp; Waiver</strong>
                <span style="font-size: 0.76rem; color: rgba(255,255,255,0.5);">${langStep}</span>
              </div>
            </div>
            <div style="display: flex; gap: 10px; align-items: flex-start;">
              <span style="display: flex; align-items: center; justify-content: center; width: 22px; height: 22px; border-radius: 50%; background: rgba(201,151,58,0.2); color: var(--gold-light); font-size: 0.72rem; font-weight: 800; flex-shrink: 0; margin-top: 2px;">3</span>
              <div>
                <strong style="display: block; font-size: 0.82rem; color: var(--white);">I-20 Form Request</strong>
                <span style="font-size: 0.76rem; color: rgba(255,255,255,0.5);">Request your official I-20 document from US universities upon offer acceptance.</span>
              </div>
            </div>
            <div style="display: flex; gap: 10px; align-items: flex-start;">
              <span style="display: flex; align-items: center; justify-content: center; width: 22px; height: 22px; border-radius: 50%; background: rgba(201,151,58,0.2); color: var(--gold-light); font-size: 0.72rem; font-weight: 800; flex-shrink: 0; margin-top: 2px;">4</span>
              <div>
                <strong style="display: block; font-size: 0.82rem; color: var(--white);">F-1 Visa Slot &amp; Interview Prep</strong>
                <span style="font-size: 0.76rem; color: rgba(255,255,255,0.5);">Fill DS-160, pay SEVIS fee, secure slots in Hyderabad/Chennai, and attend mock interview prep sessions.</span>
              </div>
            </div>
          </div>
        </div>
      `;
    } else if (dest === 'UK') {
      pathwayHtml = `
        <div style="font-size: 0.88rem; line-height: 1.6; color: rgba(255,255,255,0.9);">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px; background: rgba(255,255,255,0.04); padding: 8px 12px; border-radius: 6px;">
            <span>Next step:</span>
            <strong style="color: #4ADE80;">Free counsellor review</strong>
          </div>
          <p style="margin: 0 0 12px;">Matched course tier: <strong style="color: var(--gold-light);">${idealCourse}</strong></p>
          <ul style="list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 8px;">
            <li style="display: flex; gap: 8px; align-items: flex-start;"><i class="fas fa-check-circle" style="color: var(--gold-light); margin-top: 3px; font-size: 0.85rem;"></i> <span><strong>Target Country:</strong> UK Fast-track pathway matched.</span></li>
            <li style="display: flex; gap: 8px; align-items: flex-start;"><i class="fas fa-check-circle" style="color: var(--gold-light); margin-top: 3px; font-size: 0.85rem;"></i> <span><strong>1-Year Masters Option:</strong> Save a full year of living expenses &amp; tuition fees.</span></li>
            <li style="display: flex; gap: 8px; align-items: flex-start;"><i class="fas fa-check-circle" style="color: var(--gold-light); margin-top: 3px; font-size: 0.85rem;"></i> <span><strong>Graduate Route (PSW):</strong> Live and work legally in the UK for 2 years post-graduation.</span></li>
          </ul>
        </div>
      `;

      scholarshipHtml = `
        <div style="font-size: 0.88rem; line-height: 1.6; color: rgba(255,255,255,0.9);">
          <div style="background: rgba(201,151,58,0.12); border-left: 4px solid var(--gold); padding: 12px; border-radius: 6px; margin-bottom: 14px;">
            <strong style="color: var(--gold-light); font-size: 0.72rem; text-transform: uppercase; display: block; margin-bottom: 4px;">UK Funding Strategy:</strong>
            <span style="font-size: 1rem; font-weight: 800; color: var(--white);">University fee reductions to check</span>
          </div>
          <p style="margin: 0 0 10px; color: rgba(255,255,255,0.8); font-size: 0.82rem;">Direct fee discounts pre-screened for Abbacy students across 80+ partner UK universities.</p>
          <ul style="list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 8px;">
            <li style="display: flex; gap: 8px; align-items: flex-start;"><i class="fas fa-hand-holding-usd" style="color: var(--gold-light); margin-top: 3px; font-size: 0.85rem;"></i> <span><strong>Vice-Chancellor Scholarships:</strong> Automatic evaluation upon university application.</span></li>
            <li style="display: flex; gap: 8px; align-items: flex-start;"><i class="fas fa-file-invoice-dollar" style="color: var(--gold-light); margin-top: 3px; font-size: 0.85rem;"></i> <span><strong>Speed Loans:</strong> Pre-screened for fast collateral-free bank loans up to ₹40 Lakhs.</span></li>
          </ul>
        </div>
      `;

      checklistHtml = `
        <div style="font-size: 0.88rem; line-height: 1.6; color: rgba(255,255,255,0.9);">
          <p style="margin: 0 0 12px; font-weight: 700; color: var(--gold-light); font-size: 0.82rem; text-transform: uppercase; letter-spacing: 0.03em;">UK Admissions &amp; Student Visa Steps:</p>
          <div style="display: flex; flex-direction: column; gap: 12px;">
            <div style="display: flex; gap: 10px; align-items: flex-start;">
              <span style="display: flex; align-items: center; justify-content: center; width: 22px; height: 22px; border-radius: 50%; background: rgba(201,151,58,0.2); color: var(--gold-light); font-size: 0.72rem; font-weight: 800; flex-shrink: 0; margin-top: 2px;">1</span>
              <div>
                <strong style="display: block; font-size: 0.82rem; color: var(--white);">Course &amp; University Shortlisting</strong>
                <span style="font-size: 0.76rem; color: rgba(255,255,255,0.5);">Shortlist top 5 high-ROI UK universities with fast 2-4 weeks CAS processing times.</span>
              </div>
            </div>
            <div style="display: flex; gap: 10px; align-items: flex-start;">
              <span style="display: flex; align-items: center; justify-content: center; width: 22px; height: 22px; border-radius: 50%; background: rgba(201,151,58,0.2); color: var(--gold-light); font-size: 0.72rem; font-weight: 800; flex-shrink: 0; margin-top: 2px;">2</span>
              <div>
                <strong style="display: block; font-size: 0.82rem; color: var(--white);">Language Requirement Waiver</strong>
                <span style="font-size: 0.76rem; color: rgba(255,255,255,0.5);">${langStep}</span>
              </div>
            </div>
            <div style="display: flex; gap: 10px; align-items: flex-start;">
              <span style="display: flex; align-items: center; justify-content: center; width: 22px; height: 22px; border-radius: 50%; background: rgba(201,151,58,0.2); color: var(--gold-light); font-size: 0.72rem; font-weight: 800; flex-shrink: 0; margin-top: 2px;">3</span>
              <div>
                <strong style="display: block; font-size: 0.82rem; color: var(--white);">CAS Deposit &amp; Letter Collection</strong>
                <span style="font-size: 0.76rem; color: rgba(255,255,255,0.5);">Submit initial university deposit to request your official Confirmation of Acceptance for Studies (CAS) letter.</span>
              </div>
            </div>
            <div style="display: flex; gap: 10px; align-items: flex-start;">
              <span style="display: flex; align-items: center; justify-content: center; width: 22px; height: 22px; border-radius: 50%; background: rgba(201,151,58,0.2); color: var(--gold-light); font-size: 0.72rem; font-weight: 800; flex-shrink: 0; margin-top: 2px;">4</span>
              <div>
                <strong style="display: block; font-size: 0.82rem; color: var(--white);">UK Student Visa Assembly</strong>
                <span style="font-size: 0.76rem; color: rgba(255,255,255,0.5);">Secure your financial proofs (28-day rule for funds in bank), book TB medical test, and submit your UK student visa file.</span>
              </div>
            </div>
          </div>
        </div>
      `;
    } else if (dest === 'Germany') {
      pathwayHtml = `
        <div style="font-size: 0.88rem; line-height: 1.6; color: rgba(255,255,255,0.9);">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px; background: rgba(255,255,255,0.04); padding: 8px 12px; border-radius: 6px;">
            <span>Next step:</span>
            <strong style="color: #4ADE80;">Free counsellor review</strong>
          </div>
          <p style="margin: 0 0 12px;">Matched course tier: <strong style="color: var(--gold-light);">${idealCourse}</strong></p>
          <ul style="list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 8px;">
            <li style="display: flex; gap: 8px; align-items: flex-start;"><i class="fas fa-check-circle" style="color: var(--gold-light); margin-top: 3px; font-size: 0.85rem;"></i> <span><strong>Target Country:</strong> Germany Public Tuition-free pathway matched.</span></li>
            <li style="display: flex; gap: 8px; align-items: flex-start;"><i class="fas fa-check-circle" style="color: var(--gold-light); margin-top: 3px; font-size: 0.85rem;"></i> <span><strong>€0 Tuition Fees:</strong> Pay nothing at Public German Universities (save up to ₹35 Lakhs).</span></li>
            <li style="display: flex; gap: 8px; align-items: flex-start;"><i class="fas fa-check-circle" style="color: var(--gold-light); margin-top: 3px; font-size: 0.85rem;"></i> <span><strong>Stayback Work Visa:</strong> 18-Month generous post-study work search visa across Germany and EU.</span></li>
          </ul>
        </div>
      `;

      scholarshipHtml = `
        <div style="font-size: 0.88rem; line-height: 1.6; color: rgba(255,255,255,0.9);">
          <div style="background: rgba(201,151,58,0.12); border-left: 4px solid var(--gold); padding: 12px; border-radius: 6px; margin-bottom: 14px;">
            <strong style="color: var(--gold-light); font-size: 0.72rem; text-transform: uppercase; display: block; margin-bottom: 4px;">Germany Funding Strategy:</strong>
            <span style="font-size: 1rem; font-weight: 800; color: var(--white);">Save ₹35 Lakhs (Tuition-Free)</span>
          </div>
          <p style="margin: 0 0 10px; color: rgba(255,255,255,0.8); font-size: 0.82rem;">Since public universities charge zero tuition fees, your major expense is only the living cost blocked account deposit (€11,904).</p>
          <ul style="list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 8px;">
            <li style="display: flex; gap: 8px; align-items: flex-start;"><i class="fas fa-wallet" style="color: var(--gold-light); margin-top: 3px; font-size: 0.85rem;"></i> <span><strong>Blocked Account Loans:</strong> Process blocked funds (€11,904) easily via our education loan partners.</span></li>
            <li style="display: flex; gap: 8px; align-items: flex-start;"><i class="fas fa-shield-alt" style="color: var(--gold-light); margin-top: 3px; font-size: 0.85rem;"></i> <span><strong>APS Support:</strong> Abbacy handles your complete document verification guidance for APS certification.</span></li>
          </ul>
        </div>
      `;

      checklistHtml = `
        <div style="font-size: 0.88rem; line-height: 1.6; color: rgba(255,255,255,0.9);">
          <p style="margin: 0 0 12px; font-weight: 700; color: var(--gold-light); font-size: 0.82rem; text-transform: uppercase; letter-spacing: 0.03em;">Germany Public Admission &amp; Visa Steps:</p>
          <div style="display: flex; flex-direction: column; gap: 12px;">
            <div style="display: flex; gap: 10px; align-items: flex-start;">
              <span style="display: flex; align-items: center; justify-content: center; width: 22px; height: 22px; border-radius: 50%; background: rgba(201,151,58,0.2); color: var(--gold-light); font-size: 0.72rem; font-weight: 800; flex-shrink: 0; margin-top: 2px;">1</span>
              <div>
                <strong style="display: block; font-size: 0.82rem; color: var(--white);">Mandatory APS Verification</strong>
                <span style="font-size: 0.76rem; color: rgba(255,255,255,0.5);">Submit academic transcripts to APS India immediately. An APS certificate is mandatory for any German student visa.</span>
              </div>
            </div>
            <div style="display: flex; gap: 10px; align-items: flex-start;">
              <span style="display: flex; align-items: center; justify-content: center; width: 22px; height: 22px; border-radius: 50%; background: rgba(201,151,58,0.2); color: var(--gold-light); font-size: 0.72rem; font-weight: 800; flex-shrink: 0; margin-top: 2px;">2</span>
              <div>
                <strong style="display: block; font-size: 0.82rem; color: var(--white);">Course shortlisting &amp; Application</strong>
                <span style="font-size: 0.76rem; color: rgba(255,255,255,0.5);">${langStep} (Target English-taught courses in public systems via Uni-Assist or Direct).</span>
              </div>
            </div>
            <div style="display: flex; gap: 10px; align-items: flex-start;">
              <span style="display: flex; align-items: center; justify-content: center; width: 22px; height: 22px; border-radius: 50%; background: rgba(201,151,58,0.2); color: var(--gold-light); font-size: 0.72rem; font-weight: 800; flex-shrink: 0; margin-top: 2px;">3</span>
              <div>
                <strong style="display: block; font-size: 0.82rem; color: var(--white);">Blocked Account Setup</strong>
                <span style="font-size: 0.76rem; color: rgba(255,255,255,0.5);">Open a blocked account with Expatrio or Fintiba and deposit the required €11,904 living costs.</span>
              </div>
            </div>
            <div style="display: flex; gap: 10px; align-items: flex-start;">
              <span style="display: flex; align-items: center; justify-content: center; width: 22px; height: 22px; border-radius: 50%; background: rgba(201,151,58,0.2); color: var(--gold-light); font-size: 0.72rem; font-weight: 800; flex-shrink: 0; margin-top: 2px;">4</span>
              <div>
                <strong style="display: block; font-size: 0.82rem; color: var(--white);">Germany Student Visa Slot</strong>
                <span style="font-size: 0.76rem; color: rgba(255,255,255,0.5);">Book national student visa appointment slots via VFS, compile enrollment letter, and submit complete documents.</span>
              </div>
            </div>
          </div>
        </div>
      `;
    } else if (dest === 'Canada') {
      pathwayHtml = `
        <div style="font-size: 0.88rem; line-height: 1.6; color: rgba(255,255,255,0.9);">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px; background: rgba(255,255,255,0.04); padding: 8px 12px; border-radius: 6px;">
            <span>Next step:</span>
            <strong style="color: #4ADE80;">Free counsellor review</strong>
          </div>
          <p style="margin: 0 0 12px;">Matched course tier: <strong style="color: var(--gold-light);">${idealCourse}</strong></p>
          <ul style="list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 8px;">
            <li style="display: flex; gap: 8px; align-items: flex-start;"><i class="fas fa-check-circle" style="color: var(--gold-light); margin-top: 3px; font-size: 0.85rem;"></i> <span><strong>Target Country:</strong> Canada PGWP and PR pathways matched.</span></li>
            <li style="display: flex; gap: 8px; align-items: flex-start;"><i class="fas fa-check-circle" style="color: var(--gold-light); margin-top: 3px; font-size: 0.85rem;"></i> <span><strong>PGWP Stayback:</strong> Live and work legally in Canada for up to 3 years post-graduation.</span></li>
            <li style="display: flex; gap: 8px; align-items: flex-start;"><i class="fas fa-check-circle" style="color: var(--gold-light); margin-top: 3px; font-size: 0.85rem;"></i> <span><strong>Fast-track PR:</strong> Gain Canadian CRS points to transition swiftly into Permanent Residency (PR).</span></li>
          </ul>
        </div>
      `;

      scholarshipHtml = `
        <div style="font-size: 0.88rem; line-height: 1.6; color: rgba(255,255,255,0.9);">
          <div style="background: rgba(201,151,58,0.12); border-left: 4px solid var(--gold); padding: 12px; border-radius: 6px; margin-bottom: 14px;">
            <strong style="color: var(--gold-light); font-size: 0.72rem; text-transform: uppercase; display: block; margin-bottom: 4px;">Canada Funding Strategy:</strong>
            <span style="font-size: 1rem; font-weight: 800; color: var(--white);">University entrance awards to check</span>
          </div>
          <p style="margin: 0 0 10px; color: rgba(255,255,255,0.8); font-size: 0.82rem;">Eligible for entrance scholarship pools at select partner universities and DLI colleges.</p>
          <ul style="list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 8px;">
            <li style="display: flex; gap: 8px; align-items: flex-start;"><i class="fas fa-coins" style="color: var(--gold-light); margin-top: 3px; font-size: 0.85rem;"></i> <span><strong>GIC Funding Loans:</strong> Secure low-interest student loans up to ₹45 Lakhs to fund GIC Blocked Account deposit (CAD 23,448) and first-year fees.</span></li>
          </ul>
        </div>
      `;

      checklistHtml = `
        <div style="font-size: 0.88rem; line-height: 1.6; color: rgba(255,255,255,0.9);">
          <p style="margin: 0 0 12px; font-weight: 700; color: var(--gold-light); font-size: 0.82rem; text-transform: uppercase; letter-spacing: 0.03em;">Canada Admissions &amp; Study Permit Steps:</p>
          <div style="display: flex; flex-direction: column; gap: 12px;">
            <div style="display: flex; gap: 10px; align-items: flex-start;">
              <span style="display: flex; align-items: center; justify-content: center; width: 22px; height: 22px; border-radius: 50%; background: rgba(201,151,58,0.2); color: var(--gold-light); font-size: 0.72rem; font-weight: 800; flex-shrink: 0; margin-top: 2px;">1</span>
              <div>
                <strong style="display: block; font-size: 0.82rem; color: var(--white);">DLI College/University Selection</strong>
                <span style="font-size: 0.76rem; color: rgba(255,255,255,0.5);">Shortlist high-demand programs at PGWP-eligible Designated Learning Institutions (DLI).</span>
              </div>
            </div>
            <div style="display: flex; gap: 10px; align-items: flex-start;">
              <span style="display: flex; align-items: center; justify-content: center; width: 22px; height: 22px; border-radius: 50%; background: rgba(201,151,58,0.2); color: var(--gold-light); font-size: 0.72rem; font-weight: 800; flex-shrink: 0; margin-top: 2px;">2</span>
              <div>
                <strong style="display: block; font-size: 0.82rem; color: var(--white);">Language Score Strategy</strong>
                <span style="font-size: 0.76rem; color: rgba(255,255,255,0.5);">${ielts === 'without' ? 'Procure Duolingo/PTE scorecards as Canada requires academic exam scores for SDS student visa applications.' : langStep}</span>
              </div>
            </div>
            <div style="display: flex; gap: 10px; align-items: flex-start;">
              <span style="display: flex; align-items: center; justify-content: center; width: 22px; height: 22px; border-radius: 50%; background: rgba(201,151,58,0.2); color: var(--gold-light); font-size: 0.72rem; font-weight: 800; flex-shrink: 0; margin-top: 2px;">3</span>
              <div>
                <strong style="display: block; font-size: 0.82rem; color: var(--white);">GIC Account Deposit</strong>
                <span style="font-size: 0.76rem; color: rgba(255,255,255,0.5);">Open a GIC account with CIBC or Scotiabank and transfer CAD 23,448 as verified proof of Canadian living costs.</span>
              </div>
            </div>
            <div style="display: flex; gap: 10px; align-items: flex-start;">
              <span style="display: flex; align-items: center; justify-content: center; width: 22px; height: 22px; border-radius: 50%; background: rgba(201,151,58,0.2); color: var(--gold-light); font-size: 0.72rem; font-weight: 800; flex-shrink: 0; margin-top: 2px;">4</span>
              <div>
                <strong style="display: block; font-size: 0.82rem; color: var(--white);">Study Permit Submission</strong>
                <span style="font-size: 0.76rem; color: rgba(255,255,255,0.5);">Attend upfront medical exams, compile a solid Letter of Explanation (LOE), and submit your student visa application via the IRCC portal.</span>
              </div>
            </div>
          </div>
        </div>
      `;
    } else if (dest === 'Australia') {
      pathwayHtml = `
        <div style="font-size: 0.88rem; line-height: 1.6; color: rgba(255,255,255,0.9);">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px; background: rgba(255,255,255,0.04); padding: 8px 12px; border-radius: 6px;">
            <span>Next step:</span>
            <strong style="color: #4ADE80;">Free counsellor review</strong>
          </div>
          <p style="margin: 0 0 12px;">Matched course tier: <strong style="color: var(--gold-light);">${idealCourse}</strong></p>
          <ul style="list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 8px;">
            <li style="display: flex; gap: 8px; align-items: flex-start;"><i class="fas fa-check-circle" style="color: var(--gold-light); margin-top: 3px; font-size: 0.85rem;"></i> <span><strong>Target Country:</strong> Australian Group of Eight (Go8) &amp; CRICOS pathways matched.</span></li>
            <li style="display: flex; gap: 8px; align-items: flex-start;"><i class="fas fa-check-circle" style="color: var(--gold-light); margin-top: 3px; font-size: 0.85rem;"></i> <span><strong>Generous Work Rights:</strong> Part-time work permitted up to 48 hours per fortnight, and full-time on breaks.</span></li>
            <li style="display: flex; gap: 8px; align-items: flex-start;"><i class="fas fa-check-circle" style="color: var(--gold-light); margin-top: 3px; font-size: 0.85rem;"></i> <span><strong>Post-study work visas:</strong> Up to 2-4 years stays in high-growth regional employment hubs.</span></li>
          </ul>
        </div>
      `;

      scholarshipHtml = `
        <div style="font-size: 0.88rem; line-height: 1.6; color: rgba(255,255,255,0.9);">
          <div style="background: rgba(201,151,58,0.12); border-left: 4px solid var(--gold); padding: 12px; border-radius: 6px; margin-bottom: 14px;">
            <strong style="color: var(--gold-light); font-size: 0.72rem; text-transform: uppercase; display: block; margin-bottom: 4px;">Australia Funding Strategy:</strong>
            <span style="font-size: 1rem; font-weight: 800; color: var(--white);">15% to 25% Vice-Chancellor Awards</span>
          </div>
          <p style="margin: 0 0 10px; color: rgba(255,255,255,0.8); font-size: 0.82rem;">Qualified for immediate scholarship evaluation pool during university application processing.</p>
          <ul style="list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 8px;">
            <li style="display: flex; gap: 8px; align-items: flex-start;"><i class="fas fa-coins" style="color: var(--gold-light); margin-top: 3px; font-size: 0.85rem;"></i> <span><strong>Education Funding:</strong> Seamless loan processing up to ₹50 Lakhs from India's top rated banks.</span></li>
          </ul>
        </div>
      `;

      checklistHtml = `
        <div style="font-size: 0.88rem; line-height: 1.6; color: rgba(255,255,255,0.9);">
          <p style="margin: 0 0 12px; font-weight: 700; color: var(--gold-light); font-size: 0.82rem; text-transform: uppercase; letter-spacing: 0.03em;">Australia Admissions &amp; Subclass 500 Steps:</p>
          <div style="display: flex; flex-direction: column; gap: 12px;">
            <div style="display: flex; gap: 10px; align-items: flex-start;">
              <span style="display: flex; align-items: center; justify-content: center; width: 22px; height: 22px; border-radius: 50%; background: rgba(201,151,58,0.2); color: var(--gold-light); font-size: 0.72rem; font-weight: 800; flex-shrink: 0; margin-top: 2px;">1</span>
              <div>
                <strong style="display: block; font-size: 0.82rem; color: var(--white);">University Applications</strong>
                <span style="font-size: 0.76rem; color: rgba(255,255,255,0.5);">Shortlist CRICOS-registered courses at Group of Eight (Go8) or highly ranked institutions.</span>
              </div>
            </div>
            <div style="display: flex; gap: 10px; align-items: flex-start;">
              <span style="display: flex; align-items: center; justify-content: center; width: 22px; height: 22px; border-radius: 50%; background: rgba(201,151,58,0.2); color: var(--gold-light); font-size: 0.72rem; font-weight: 800; flex-shrink: 0; margin-top: 2px;">2</span>
              <div>
                <strong style="display: block; font-size: 0.82rem; color: var(--white);">Genuine Student (GS) Statement</strong>
                <span style="font-size: 0.76rem; color: rgba(255,255,255,0.5);">Draft a robust GS statement explaining your study intent, course alignment, and financial ties to India.</span>
              </div>
            </div>
            <div style="display: flex; gap: 10px; align-items: flex-start;">
              <span style="display: flex; align-items: center; justify-content: center; width: 22px; height: 22px; border-radius: 50%; background: rgba(201,151,58,0.2); color: var(--gold-light); font-size: 0.72rem; font-weight: 800; flex-shrink: 0; margin-top: 2px;">3</span>
              <div>
                <strong style="display: block; font-size: 0.82rem; color: var(--white);">OSHC Health Cover &amp; COE Collection</strong>
                <span style="font-size: 0.76rem; color: rgba(255,255,255,0.5);">Purchase Overseas Student Health Cover (OSHC), pay your tuition deposit, and secure your Confirmation of Enrolment (COE).</span>
              </div>
            </div>
            <div style="display: flex; gap: 10px; align-items: flex-start;">
              <span style="display: flex; align-items: center; justify-content: center; width: 22px; height: 22px; border-radius: 50%; background: rgba(201,151,58,0.2); color: var(--gold-light); font-size: 0.72rem; font-weight: 800; flex-shrink: 0; margin-top: 2px;">4</span>
              <div>
                <strong style="display: block; font-size: 0.82rem; color: var(--white);">Subclass 500 Visa Submission</strong>
                <span style="font-size: 0.76rem; color: rgba(255,255,255,0.5);">Compile liquid asset proofs, book upfront medical checks, and submit student visa via ImmiAccount.</span>
              </div>
            </div>
          </div>
        </div>
      `;
    } else if (dest === 'Ireland') {
      pathwayHtml = `
        <div style="font-size: 0.88rem; line-height: 1.6; color: rgba(255,255,255,0.9);">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px; background: rgba(255,255,255,0.04); padding: 8px 12px; border-radius: 6px;">
            <span>Next step:</span>
            <strong style="color: #4ADE80;">Free counsellor review</strong>
          </div>
          <p style="margin: 0 0 12px;">Matched course tier: <strong style="color: var(--gold-light);">${idealCourse}</strong></p>
          <ul style="list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 8px;">
            <li style="display: flex; gap: 8px; align-items: flex-start;"><i class="fas fa-check-circle" style="color: var(--gold-light); margin-top: 3px; font-size: 0.85rem;"></i> <span><strong>Target Country:</strong> Ireland Silicon Docks tech &amp; 1-year Master's pathway matched.</span></li>
            <li style="display: flex; gap: 8px; align-items: flex-start;"><i class="fas fa-check-circle" style="color: var(--gold-light); margin-top: 3px; font-size: 0.85rem;"></i> <span><strong>2-Year Stay Back:</strong> Automatic Stamp 1G post-study work authorization to join Google, Meta, Microsoft &amp; Amazon.</span></li>
            <li style="display: flex; gap: 8px; align-items: flex-start;"><i class="fas fa-check-circle" style="color: var(--gold-light); margin-top: 3px; font-size: 0.85rem;"></i> <span><strong>Fast-track PR:</strong> Critical Skills Employment Permit transitions to European PR in 21 months.</span></li>
          </ul>
        </div>
      `;

      scholarshipHtml = `
        <div style="font-size: 0.88rem; line-height: 1.6; color: rgba(255,255,255,0.9);">
          <div style="background: rgba(201,151,58,0.12); border-left: 4px solid var(--gold); padding: 12px; border-radius: 6px; margin-bottom: 14px;">
            <strong style="color: var(--gold-light); font-size: 0.72rem; text-transform: uppercase; display: block; margin-bottom: 4px;">Ireland Funding Strategy:</strong>
            <span style="font-size: 1rem; font-weight: 800; color: var(--white);">University scholarships to check</span>
          </div>
          <p style="margin: 0 0 10px; color: rgba(255,255,255,0.8); font-size: 0.82rem;">Merit fee waivers pre-screened based on UG CGPA (65%+). Combined with part-time earnings at €12.70/hr.</p>
          <ul style="list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 8px;">
            <li style="display: flex; gap: 8px; align-items: flex-start;"><i class="fas fa-coins" style="color: var(--gold-light); margin-top: 3px; font-size: 0.85rem;"></i> <span><strong>Non-Collateral Loans:</strong> Approved banks provide up to ₹45 Lakhs to cover €10,000 living funds and 1-year fees.</span></li>
          </ul>
        </div>
      `;

      checklistHtml = `
        <div style="font-size: 0.88rem; line-height: 1.6; color: rgba(255,255,255,0.9);">
          <p style="margin: 0 0 12px; font-weight: 700; color: var(--gold-light); font-size: 0.82rem; text-transform: uppercase; letter-spacing: 0.03em;">Ireland Admissions &amp; Stamp 1G Steps:</p>
          <div style="display: flex; flex-direction: column; gap: 12px;">
            <div style="display: flex; gap: 10px; align-items: flex-start;">
              <span style="display: flex; align-items: center; justify-content: center; width: 22px; height: 22px; border-radius: 50%; background: rgba(201,151,58,0.2); color: var(--gold-light); font-size: 0.72rem; font-weight: 800; flex-shrink: 0; margin-top: 2px;">1</span>
              <div>
                <strong style="display: block; font-size: 0.82rem; color: var(--white);">University Application</strong>
                <span style="font-size: 0.76rem; color: rgba(255,255,255,0.5);">Apply to Trinity, UCD, DCU, Galway, or NCI for high-demand Level 9 Master's programs.</span>
              </div>
            </div>
            <div style="display: flex; gap: 10px; align-items: flex-start;">
              <span style="display: flex; align-items: center; justify-content: center; width: 22px; height: 22px; border-radius: 50%; background: rgba(201,151,58,0.2); color: var(--gold-light); font-size: 0.72rem; font-weight: 800; flex-shrink: 0; margin-top: 2px;">2</span>
              <div>
                <strong style="display: block; font-size: 0.82rem; color: var(--white);">English Proficiency Assessment</strong>
                <span style="font-size: 0.76rem; color: rgba(255,255,255,0.5);">${ielts === 'without' ? 'Target Duolingo (115+) or MOI evaluation at partner institutions in Dublin.' : langStep}</span>
              </div>
            </div>
            <div style="display: flex; gap: 10px; align-items: flex-start;">
              <span style="display: flex; align-items: center; justify-content: center; width: 22px; height: 22px; border-radius: 50%; background: rgba(201,151,58,0.2); color: var(--gold-light); font-size: 0.72rem; font-weight: 800; flex-shrink: 0; margin-top: 2px;">3</span>
              <div>
                <strong style="display: block; font-size: 0.82rem; color: var(--white);">Fee Payment &amp; INIS Financial Audit</strong>
                <span style="font-size: 0.76rem; color: rgba(255,255,255,0.5);">Audit proof of €10,000 living funds and remit tuition deposit via TransferMate.</span>
              </div>
            </div>
            <div style="display: flex; gap: 10px; align-items: flex-start;">
              <span style="display: flex; align-items: center; justify-content: center; width: 22px; height: 22px; border-radius: 50%; background: rgba(201,151,58,0.2); color: var(--gold-light); font-size: 0.72rem; font-weight: 800; flex-shrink: 0; margin-top: 2px;">4</span>
              <div>
                <strong style="display: block; font-size: 0.82rem; color: var(--white);">VFS Hyderabad Visa Biometrics</strong>
                <span style="font-size: 0.76rem; color: rgba(255,255,255,0.5);">Submit Long Stay 'D' visa file at VFS Hyderabad with Abbacy's 99% approval documentation.</span>
              </div>
            </div>
          </div>
        </div>
      `;
    } else if (dest === 'France') {
      pathwayHtml = `
        <div style="font-size: 0.88rem; line-height: 1.6; color: rgba(255,255,255,0.9);">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px; background: rgba(255,255,255,0.04); padding: 8px 12px; border-radius: 6px;">
            <span>Next step:</span>
            <strong style="color: #4ADE80;">Free counsellor review</strong>
          </div>
          <p style="margin: 0 0 12px;">Matched course tier: <strong style="color: var(--gold-light);">${idealCourse}</strong></p>
          <ul style="list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 8px;">
            <li style="display: flex; gap: 8px; align-items: flex-start;"><i class="fas fa-check-circle" style="color: var(--gold-light); margin-top: 3px; font-size: 0.85rem;"></i> <span><strong>Target Country:</strong> France Public University &amp; Grandes Écoles pathway matched.</span></li>
            <li style="display: flex; gap: 8px; align-items: flex-start;"><i class="fas fa-check-circle" style="color: var(--gold-light); margin-top: 3px; font-size: 0.85rem;"></i> <span><strong>Subsidized Public Fees:</strong> €2,770–€3,770/yr at top French public universities (Sorbonne, Lyon, Aix-Marseille).</span></li>
            <li style="display: flex; gap: 8px; align-items: flex-start;"><i class="fas fa-check-circle" style="color: var(--gold-light); margin-top: 3px; font-size: 0.85rem;"></i> <span><strong>5-Year Schengen Visa:</strong> Indian Master's graduates qualify for a 5-year short-stay Schengen visa + 2-year APS / RECE stay-back authorization.</span></li>
          </ul>
        </div>
      `;

      scholarshipHtml = `
        <div style="font-size: 0.88rem; line-height: 1.6; color: rgba(255,255,255,0.9);">
          <div style="background: rgba(201,151,58,0.12); border-left: 4px solid var(--gold); padding: 12px; border-radius: 6px; margin-bottom: 14px;">
            <strong style="color: var(--gold-light); font-size: 0.72rem; text-transform: uppercase; display: block; margin-bottom: 4px;">France Funding Strategy:</strong>
            <span style="font-size: 1rem; font-weight: 800; color: var(--white);">CAF 40% Housing Aid + EIFFEL Scholarships</span>
          </div>
          <p style="margin: 0 0 10px; color: rgba(255,255,255,0.8); font-size: 0.82rem;">French government Caisse d'Allocations Familiales (CAF) covers up to 40% of accommodation rent for international students.</p>
          <ul style="list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 8px;">
            <li style="display: flex; gap: 8px; align-items: flex-start;"><i class="fas fa-home" style="color: var(--gold-light); margin-top: 3px; font-size: 0.85rem;"></i> <span><strong>CAF Housing Aid:</strong> Receive €150–€300 monthly direct rent reimbursement from the French government.</span></li>
            <li style="display: flex; gap: 8px; align-items: flex-start;"><i class="fas fa-award" style="color: var(--gold-light); margin-top: 3px; font-size: 0.85rem;"></i> <span><strong>Eiffel &amp; Charpak Grants:</strong> Pre-screened for prestigious French government scholarship programs.</span></li>
          </ul>
        </div>
      `;

      checklistHtml = `
        <div style="font-size: 0.88rem; line-height: 1.6; color: rgba(255,255,255,0.9);">
          <p style="margin: 0 0 12px; font-weight: 700; color: var(--gold-light); font-size: 0.82rem; text-transform: uppercase; letter-spacing: 0.03em;">France Admission &amp; Visa Steps:</p>
          <div style="display: flex; flex-direction: column; gap: 12px;">
            <div style="display: flex; gap: 10px; align-items: flex-start;">
              <span style="display: flex; align-items: center; justify-content: center; width: 22px; height: 22px; border-radius: 50%; background: rgba(201,151,58,0.2); color: var(--gold-light); font-size: 0.72rem; font-weight: 800; flex-shrink: 0; margin-top: 2px;">1</span>
              <div>
                <strong style="display: block; font-size: 0.82rem; color: var(--white);">University Application</strong>
                <span style="font-size: 0.76rem; color: rgba(255,255,255,0.5);">Shortlist top institutions (HEC Paris, Sorbonne, INSA Lyon, ESSEC) with English-taught options.</span>
              </div>
            </div>
            <div style="display: flex; gap: 10px; align-items: flex-start;">
              <span style="display: flex; align-items: center; justify-content: center; width: 22px; height: 22px; border-radius: 50%; background: rgba(201,151,58,0.2); color: var(--gold-light); font-size: 0.72rem; font-weight: 800; flex-shrink: 0; margin-top: 2px;">2</span>
              <div>
                <strong style="display: block; font-size: 0.82rem; color: var(--white);">Campus France Hyderabad Interview</strong>
                <span style="font-size: 0.76rem; color: rgba(255,255,255,0.5);">Complete Études en France registration and attend the mandatory Campus France academic interview at Alliance Française Hyderabad.</span>
              </div>
            </div>
            <div style="display: flex; gap: 10px; align-items: flex-start;">
              <span style="display: flex; align-items: center; justify-content: center; width: 22px; height: 22px; border-radius: 50%; background: rgba(201,151,58,0.2); color: var(--gold-light); font-size: 0.72rem; font-weight: 800; flex-shrink: 0; margin-top: 2px;">3</span>
              <div>
                <strong style="display: block; font-size: 0.82rem; color: var(--white);">Financial Proof &amp; Housing Reservation</strong>
                <span style="font-size: 0.76rem; color: rgba(255,255,255,0.5);">Demonstrate minimum €615/month living costs via education loan sanction and secure student housing confirmation.</span>
              </div>
            </div>
            <div style="display: flex; gap: 10px; align-items: flex-start;">
              <span style="display: flex; align-items: center; justify-content: center; width: 22px; height: 22px; border-radius: 50%; background: rgba(201,151,58,0.2); color: var(--gold-light); font-size: 0.72rem; font-weight: 800; flex-shrink: 0; margin-top: 2px;">4</span>
              <div>
                <strong style="display: block; font-size: 0.82rem; color: var(--white);">VFS Hyderabad Visa Biometrics</strong>
                <span style="font-size: 0.76rem; color: rgba(255,255,255,0.5);">Submit long-stay student visa application at VFS Hyderabad with Abbacy's 99% visa approval documentation.</span>
              </div>
            </div>
          </div>
        </div>
      `;
    } else { // Dubai & other destinations
      pathwayHtml = `
        <div style="font-size: 0.88rem; line-height: 1.6; color: rgba(255,255,255,0.9);">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px; background: rgba(255,255,255,0.04); padding: 8px 12px; border-radius: 6px;">
            <span>Next step:</span>
            <strong style="color: #4ADE80;">Free counsellor review</strong>
          </div>
          <p style="margin: 0 0 12px;">Matched course tier: <strong style="color: var(--gold-light);">${idealCourse}</strong></p>
          <ul style="list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 8px;">
            <li style="display: flex; gap: 8px; align-items: flex-start;"><i class="fas fa-check-circle" style="color: var(--gold-light); margin-top: 3px; font-size: 0.85rem;"></i> <span><strong>Target Country:</strong> Dubai Branch Campus pathway matched.</span></li>
            <li style="display: flex; gap: 8px; align-items: flex-start;"><i class="fas fa-check-circle" style="color: var(--gold-light); margin-top: 3px; font-size: 0.85rem;"></i> <span><strong>Study &amp; Work:</strong> Legally intern and work in top multi-national companies while studying.</span></li>
            <li style="display: flex; gap: 8px; align-items: flex-start;"><i class="fas fa-check-circle" style="color: var(--gold-light); margin-top: 3px; font-size: 0.85rem;"></i> <span><strong>Zero Tax Future:</strong> Secure corporate placements in 0% tax freezones post graduation.</span></li>
          </ul>
        </div>
      `;

      scholarshipHtml = `
        <div style="font-size: 0.88rem; line-height: 1.6; color: rgba(255,255,255,0.9);">
          <div style="background: rgba(201,151,58,0.12); border-left: 4px solid var(--gold); padding: 12px; border-radius: 6px; margin-bottom: 14px;">
            <strong style="color: var(--gold-light); font-size: 0.72rem; text-transform: uppercase; display: block; margin-bottom: 4px;">Dubai Funding Strategy:</strong>
            <span style="font-size: 1rem; font-weight: 800; color: var(--white);">Up to 30% Branch Campus Scholarship</span>
          </div>
          <p style="margin: 0 0 10px; color: rgba(255,255,255,0.8); font-size: 0.82rem;">Direct fee discounts pre-screened based on UG / Intermediate academic marks. Instantly applicable.</p>
          <ul style="list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 8px;">
            <li style="display: flex; gap: 8px; align-items: flex-start;"><i class="fas fa-money-bill-wave" style="color: var(--gold-light); margin-top: 3px; font-size: 0.85rem;"></i> <span><strong>Flexible Installments:</strong> Dubai branches offer low-cost monthly and trimester payment options.</span></li>
          </ul>
        </div>
      `;

      checklistHtml = `
        <div style="font-size: 0.88rem; line-height: 1.6; color: rgba(255,255,255,0.9);">
          <p style="margin: 0 0 12px; font-weight: 700; color: var(--gold-light); font-size: 0.82rem; text-transform: uppercase; letter-spacing: 0.03em;">Dubai Admissions &amp; Entry Permit Steps:</p>
          <div style="display: flex; flex-direction: column; gap: 12px;">
            <div style="display: flex; gap: 10px; align-items: flex-start;">
              <span style="display: flex; align-items: center; justify-content: center; width: 22px; height: 22px; border-radius: 50%; background: rgba(201,151,58,0.2); color: var(--gold-light); font-size: 0.72rem; font-weight: 800; flex-shrink: 0; margin-top: 2px;">1</span>
              <div>
                <strong style="display: block; font-size: 0.82rem; color: var(--white);">Branch Campus Selection</strong>
                <span style="font-size: 0.76rem; color: rgba(255,255,255,0.5);">Shortlist branch campuses in Dubai Knowledge Park or Dubai Silicon Oasis.</span>
              </div>
            </div>
            <div style="display: flex; gap: 10px; align-items: flex-start;">
              <span style="display: flex; align-items: center; justify-content: center; width: 22px; height: 22px; border-radius: 50%; background: rgba(201,151,58,0.2); color: var(--gold-light); font-size: 0.72rem; font-weight: 800; flex-shrink: 0; margin-top: 2px;">2</span>
              <div>
                <strong style="display: block; font-size: 0.82rem; color: var(--white);">Admissions &amp; MOI Submission</strong>
                <span style="font-size: 0.76rem; color: rgba(255,255,255,0.5);">${langStep} (Most Dubai campuses accept MOI waivers, making exams completely optional).</span>
              </div>
            </div>
            <div style="display: flex; gap: 10px; align-items: flex-start;">
              <span style="display: flex; align-items: center; justify-content: center; width: 22px; height: 22px; border-radius: 50%; background: rgba(201,151,58,0.2); color: var(--gold-light); font-size: 0.72rem; font-weight: 800; flex-shrink: 0; margin-top: 2px;">3</span>
              <div>
                <strong style="display: block; font-size: 0.82rem; color: var(--white);">Admissions Offer Acceptance</strong>
                <span style="font-size: 0.76rem; color: rgba(255,255,255,0.5);">Confirm branch campus offer letter to trigger university-sponsored 1-year student visa entry permit.</span>
              </div>
            </div>
            <div style="display: flex; gap: 10px; align-items: flex-start;">
              <span style="display: flex; align-items: center; justify-content: center; width: 22px; height: 22px; border-radius: 50%; background: rgba(201,151,58,0.2); color: var(--gold-light); font-size: 0.72rem; font-weight: 800; flex-shrink: 0; margin-top: 2px;">4</span>
              <div>
                <strong style="display: block; font-size: 0.82rem; color: var(--white);">Arrival, Medical &amp; Residency Card</strong>
                <span style="font-size: 0.76rem; color: rgba(255,255,255,0.5);">Travel to Dubai under entry permit, complete medical test, secure health insurance, and collect your Emirates ID card.</span>
              </div>
            </div>
          </div>
        </div>
      `;
    }

    // 4. Inject the compiled dynamic HTML contents into their tab containers
    const tab1 = document.getElementById('tab-pathway');
    const tab2 = document.getElementById('tab-scholarship');
    const tab3 = document.getElementById('tab-roadmap');
    if (tab1) tab1.innerHTML = pathwayHtml;
    if (tab2) tab2.innerHTML = scholarshipHtml;
    if (tab3) tab3.innerHTML = checklistHtml;
  }

  /* ── Form Capture & Submission to Sheets ── */
  function bindLeadForm() {
    if (!leadForm || leadForm.dataset.bound === '1') return;
    leadForm.dataset.bound = '1';
    leadForm.addEventListener('submit', function(e) {
      if (leadForm.dataset.submitting === 'true') {
        e.preventDefault();
        return;
      }
      e.preventDefault();

      // Refresh hidden UTM values from sessionStorage
      try {
        const UTM_PARAMS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'gclid', 'fbclid'];
        UTM_PARAMS.forEach(param => {
          const val = sessionStorage.getItem(param);
          if (val) {
            const fld = document.getElementById('elig_' + param);
            if (fld) fld.value = val;
          }
        });
      } catch(err) {
        console.warn('UTM gathering inside checker failed:', err);
      }

      // Collect data fields
      const formData = new FormData(leadForm);
      const contactData = Object.fromEntries(formData);
      
      if (!contactData.name.trim() || !contactData.phone.trim()) {
        showAbbacyToast('Please enter your name and phone number.');
        return;
      }
      if (!isValidPhone(contactData.phone)) {
        showAbbacyToast('Please enter a valid 10-digit phone number.');
        return;
      }

      // Lock form against concurrent double submissions
      leadForm.dataset.submitting = 'true';

      const submitBtn = document.getElementById('eligSubmitBtn');
      if (submitBtn) {
        submitBtn.innerHTML = 'Securing Profile &amp; Redirecting... <i class="fas fa-spinner fa-spin"></i>';
        submitBtn.disabled = true;
      }
      if (leadForm) leadForm.style.pointerEvents = 'none';

      // Merge selections into final submission payload
      const combinedPayload = {
        ...contactData,
        academic_background: answers[1] || 'Unknown',
        dream_destination: answers[2] || 'Unknown',
        funding_preference: answers[3] || 'Unknown',
        english_test_status: answers[4] || 'Unknown',
        source_page: window.location.pathname,
        page_title: document.title,
        timestamp: new Date().toISOString()
      };

      const cleanPhone = String(combinedPayload.phone || '').replace(/\D/g, '');

      try {
        sessionStorage.setItem('abbacy_last_lead', JSON.stringify(combinedPayload));
        if (cleanPhone) {
          sessionStorage.setItem('abbacy_thankyou_lead_' + cleanPhone, 'submitted');
          sessionStorage.setItem('abbacy_lead_submitted_' + cleanPhone, 'true');
        }
        if (combinedPayload.phone) {
          sessionStorage.setItem('abbacy_thankyou_lead_' + combinedPayload.phone, 'submitted');
          sessionStorage.setItem('abbacy_lead_submitted_' + combinedPayload.phone, 'true');
        }
      } catch(err) {}

      // Send to sheets via single transmission pipeline
      if (typeof submitToGoogleSheets === 'function') {
        submitToGoogleSheets(combinedPayload);
      } else {
        try {
          const payloadStr = JSON.stringify(combinedPayload);
          if (window.fetch) {
            fetch(SCRIPT_URL, {
              method: 'POST',
              headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
              body: payloadStr,
              keepalive: true
            }).catch(function() {});
          } else if (navigator.sendBeacon) {
            navigator.sendBeacon(SCRIPT_URL, new Blob([payloadStr], { type: 'text/plain;charset=UTF-8' }));
          }
        } catch(err) {}
      }

      // Store display state in sessionStorage (not in URL)
      try {
        sessionStorage.setItem('abbacy_lead_name', (combinedPayload.name || '').trim());
        sessionStorage.setItem('abbacy_lead_dest', (combinedPayload.dream_destination || 'General').trim());
      } catch (_) {}

      // Redirect with zero PII in query string
      const cleanParams = new URLSearchParams({
        destination: combinedPayload.dream_destination || 'General',
        source: 'eligibility-assessment'
      });

      const thankYouUrl = 'thank-you.html?' + cleanParams.toString();

      // Immediate redirect to ensure pixel fires without user navigation cancellation
      setTimeout(function() {
        window.location.href = thankYouUrl;
      }, 60);
    });
  }
  bindLeadForm();
})();

/* ── Back to Top Button ────────────────────────────────── */
const backToTop = document.getElementById('backToTop');
if (backToTop) {
  onWindowScroll((scrollY) => {
    backToTop.classList.toggle('visible', scrollY > 600);
  });

  backToTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

/* ── Sticky Mobile CTA ────────────────────────────────── */
const stickyMobileCta = document.getElementById('stickyMobileCta');
if (stickyMobileCta) {
  onWindowScroll((scrollY) => {
    // On mobile devices, reveal sticky CTA promptly once scrolled past initial fold (400px)
    const isPastThreshold = scrollY > 400;
    if (isPastThreshold && window.innerWidth <= 768) {
      stickyMobileCta.classList.add('visible');
    } else {
      stickyMobileCta.classList.remove('visible');
    }
  });
}

// Prevent sticky CTA and FABs from obscuring inputs when mobile keyboard opens across all pages
window.addEventListener('focusin', (e) => {
  if (['INPUT', 'SELECT', 'TEXTAREA'].includes(e.target.tagName)) {
    if (stickyMobileCta) stickyMobileCta.classList.add('hide-keyboard');
    document.body.classList.add('keyboard-open');
  }
});
window.addEventListener('focusout', (e) => {
  if (['INPUT', 'SELECT', 'TEXTAREA'].includes(e.target.tagName)) {
    if (stickyMobileCta) stickyMobileCta.classList.remove('hide-keyboard');
    document.body.classList.remove('keyboard-open');
  }
});

/* ── Universal Non-Blocking Toast Notification Helper ─── */
function showAbbacyToast(message) {
  let toast = document.getElementById('abbacyToast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'abbacyToast';
    toast.className = 'abbacy-toast';
    toast.setAttribute('role', 'status');
    toast.setAttribute('aria-live', 'polite');
    document.body.appendChild(toast);
  }
  toast.innerHTML = '<i class="fas fa-exclamation-circle" style="color:#F59E0B;"></i> <span>' + message + '</span>';
  toast.classList.add('show');
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => toast.classList.remove('show'), 4000);
}

/* ── Universal Phone Validation Helper ─────────────────── */
function isValidPhone(phone) {
  if (!phone) return false;
  const cleaned = phone.replace(/[\s\-\(\)\+]/g, '').replace(/^0+/, '');
  return /^(91)?[6-9]\d{9}$/.test(cleaned) || (cleaned.length >= 7 && cleaned.length <= 15 && /^\d+$/.test(cleaned));
}

/* ── Universal Form Error & Feedback Helpers ───────────── */
function markFormFieldError(field, msg) {
  if (!field) return;
  field.style.borderColor = '#DC2626';
  field.style.boxShadow = '0 0 0 3px rgba(220, 38, 38, 0.15)';
  const err = document.createElement('p');
  err.className = 'field-err';
  err.style.cssText = 'color:#DC2626;font-size:0.78rem;margin-top:4px;font-weight:600;display:flex;align-items:center;gap:4px;';
  err.innerHTML = '<i class="fas fa-exclamation-circle"></i> ' + msg;
  field.parentNode.appendChild(err);
}

function clearFormErrors(form) {
  const container = form || document;
  container.querySelectorAll('.field-err').forEach(e => e.remove());
  container.querySelectorAll('.finput, input, select, textarea').forEach(f => {
    f.style.borderColor = '';
    f.style.boxShadow = '';
  });
}

function validateUniversalForm(form) {
  clearFormErrors(form);
  let valid = true;
  let firstInvalid = null;

  const nameInput = form.querySelector('[name="name"]') || form.querySelector('#name');
  const emailInput = form.querySelector('[name="email"]') || form.querySelector('#email');
  const phoneInput = form.querySelector('[name="phone"]') || form.querySelector('#phone');

  if (nameInput) {
    if (!nameInput.value.trim()) {
      markFormFieldError(nameInput, 'Full Name is required');
      valid = false;
      if (!firstInvalid) firstInvalid = nameInput;
    }
  }

  if (emailInput && (emailInput.hasAttribute('required') || emailInput.value.trim())) {
    const val = emailInput.value.trim();
    if (!val) {
      markFormFieldError(emailInput, 'Email Address is required');
      valid = false;
      if (!firstInvalid) firstInvalid = emailInput;
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
      markFormFieldError(emailInput, 'Enter a valid email address');
      valid = false;
      if (!firstInvalid) firstInvalid = emailInput;
    }
  }

  if (phoneInput) {
    const val = phoneInput.value.trim();
    if (!val) {
      markFormFieldError(phoneInput, 'Mobile / WhatsApp Number is required');
      valid = false;
      if (!firstInvalid) firstInvalid = phoneInput;
    } else if (!isValidPhone(val)) {
      markFormFieldError(phoneInput, 'Enter a valid 10-digit mobile number');
      valid = false;
      if (!firstInvalid) firstInvalid = phoneInput;
    }
  }

  if (firstInvalid) {
    firstInvalid.focus();
    firstInvalid.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  return valid;
}

function showUniversalFormMsg(form, type, text) {
  let msgEl = form.parentNode.querySelector('.form-msg') ||
              form.querySelector('.form-msg') ||
              document.getElementById('formMsg');
  
  if (!msgEl) {
    msgEl = document.createElement('div');
    msgEl.className = 'form-msg';
    form.parentNode.insertBefore(msgEl, form);
  }

  msgEl.className = 'form-msg ' + type;
  msgEl.innerHTML = text;
  msgEl.style.display = 'block';
  msgEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  
  if (type !== 'success') {
    setTimeout(() => {
      msgEl.style.display = 'none';
      msgEl.textContent = '';
    }, 8000);
  }
}

/* ── Universal Lead & Contact Form Submission Engine ──── */
function attachUniversalFormHandler(form) {
  if (!form || form.dataset.attachedUniversal === 'true') return;
  form.dataset.attachedUniversal = 'true';

  form.addEventListener('submit', function(e) {
    // Atomic debounce lock: prevent concurrent / rapid-fire submissions
    if (form.dataset.submitting === 'true') {
      e.preventDefault();
      return;
    }
    e.preventDefault();

    // Populate UTM fields before reading FormData
    populateHiddenUtmFields();

    if (!validateUniversalForm(form)) return;

    form.dataset.submitting = 'true';

    const submitBtn = form.querySelector('button[type="submit"]') || form.querySelector('.lp-submit-btn');

    if (submitBtn) {
      submitBtn.innerHTML = 'Securing Offer &amp; Redirecting... <i class="fas fa-spinner fa-spin"></i>';
      submitBtn.disabled = true;
    }

    // Freeze form interaction to prevent accidental double-submission or navigation disruption
    form.style.pointerEvents = 'none';

    const payload = Object.fromEntries(new FormData(form));
    
    // Ensure all critical fields are captured
    const nameVal = (form.querySelector('[name="name"]') || form.querySelector('#name') || {}).value || payload.name || '';
    const phoneVal = (form.querySelector('[name="phone"]') || form.querySelector('#phone') || {}).value || payload.phone || '';
    const emailVal = (form.querySelector('[name="email"]') || form.querySelector('#email') || {}).value || payload.email || '';
    const courseVal = (form.querySelector('[name="course"]') || form.querySelector('#course') || {}).value || payload.course || '';
    const destVal = (form.querySelector('[name="destination"]') || form.querySelector('#destination') || {}).value || payload.destination || '';

    payload.name = nameVal.trim();
    payload.phone = phoneVal.trim();
    payload.email = emailVal.trim();
    payload.course = courseVal || ('Enquiry: ' + (document.title.split('|')[0].trim() || window.location.pathname));
    payload.destination = destVal || document.title.split('|')[0].replace('Study in', '').trim();
    payload.source_page = window.location.pathname;
    payload.page_title = document.title;
    payload.timestamp = new Date().toISOString();

    const cleanPhone = String(payload.phone || '').replace(/\D/g, '');

    // Offline & resilience backup
    try {
      sessionStorage.setItem('abbacy_last_lead', JSON.stringify(payload));
      if (cleanPhone) {
        sessionStorage.setItem('abbacy_thankyou_lead_' + cleanPhone, 'submitted');
        sessionStorage.setItem('abbacy_lead_submitted_' + cleanPhone, 'true');
      }
      if (payload.phone) {
        sessionStorage.setItem('abbacy_thankyou_lead_' + payload.phone, 'submitted');
        sessionStorage.setItem('abbacy_lead_submitted_' + payload.phone, 'true');
      }
    } catch(err) {}

    // Transmit directly to Google Apps Script endpoint via single network request
    submitToGoogleSheets(payload);

    // Store display state in sessionStorage (not in URL)
    try {
      sessionStorage.setItem('abbacy_lead_name', (payload.name || '').trim());
      sessionStorage.setItem('abbacy_lead_dest', (payload.destination || 'General').trim());
    } catch (_) {}

    // Redirect with zero PII in query string
    const cleanParams = new URLSearchParams({
      destination: payload.destination || 'General',
      source: payload.source_page || window.location.pathname
    });
    ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'gclid', 'fbclid'].forEach(function(k) {
      if (payload[k]) cleanParams.set(k, payload[k]);
    });

    const thankYouUrl = 'thank-you.html?' + cleanParams.toString();

    // generate_lead is sent once from thank-you.html, so it is not fired here (avoids double counting)

    // REDIRECT IMMEDIATELY (no 2.5s delay) to guarantee conversion capture on thank-you page
    setTimeout(function() {
      window.location.href = thankYouUrl;
    }, 60);
  });
}

// Bind all candidate forms across the DOM
document.addEventListener('DOMContentLoaded', () => {
  const formsToBind = document.querySelectorAll('#contactForm, #leadForm, #heroForm, .lead-card form, .lp-form-box form, .lead-form');
  formsToBind.forEach(attachUniversalFormHandler);
});
// Immediate bind in case DOM is already loaded
const immediateForms = document.querySelectorAll('#contactForm, #leadForm, #heroForm, .lead-card form, .lp-form-box form, .lead-form');
immediateForms.forEach(attachUniversalFormHandler);

/* ── Google Sheets Integration ─────────────────────────── */
/*
 * HOW TO CONNECT TO GOOGLE SHEETS:
 * 1. Create a Google Sheet with columns:
 *    Name | Email | Phone | Destination | Course | Message | Timestamp
 * 2. Go to Extensions > Apps Script and paste this code:
 *
 *    function doPost(e) {
 *      try {
 *        var s = SpreadsheetApp.getActiveSheet();
 *        var d = JSON.parse(e.postData.contents);
 *        s.appendRow([d.name||'', d.email||'', d.phone||'',
 *          d.destination||'', d.course||'', d.message||'', new Date()]);
 *        return ContentService
 *          .createTextOutput(JSON.stringify({result:'success'}))
 *          .setMimeType(ContentService.MimeType.JSON);
 *      } catch(err) {
 *        return ContentService
 *          .createTextOutput(JSON.stringify({result:'error'}))
 *          .setMimeType(ContentService.MimeType.JSON);
 *      }
 *    }
 *
 * 3. Deploy > New Deployment > Web App
 *    Execute as: Me | Who has access: Anyone
 * 4. Copy the deployment URL and paste it below as SCRIPT_URL
 */

const SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbxvdUdZJDAIbYjM1OaZF96iTb5oh81VK5Z6TWtS9eNxSVWYm6nwPkOK5N0Be_56ga6c/exec';

// Earlier versions kept every submitted lead (name, phone, email) in the visitor's browser; clear those copies.
try { localStorage.removeItem('abbacy_leads_db'); localStorage.removeItem('abbacy_calculator_leads'); } catch (_) {}

/* Fill the sheet's columns the same way for every form (contact, eligibility quiz, loan calculator):
   page/page_title feed the "Page" columns, quiz answers land in Destination/Course/Message,
   form_type says which form it was, and UTMs come from the session when the form had no hidden fields. */
function normaliseLeadPayload(data) {
  const d = Object.assign({}, data);
  const path = window.location.pathname;
  d.page = d.page || d.source_page || path;
  d.source_page = d.source_page || d.page;
  d.page_title = d.page_title || document.title;
  if (!d.form_type) {
    d.form_type = d.dream_destination ? 'eligibility_quiz'
      : /Calculator Lead/.test(d.message || '') ? 'loan_calculator'
      : 'enquiry_form';
  }
  if (d.dream_destination) {
    if (!d.destination) d.destination = d.dream_destination;
    if (!d.course && d.academic_background) d.course = d.academic_background;
    const quiz = 'Eligibility quiz: background ' + (d.academic_background || 'Unknown') +
      '; funding ' + (d.funding_preference || 'Unknown') +
      '; English test ' + (d.english_test_status || 'Unknown');
    d.message = d.message ? d.message + ' | ' + quiz : quiz;
  }
  try {
    UTM_PARAMS.forEach(function (k) {
      if (!d[k]) { const v = sessionStorage.getItem(k); if (v) d[k] = v; }
    });
  } catch (_) {}
  return d;
}

function submitToGoogleSheets(data) {
  try {
    data = normaliseLeadPayload(data);
    const cleanPhone = String(data.phone || '').replace(/\D/g, '');
    const dedupeKey = 'abbacy_sub_' + (cleanPhone || (data.email ? String(data.email).toLowerCase() : 'lead_' + Date.now()));

    // Client-side deduplication guard: prevent duplicate submission within 10 minutes
    const lastSubmitTime = sessionStorage.getItem(dedupeKey);
    const now = Date.now();
    if (lastSubmitTime && (now - parseInt(lastSubmitTime, 10)) < 600000) {
      console.warn('Duplicate Google Sheet submission prevented for:', cleanPhone || data.email);
      return false;
    }

    try {
      sessionStorage.setItem(dedupeKey, String(now));
      if (cleanPhone) {
        sessionStorage.setItem('abbacy_thankyou_lead_' + cleanPhone, 'submitted');
        sessionStorage.setItem('abbacy_lead_submitted_' + cleanPhone, 'true');
      }
      if (data.phone) {
        sessionStorage.setItem('abbacy_thankyou_lead_' + data.phone, 'submitted');
        sessionStorage.setItem('abbacy_lead_submitted_' + data.phone, 'true');
      }
    } catch (storageErr) {}

    const dataStr = JSON.stringify(data);
    let sent = false;

    // 1. Fetch with keepalive: true for modern browsers (guarantees delivery across page navigation)
    if (window.fetch) {
      try {
        fetch(SCRIPT_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
          body: dataStr,
          keepalive: true
        }).catch(err => {
          console.warn('Background Google Sheet submission error:', err);
        });
        sent = true;
      } catch (fetchErr) {
        console.warn('Fetch keepalive initialization failed, falling back to sendBeacon:', fetchErr);
      }
    }

    // 2. Only if fetch was unavailable or threw synchronous initialization error, use sendBeacon
    if (!sent && navigator.sendBeacon) {
      try {
        const blob = new Blob([dataStr], { type: 'text/plain;charset=UTF-8' });
        navigator.sendBeacon(SCRIPT_URL, blob);
        sent = true;
      } catch (beaconErr) {
        console.warn('sendBeacon fallback notice:', beaconErr);
      }
    }

    return sent;
  } catch (err) {
    console.error('Failed to initiate background submission:', err);
    return false;
  }
}

/* ── UTM & Paid Ads Conversion Attribution Tracker ──────── */
const UTM_PARAMS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'gclid', 'fbclid'];

function captureUtmParameters() {
  try {
    const urlParams = new URLSearchParams(window.location.search);
    
    // 1. Check if any UTM parameter is in the current URL query string and store in session
    UTM_PARAMS.forEach(param => {
      const val = urlParams.get(param);
      if (val) {
        sessionStorage.setItem(param, val);
      }
    });
    
    // 2. Automatically populate form hidden fields
    populateHiddenUtmFields();
  } catch (err) {
    console.error('UTM capture failed:', err);
  }
}

function populateHiddenUtmFields() {
  try {
    UTM_PARAMS.forEach(param => {
      const val = sessionStorage.getItem(param);
      if (val) {
        // For Hero form
        const heroField = document.getElementById('hero_' + param);
        if (heroField) {
          heroField.value = val;
        }
        // For Contact form
        const contactField = document.getElementById('contact_' + param);
        if (contactField) {
          contactField.value = val;
        }
        // For Landing Page form
        const lpField = document.getElementById('lp_' + param);
        if (lpField) {
          lpField.value = val;
        }
        // Universal fallback for any hidden field with matching name
        document.querySelectorAll('input[name="' + param + '"]').forEach(fld => {
          if (!fld.value) fld.value = val;
        });
      }
    });
  } catch (err) {
    console.error('Populating UTM hidden fields failed:', err);
  }
}

// Automatically capture and populate on load
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', captureUtmParameters);
} else {
  captureUtmParameters();
}

/* ── Page Scroll Progress Bar ──────────────────────────── */
(function() {
  const progressBar = document.createElement('div');
  progressBar.className = 'scroll-progress-bar';
  document.body.appendChild(progressBar);

  onWindowScroll((scrollY) => {
    const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    const scrolled = height > 0 ? (scrollY / height) * 100 : 0;
    progressBar.style.width = scrolled + '%';
  });
})();

/* ── Interactive Input Fields Feedback ──────────────────── */
function initInteractiveInputFeedback() {
  document.querySelectorAll('.finput, .qform input, .qform select, input.calc-input').forEach(input => {
    if (input.dataset.feedbackBound === 'true') return;
    input.dataset.feedbackBound = 'true';

    input.addEventListener('blur', () => {
      if (input.required) {
        if (!input.value.trim()) {
          input.style.borderColor = 'var(--red)';
        } else {
          if (input.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value)) {
            input.style.borderColor = 'var(--red)';
          } else if (input.type === 'tel' && !isValidPhone(input.value)) {
            input.style.borderColor = 'var(--red)';
          } else {
            input.style.borderColor = 'var(--green)';
          }
        }
      }
    });

    input.addEventListener('input', () => {
      if (input.style.borderColor === 'var(--red)' || input.style.borderColor === 'rgb(220, 38, 38)') {
        if (input.value.trim()) {
          if (input.type === 'email' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value)) {
            input.style.borderColor = '';
          } else if (input.type === 'tel' && isValidPhone(input.value)) {
            input.style.borderColor = '';
          } else if (input.type !== 'email' && input.type !== 'tel') {
            input.style.borderColor = '';
          }
        }
      }
    });
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initInteractiveInputFeedback);
} else {
  initInteractiveInputFeedback();
}
/* ── Staggered Scroll Reveal System ───────────────────────── */
(function() {
  document.addEventListener('DOMContentLoaded', () => {
    const revealElements = document.querySelectorAll('.reveal-on-scroll');
    if (!revealElements.length) return;

    const observerOptions = {
      root: null,
      rootMargin: '0px 0px -8% 0px',
      threshold: 0.05
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
          observer.unobserve(entry.target);
        }
      });
    }, observerOptions);

    revealElements.forEach(el => observer.observe(el));
  });
})();

/* ─── 3D ROTATING INTERACTIVE GLOBE ───────────────────────── */
(function() {
  const canvas = document.getElementById('globeCanvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  const overlayCard = document.getElementById('globeOverlayCard');
  const overlayFlag = document.getElementById('overlayFlag');
  const overlayTitle = document.getElementById('overlayTitle');
  const overlayDesc = document.getElementById('overlayDesc');
  const closeOverlay = document.getElementById('closeOverlay');
  const legendTags = document.querySelectorAll('.legend-tag');

  const destinations = {
    USA: { lat: 39.8283, lon: -98.5795, name: 'USA', flag: 'https://flagcdn.com/w40/us.png', desc: 'USA: Top destination for MS & MBA. STEM graduates enjoy a 3-year OPT work permit, high-paying jobs, and generous university scholarships.' },
    UK: { lat: 55.3781, lon: -3.4360, name: 'United Kingdom', flag: 'https://flagcdn.com/w40/gb.png', desc: 'UK: Fast-track 1-year Masters, 2-year Graduate Route work visa, and numerous options to study without IELTS. Excellent global repute.' },
    Canada: { lat: 56.1304, lon: -106.3468, name: 'Canada', flag: 'https://flagcdn.com/w40/ca.png', desc: 'Canada: Popular destination offering up to 3 years PGWP (work permit) and clear pathways to Permanent Residency (PR). High standard of living.' },
    Australia: { lat: -25.2744, lon: 133.7751, name: 'Australia', flag: 'https://flagcdn.com/w40/au.png', desc: 'Australia: Study at world-famous Group of Eight (Go8) universities with up to 4 years post-study work rights. Sun-kissed cities.' },
    Germany: { lat: 51.1657, lon: 10.4515, name: 'Germany', flag: 'https://flagcdn.com/w40/de.png', desc: 'Germany: Access €0 tuition public universities and live in Europe’s economic powerhouse. 18-month stayback job-search visa.' },
    Europe: { lat: 51.1657, lon: 10.4515, name: 'Germany', flag: 'https://flagcdn.com/w40/de.png', desc: 'Germany: Access €0 tuition public universities and live in Europe’s economic powerhouse. 18-month stayback job-search visa.' },
    France: { lat: 46.2276, lon: 2.2137, name: 'France', flag: 'https://flagcdn.com/w40/fr.png', desc: 'France: Subsidized public university tuition (€2,770–€3,770/yr), elite Grandes Écoles, CAF 40% housing aid, and 5-year post-study Schengen visa for Indian Master\'s graduates.' },
    Dubai: { lat: 23.4241, lon: 53.8478, name: 'Dubai', flag: 'https://flagcdn.com/w40/ae.png', desc: 'Dubai: Study at renowned branch campuses close to home. 100% tax-free employment, fast visa approvals, and vibrant lifestyle.' },
    Ireland: { lat: 53.1424, lon: -7.6921, name: 'Ireland', flag: 'https://flagcdn.com/w40/ie.png', desc: 'Ireland: Europe’s Silicon Docks. 1-year Masters, 2-year Stamp 1G stay-back visa, and direct tech employment pathways in Dublin.' },
    Malaysia: { lat: 3.1390, lon: 101.6869, name: 'Malaysia', flag: 'https://flagcdn.com/w40/my.png', desc: 'Malaysia: Highly affordable tuition, low living costs, and branch campuses of top UK/Australian universities. Safe & multicultural.' },
    Singapore: { lat: 1.3521, lon: 103.8198, name: 'Singapore', flag: 'https://flagcdn.com/w40/sg.png', desc: 'Singapore: Asia’s premier financial hub. Home to world-class universities like NUS & NTU, and exceptional global career opportunities.' },
    NewZealand: { lat: -40.9006, lon: 174.8860, name: 'New Zealand', flag: 'https://flagcdn.com/w40/nz.png', desc: 'New Zealand: Excellent work rights, up to 3 years post-study work visa, and pristine quality of life. Highly welcoming to students.' },
    SouthKorea: { lat: 35.9078, lon: 127.7669, name: 'South Korea', flag: 'https://flagcdn.com/w40/kr.png', desc: 'South Korea: Global leader in tech and innovation. Affordable tuition, extensive scholarships, and booming employment opportunities.' },
    China: { lat: 35.8617, lon: 104.1954, name: 'China', flag: 'https://flagcdn.com/w40/cn.png', desc: 'China: Highly affordable medicine (MBBS) & engineering programs. World-class infrastructure and growing global influence.' }
  };
  const origin = { lat: 17.4016, lon: 78.4865, name: 'Himayatnagar, Hyderabad' };

  // Generate uniform sphere mesh coordinates
  const spherePoints = [];
  for (let lat = -80; lat <= 80; lat += 5.5) {
    for (let lon = -180; lon <= 180; lon += 6.5) {
      spherePoints.push({ phi: lat * Math.PI / 180, theta: lon * Math.PI / 180 });
    }
  }

  // landPoints loop removed

  let width, height, R, cx, cy;
  const dpr = window.devicePixelRatio || 1;
  let initialized = false;

  function resize() {
    width = canvas.offsetWidth;
    height = canvas.offsetHeight;
    if (width > 0 && height > 0) {
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.scale(dpr, dpr);
      R = Math.min(width, height) * 0.47;
      cx = width / 2;
      cy = height / 2 - 10;
      initialized = true;
    }
  }
  resize();

  let rotationX = -0.3, rotationY = -4.25, autoRotateSpeed = 0.002, isDragging = false;
  let startMouseX = 0, startMouseY = 0, startRotationY = 0, startRotationX = 0;
  let targetRotationY = null, targetRotationX = -0.3, activeDestKey = null;
  let vx = 0, vy = 0, mouseX = -999, mouseY = -999;

  const connections = Object.keys(destinations).map(key => ({
    key, dest: destinations[key], t: Math.random(), speed: 0.004 + Math.random() * 0.003
  }));

  function latLonToXYZ(lat, lon, radius) {
    const phi = lat * Math.PI / 180, theta = (lon + 180) * Math.PI / 180;
    return { x: -radius * Math.cos(phi) * Math.sin(theta), y: radius * Math.sin(phi), z: radius * Math.cos(phi) * Math.cos(theta) };
  }

  function project(p, rotX, rotY) {
    const x1 = p.x * Math.cos(rotY) - p.z * Math.sin(rotY);
    const z1 = p.x * Math.sin(rotY) + p.z * Math.cos(rotY);
    const y2 = p.y * Math.cos(rotX) - z1 * Math.sin(rotX);
    const z2 = p.y * Math.sin(rotX) + z1 * Math.cos(rotX);
    return { x: cx + x1, y: cy - y2, z: z2 };
  }

  function generatePath(pt1, pt2, R, numSegments = 40) {
    const p1 = latLonToXYZ(pt1.lat, pt1.lon, R), p2 = latLonToXYZ(pt2.lat, pt2.lon, R);
    const midX = (p1.x + p2.x) / 2, midY = (p1.y + p2.y) / 2, midZ = (p1.z + p2.z) / 2;
    const len = Math.sqrt(midX**2 + midY**2 + midZ**2), elev = R * 1.32;
    const ctrl = { x: (midX/len)*elev, y: (midY/len)*elev, z: (midZ/len)*elev };
    const path = [];
    for (let i = 0; i <= numSegments; i++) {
      const t = i / numSegments, mt = 1 - t;
      path.push({ x: mt**2*p1.x + 2*mt*t*ctrl.x + t**2*p2.x, y: mt**2*p1.y + 2*mt*t*ctrl.y + t**2*p2.y, z: mt**2*p1.z + 2*mt*t*ctrl.z + t**2*p2.z });
    }
    return path;
  }

  function selectDestination(key) {
    activeDestKey = key;
    legendTags.forEach(tag => tag.classList.toggle('active', tag.getAttribute('data-dest') === key));
    
    const dest = destinations[key];
    if (!dest) return;
    
    const theta = (dest.lon + 180) * Math.PI / 180;
    const phi = dest.lat * Math.PI / 180;
    targetRotationY = -theta + Math.PI/12; 
    targetRotationX = Math.max(-0.3, Math.min(0.5, -phi));

    overlayFlag.src = dest.flag;
    overlayFlag.alt = dest.name + ' Flag';
    overlayTitle.textContent = dest.name;
    overlayDesc.textContent = dest.desc;
    overlayCard.classList.add('active');
  }

  // Interactivity Dragging
  canvas.addEventListener('mousedown', e => {
    isDragging = true;
    startMouseX = e.clientX;
    startMouseY = e.clientY;
    startRotationY = rotationY;
    startRotationX = rotationX;
    vx = 0;
    vy = 0;
    targetRotationY = null;
    canvas.style.cursor = 'grabbing';
  });

  window.addEventListener('mousemove', e => {
    // Coordinate tracking for hover highlights
    const rect = canvas.getBoundingClientRect();
    mouseX = e.clientX - rect.left;
    mouseY = e.clientY - rect.top;

    if (!isDragging) return;
    const dx = e.clientX - startMouseX;
    const dy = e.clientY - startMouseY;
    
    const newRotY = startRotationY - dx * 0.005;
    const newRotX = Math.max(-0.6, Math.min(0.6, startRotationX + dy * 0.005));
    
    vx = newRotY - rotationY;
    vy = newRotX - rotationX;
    
    rotationY = newRotY;
    rotationX = newRotX;
  });

  canvas.addEventListener('mouseleave', () => {
    mouseX = -999;
    mouseY = -999;
  });

  window.addEventListener('mouseup', () => {
    if (isDragging) {
      isDragging = false;
      canvas.style.cursor = 'grab';
    }
  });

  canvas.addEventListener('touchstart', e => {
    if (e.touches.length !== 1) return;
    isDragging = true;
    startMouseX = e.touches[0].clientX;
    startMouseY = e.touches[0].clientY;
    startRotationY = rotationY;
    startRotationX = rotationX;
    vx = 0;
    vy = 0;
    targetRotationY = null;
  }, { passive: true });

  window.addEventListener('touchmove', e => {
    if (e.touches.length !== 1) return;
    
    const rect = canvas.getBoundingClientRect();
    mouseX = e.touches[0].clientX - rect.left;
    mouseY = e.touches[0].clientY - rect.top;

    if (!isDragging) return;
    const dx = e.touches[0].clientX - startMouseX;
    const dy = e.touches[0].clientY - startMouseY;
    
    const newRotY = startRotationY - dx * 0.006;
    const newRotX = Math.max(-0.6, Math.min(0.6, startRotationX + dy * 0.006));
    
    vx = newRotY - rotationY;
    vy = newRotX - rotationX;
    
    rotationY = newRotY;
    rotationX = newRotX;
  }, { passive: true });

  window.addEventListener('touchend', () => {
    isDragging = false;
    mouseX = -999;
    mouseY = -999;
  });

  // Clicking nodes on Canvas
  canvas.addEventListener('click', e => {
    if (Math.abs(e.clientX - startMouseX) > 5 || Math.abs(e.clientY - startMouseY) > 5) return;
    const rect = canvas.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;

    let clickedDest = null;
    let minDist = 20;

    Object.keys(destinations).forEach(key => {
      const dest = destinations[key];
      const xyz = latLonToXYZ(dest.lat, dest.lon, R);
      const proj = project(xyz, rotationX, rotationY);
      if (proj.z > 0) {
        const dist = Math.hypot(clickX - proj.x, clickY - proj.y);
        if (dist < minDist) {
          minDist = dist;
          clickedDest = key;
        }
      }
    });

    if (clickedDest) {
      selectDestination(clickedDest);
    }
  });

  // Legend Clicking
  legendTags.forEach(tag => {
    tag.addEventListener('click', e => {
      e.preventDefault();
      const destKey = tag.getAttribute('data-dest');
      selectDestination(destKey);
    });
  });

  // Close Overlay
  if (closeOverlay) {
    closeOverlay.addEventListener('click', e => {
      e.stopPropagation();
      overlayCard.classList.remove('active');
      activeDestKey = null;
      legendTags.forEach(tag => tag.classList.remove('active'));
      targetRotationY = null;
    });
  }

  // Pause rendering when canvas is off-screen (Mobile INP & Battery optimization)
  let isGlobeVisible = true;
  let isGlobeAnimating = true;
  if ('IntersectionObserver' in window) {
    const globeObserver = new IntersectionObserver(entries => {
      isGlobeVisible = entries[0].isIntersecting;
      if (isGlobeVisible && !isGlobeAnimating) {
        isGlobeAnimating = true;
        requestAnimationFrame(animate);
      }
    }, { threshold: 0.05 });
    globeObserver.observe(canvas);
  }

  // Animation Loop
  function animate() {
    if (!isGlobeVisible) {
      isGlobeAnimating = false;
      return;
    }
    isGlobeAnimating = true;

    if (!initialized) {
      resize();
      if (!initialized) {
        requestAnimationFrame(animate);
        return;
      }
    }

    ctx.clearRect(0, 0, width, height);

    // Auto rotate & targeting interpolation
    if (!isDragging) {
      if (targetRotationY !== null) {
        let diffY = targetRotationY - rotationY;
        diffY = Math.atan2(Math.sin(diffY), Math.cos(diffY));
        rotationY += diffY * 0.05;
        let diffX = targetRotationX - rotationX;
        rotationX += diffX * 0.05;
        vx = 0;
        vy = 0;
      } else {
        // Dragging inertia
        rotationY += vx;
        rotationX += vy;
        vx *= 0.94;
        vy *= 0.94;

        // Auto spin blends back in as inertia dies down
        const inertiaAmt = Math.abs(vx) * 20;
        rotationY += autoRotateSpeed * Math.max(0, 1 - inertiaAmt);
        rotationX += (0.25 - rotationX) * 0.01; 
      }
    }

    // 0.5. Draw Outer Atmospheric Halo Glow
    const haloGrad = ctx.createRadialGradient(cx, cy, R - 10, cx, cy, R + 25);
    haloGrad.addColorStop(0, 'rgba(6, 182, 212, 0.15)');
    haloGrad.addColorStop(0.5, 'rgba(6, 182, 212, 0.06)');
    haloGrad.addColorStop(1, 'rgba(6, 182, 212, 0)');
    ctx.fillStyle = haloGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, R + 25, 0, Math.PI * 2);
    ctx.fill();

    // 1. Draw Globe Shader background
    const grad = ctx.createRadialGradient(cx - R/3, cy - R/3, R/10, cx, cy, R);
    grad.addColorStop(0, 'rgba(27, 58, 92, 0.45)');
    grad.addColorStop(0.6, 'rgba(10, 25, 47, 0.75)');
    grad.addColorStop(1, 'rgba(5, 19, 34, 0.95)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.07)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // 1.5. Draw Rotating Graticule Grid (faint wireframe lines)
    ctx.lineWidth = 0.8;
    ctx.strokeStyle = 'rgba(100, 210, 255, 0.07)';
    
    // Latitude grid lines
    for (let lat = -60; lat <= 60; lat += 30) {
      ctx.beginPath();
      let first = true;
      for (let lon = -180; lon <= 180; lon += 6) {
        const xyz = latLonToXYZ(lat, lon, R);
        const proj = project(xyz, rotationX, rotationY);
        if (proj.z > 0) {
          if (first) {
            ctx.moveTo(proj.x, proj.y);
            first = false;
          } else {
            ctx.lineTo(proj.x, proj.y);
          }
        } else {
          first = true;
        }
      }
      ctx.stroke();
    }
    
    // Longitude grid lines
    for (let lon = -180; lon < 180; lon += 30) {
      ctx.beginPath();
      let first = true;
      for (let lat = -80; lat <= 80; lat += 6) {
        const xyz = latLonToXYZ(lat, lon, R);
        const proj = project(xyz, rotationX, rotationY);
        if (proj.z > 0) {
          if (first) {
            ctx.moveTo(proj.x, proj.y);
            first = false;
          } else {
            ctx.lineTo(proj.x, proj.y);
          }
        } else {
          first = true;
        }
      }
      ctx.stroke();
    }

    // 2. Draw uniform sphere mesh dots (adds a high-tech glowing mesh structure across the entire sphere)
    spherePoints.forEach(p => {
      const theta = p.theta;
      const phi = p.phi;
      const xyz = {
        x: -R * Math.cos(phi) * Math.sin(theta + Math.PI),
        y: R * Math.sin(phi),
        z: R * Math.cos(phi) * Math.cos(theta + Math.PI)
      };
      const proj = project(xyz, rotationX, rotationY);
      if (proj.z > 0) {
        ctx.fillStyle = 'rgba(100, 215, 255, 0.28)'; // increased opacity for front mesh visibility
        ctx.beginPath();
        ctx.arc(proj.x, proj.y, 1.1, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = 'rgba(100, 215, 255, 0.08)'; // increased opacity for back mesh visibility
        ctx.beginPath();
        ctx.arc(proj.x, proj.y, 0.7, 0, Math.PI * 2);
        ctx.fill();
      }
    });

    // 2.5. Draw Specular Gloss & Shadow Overlay (adds 3D spherical depth)
    const glassGrad = ctx.createRadialGradient(cx - R/3, cy - R/3, R/10, cx, cy, R);
    glassGrad.addColorStop(0, 'rgba(255, 255, 255, 0.12)');
    glassGrad.addColorStop(0.5, 'rgba(255, 255, 255, 0)');
    glassGrad.addColorStop(0.8, 'rgba(0, 0, 0, 0)');
    glassGrad.addColorStop(1, 'rgba(0, 0, 0, 0.45)');
    ctx.fillStyle = glassGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.fill();

    // Project origin (Hyderabad)
    const originXYZ = latLonToXYZ(origin.lat, origin.lon, R);
    const projOrigin = project(originXYZ, rotationX, rotationY);

    // 3. Draw connection routes
    connections.forEach(conn => {
      const isActive = (conn.key === activeDestKey);
      const path = generatePath(origin, conn.dest, R, 40);

      ctx.lineWidth = isActive ? 2.25 : 1.0;
      ctx.lineCap = 'round';

      const baseColor = isActive ? '201, 151, 58' : '6, 182, 212'; 

      for (let i = 0; i < path.length - 1; i++) {
        const p1 = project(path[i], rotationX, rotationY);
        const p2 = project(path[i+1], rotationX, rotationY);

        const avgZ = (p1.z + p2.z) / 2;
        if (avgZ > 0) {
          if (isActive) {
            ctx.shadowColor = 'rgba(201, 151, 58, 0.8)';
            ctx.shadowBlur = 6;
          }
          ctx.strokeStyle = `rgba(${baseColor}, ${isActive ? 0.9 : 0.4})`;
          ctx.beginPath();
          ctx.moveTo(p1.x, p1.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.stroke();
          if (isActive) {
            ctx.shadowBlur = 0;
            ctx.shadowColor = 'transparent';
          }
        } else {
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
          ctx.beginPath();
          ctx.moveTo(p1.x, p1.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.stroke();
        }
      }

      // Draw particle
      conn.t += conn.speed * (isActive ? 1.5 : 1.0);
      if (conn.t > 1) {
        conn.t = 0;
        conn.speed = 0.004 + Math.random() * 0.003;
      }
      const pIndex = Math.floor(conn.t * path.length);
      const pNode = path[Math.min(pIndex, path.length - 1)];
      const projNode = project(pNode, rotationX, rotationY);

      if (projNode.z > 0) {
        // Main particle
        ctx.shadowColor = isActive ? 'rgba(240, 200, 80, 0.9)' : 'rgba(6, 182, 212, 0.8)';
        ctx.shadowBlur = isActive ? 10 : 6;
        ctx.fillStyle = isActive ? '#FFFFFF' : 'rgba(100, 245, 255, 1)';
        ctx.beginPath();
        ctx.arc(projNode.x, projNode.y, isActive ? 3.5 : 2.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.shadowColor = 'transparent';

        // 3-dot meteor trail
        const trailLength = 3;
        for (let j = 1; j <= trailLength; j++) {
          const trailIndex = pIndex - j * 2;
          if (trailIndex >= 0) {
            const trailNode = path[trailIndex];
            const projTrailNode = project(trailNode, rotationX, rotationY);
            if (projTrailNode.z > 0) {
              const trailOpacity = (1 - j / (trailLength + 1)) * (isActive ? 0.7 : 0.4);
              ctx.fillStyle = isActive ? `rgba(240, 200, 80, ${trailOpacity})` : `rgba(6, 182, 212, ${trailOpacity})`;
              ctx.beginPath();
              ctx.arc(projTrailNode.x, projTrailNode.y, (isActive ? 2.5 : 1.5) * (1 - j/5), 0, Math.PI * 2);
              ctx.fill();
            }
          }
        }
      }
    });

    // 4. Draw origin (Hyderabad) node
    if (projOrigin.z > 0) {
      const pulseRad = 3.5 + Math.sin(Date.now() / 150) * 1.2;

      ctx.strokeStyle = 'rgba(74, 222, 128, 0.45)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(projOrigin.x, projOrigin.y, pulseRad * 2.2, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = '#4ADE80'; 
      ctx.beginPath();
      ctx.arc(projOrigin.x, projOrigin.y, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 1.2;
      ctx.stroke();

      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 9px var(--font-body), sans-serif';
      ctx.textAlign = 'center';
      ctx.shadowColor = 'rgba(0,0,0,0.8)';
      ctx.shadowBlur = 4;
      ctx.fillText('Hyderabad', projOrigin.x, projOrigin.y - 10);
      ctx.shadowBlur = 0;
      ctx.shadowColor = 'transparent';
    }

    // 5. Draw destination nodes
    let hoveredDest = null;
    Object.keys(destinations).forEach(key => {
      const dest = destinations[key];
      const xyz = latLonToXYZ(dest.lat, dest.lon, R);
      const proj = project(xyz, rotationX, rotationY);

      if (proj.z > 0) {
        const isActive = (key === activeDestKey);
        
        // Calculate hover distance
        const distToMouse = Math.hypot(mouseX - proj.x, mouseY - proj.y);
        const isHovered = distToMouse < 18;

        if (isHovered) {
          hoveredDest = { key, name: dest.name, projX: proj.x, projY: proj.y };
        }

        if (isActive || isHovered) {
          // Inner pulsing concentric ripple 1
          const pct1 = (Date.now() % 1200) / 1200;
          ctx.strokeStyle = isActive ? `rgba(201, 151, 58, ${1 - pct1})` : `rgba(6, 182, 212, ${0.7 - pct1 * 0.7})`;
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.arc(proj.x, proj.y, 4 + pct1 * (isActive ? 14 : 10), 0, Math.PI * 2);
          ctx.stroke();

          // Outer pulsing concentric ripple 2 (offset by 50%)
          const pct2 = (pct1 + 0.5) % 1.0;
          ctx.strokeStyle = isActive ? `rgba(201, 151, 58, ${1 - pct2})` : `rgba(6, 182, 212, ${0.7 - pct2 * 0.7})`;
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.arc(proj.x, proj.y, 4 + pct2 * (isActive ? 14 : 10), 0, Math.PI * 2);
          ctx.stroke();
        }

        ctx.fillStyle = isActive ? '#F0C850' : (isHovered ? '#64F0FF' : '#06B6D4'); 
        ctx.beginPath();
        ctx.arc(proj.x, proj.y, isActive ? 5.5 : (isHovered ? 4.8 : 4), 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 1;
        ctx.stroke();

        ctx.fillStyle = isActive ? '#F0C850' : (isHovered ? '#64F0FF' : 'rgba(255,255,255,0.95)');
        ctx.font = isActive ? 'bold 9.5px var(--font-body), sans-serif' : '600 8.5px var(--font-body), sans-serif';
        ctx.textAlign = 'center';
        ctx.shadowColor = 'rgba(0,0,0,0.85)';
        ctx.shadowBlur = 4;
        ctx.fillText(dest.name === 'United Kingdom' ? 'UK' : (dest.name === 'New Zealand' ? 'NZ' : (dest.name === 'South Korea' ? 'S. Korea' : dest.name)), proj.x, proj.y - (isActive ? 11 : 8));
        ctx.shadowBlur = 0;
        ctx.shadowColor = 'transparent';
      }
    });

    // 6. Draw floating tooltip capsule on top of everything when hovered
    if (hoveredDest) {
      const isHoveredActive = (hoveredDest.key === activeDestKey);
      const titleText = hoveredDest.name;
      const subText = isHoveredActive ? "Selected" : "Click to Explore";
      
      ctx.font = 'bold 9.5px var(--font-body), sans-serif';
      const w1 = ctx.measureText(titleText).width;
      ctx.font = '500 7.5px var(--font-body), sans-serif';
      const w2 = ctx.measureText(subText).width;
      
      const boxWidth = Math.max(w1, w2) + 20;
      const boxHeight = 27;
      const bx = hoveredDest.projX - boxWidth / 2;
      const by = hoveredDest.projY - (boxHeight + 14);
      
      ctx.shadowColor = 'rgba(0, 0, 0, 0.4)';
      ctx.shadowBlur = 6;
      ctx.fillStyle = 'rgba(10, 25, 47, 0.96)';
      ctx.strokeStyle = isHoveredActive ? 'rgba(201, 151, 58, 0.75)' : 'rgba(6, 182, 212, 0.65)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      if (ctx.roundRect) {
        ctx.roundRect(bx, by, boxWidth, boxHeight, 5);
      } else {
        ctx.rect(bx, by, boxWidth, boxHeight);
      }
      ctx.fill();
      ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.shadowColor = 'transparent';
      
      // Little triangle pointer under the tooltip
      ctx.fillStyle = 'rgba(10, 25, 47, 0.96)';
      ctx.strokeStyle = isHoveredActive ? 'rgba(201, 151, 58, 0.75)' : 'rgba(6, 182, 212, 0.65)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(hoveredDest.projX - 4, by + boxHeight);
      ctx.lineTo(hoveredDest.projX, by + boxHeight + 4);
      ctx.lineTo(hoveredDest.projX + 4, by + boxHeight);
      ctx.closePath();
      ctx.fill();
      
      ctx.beginPath();
      ctx.moveTo(hoveredDest.projX - 4, by + boxHeight);
      ctx.lineTo(hoveredDest.projX, by + boxHeight + 4);
      ctx.lineTo(hoveredDest.projX + 4, by + boxHeight);
      ctx.stroke();

      // Tooltip texts
      ctx.textAlign = 'center';
      ctx.fillStyle = isHoveredActive ? '#F0C850' : '#FFFFFF';
      ctx.font = 'bold 9.5px var(--font-body), sans-serif';
      ctx.fillText(titleText, hoveredDest.projX, by + 11.5);
      
      ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
      ctx.font = '500 7.5px var(--font-body), sans-serif';
      ctx.fillText(subText, hoveredDest.projX, by + 21);
    }

    requestAnimationFrame(animate);
  }

  // Handle Resize
  window.addEventListener('resize', () => {
    initialized = false;
  });

  // Start Animation
  requestAnimationFrame(animate);
})();

/* =========================================================
   STUDY ABROAD COST & EDUCATION LOAN EMI CALCULATOR
   ========================================================= */
(function initStudyAbroadCalculator() {
  const countryCosts = {
    usa: {
      currency: '$ (USD)',
      rate: 94.9,
      mastersTuition: 28000,
      bachelorsTuition: 32000,
      livingMonthly: 1250,
      proofFunds: '₹35–45 Lakhs (I-20 Form)',
      workPermit: '3 Years STEM OPT / 1 Year'
    },
    uk: {
      currency: '£ (GBP)',
      rate: 127.4,
      mastersTuition: 17500,
      bachelorsTuition: 19000,
      livingMonthly: 1050,
      proofFunds: '₹22–30 Lakhs (28-day rule)',
      workPermit: '2 Years Graduate Route'
    },
    canada: {
      currency: 'C$ (CAD)',
      rate: 67.9,
      mastersTuition: 22000,
      bachelorsTuition: 25000,
      livingMonthly: 1720,
      proofFunds: 'C$ 23,448 (GIC) + 1st Year Tuition',
      workPermit: 'Up to 3 Years PGWP'
    },
    australia: {
      currency: 'A$ (AUD)',
      rate: 66.5,
      mastersTuition: 34000,
      bachelorsTuition: 36000,
      livingMonthly: 2000,
      proofFunds: 'A$ 29,710 + 1st Year Tuition',
      workPermit: '2 to 4 Years Post-Study'
    },
    germany: {
      currency: '€ (EUR)',
      rate: 106.5,
      mastersTuition: 0,
      bachelorsTuition: 0,
      livingMonthly: 992,
      proofFunds: '€11,904/yr (Blocked Account)',
      workPermit: '18 Months Job Search Visa'
    },
    france: {
      currency: '€ (EUR)',
      rate: 106.5,
      mastersTuition: 3770,
      bachelorsTuition: 2770,
      livingMonthly: 850,
      proofFunds: '€7,380/yr (Campus France)',
      workPermit: '5-Year Schengen Post-Study'
    },
    dubai: {
      currency: 'AED',
      rate: 25.8,
      mastersTuition: 55000,
      bachelorsTuition: 60000,
      livingMonthly: 3500,
      proofFunds: '₹12–18 Lakhs (Bank Statement)',
      workPermit: 'Renewable Work / Golden Visa'
    },
    ireland: {
      currency: '€ (EUR)',
      rate: 106.5,
      mastersTuition: 15500,
      bachelorsTuition: 16000,
      livingMonthly: 1100,
      proofFunds: '€10,000 + Fees (≈ ₹18–25 Lakhs)',
      workPermit: '2 Years Stay Back (Stamp 1G)'
    }
  };

  function updateCostEstimates() {
    const destEl = document.getElementById('calcDest');
    const degreeEl = document.getElementById('calcDegree');
    if (!destEl || !degreeEl) return;

    const dest = destEl.value;
    const degree = degreeEl.value;
    const data = countryCosts[dest] || countryCosts.usa;

    const annualTuition = degree === 'masters' ? data.mastersTuition : data.bachelorsTuition;
    const annualTuitionINR = Math.round(annualTuition * data.rate);
    const monthlyLivingINR = Math.round(data.livingMonthly * data.rate);

    const tuitionEl = document.getElementById('calcOutputTuition');
    const livingEl = document.getElementById('calcOutputLiving');
    const proofEl = document.getElementById('calcOutputProof');
    const pswEl = document.getElementById('calcOutputPSW');

    if (tuitionEl) {
      if (annualTuition === 0) {
        tuitionEl.innerHTML = `<span style="color:#10B981;">€0 Tuition</span> (Free at Public Universities)`;
      } else {
        const formattedLakhs = (annualTuitionINR / 100000).toFixed(1);
        tuitionEl.textContent = `${data.currency.split(' ')[0]} ${annualTuition.toLocaleString('en-IN')} (≈ ₹${formattedLakhs} Lakhs/yr)`;
      }
    }

    if (livingEl) {
      livingEl.textContent = `${data.currency.split(' ')[0]} ${data.livingMonthly.toLocaleString('en-IN')} (≈ ₹${monthlyLivingINR.toLocaleString('en-IN')}/mo)`;
    }

    if (proofEl) proofEl.textContent = data.proofFunds;
    if (pswEl) pswEl.textContent = data.workPermit;
  }

  function updateLoanEMI() {
    const loanAmtInput = document.getElementById('loanAmount');
    const loanRateInput = document.getElementById('loanRate');
    const loanTenureInput = document.getElementById('loanTenure');

    if (!loanAmtInput || !loanRateInput || !loanTenureInput) return;

    const P = parseFloat(loanAmtInput.value);
    const annualRate = parseFloat(loanRateInput.value);
    const years = parseFloat(loanTenureInput.value);

    // Update range labels
    const amtLabel = document.getElementById('loanAmountVal');
    const rateLabel = document.getElementById('loanRateVal');
    const tenureLabel = document.getElementById('loanTenureVal');

    if (amtLabel) amtLabel.textContent = `₹${(P / 100000).toFixed(1)} Lakhs`;
    if (rateLabel) rateLabel.textContent = `${annualRate.toFixed(1)}% p.a.`;
    if (tenureLabel) tenureLabel.textContent = `${years} Years`;

    const r = annualRate / (12 * 100);
    const n = years * 12;

    const emi = (P * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
    const totalPayment = emi * n;
    const totalInterest = totalPayment - P;

    const emiEl = document.getElementById('calcOutputEMI');
    const interestEl = document.getElementById('calcOutputInterest');
    const totalPayEl = document.getElementById('calcOutputTotalPay');

    if (emiEl) emiEl.textContent = `₹${Math.round(emi).toLocaleString('en-IN')}`;
    if (interestEl) interestEl.textContent = `₹${(totalInterest / 100000).toFixed(2)} Lakhs`;
    if (totalPayEl) totalPayEl.textContent = `₹${(totalPayment / 100000).toFixed(2)} Lakhs`;
  }

  function setupCalculator() {
    const destEl = document.getElementById('calcDest');
    const degreeEl = document.getElementById('calcDegree');
    if (destEl) destEl.addEventListener('change', updateCostEstimates);
    if (degreeEl) degreeEl.addEventListener('change', updateCostEstimates);

    const loanAmtInput = document.getElementById('loanAmount');
    const loanRateInput = document.getElementById('loanRate');
    const loanTenureInput = document.getElementById('loanTenure');

    if (loanAmtInput) loanAmtInput.addEventListener('input', updateLoanEMI);
    if (loanRateInput) loanRateInput.addEventListener('input', updateLoanEMI);
    if (loanTenureInput) loanTenureInput.addEventListener('input', updateLoanEMI);

    // Initial triggers
    updateCostEstimates();
    updateLoanEMI();

    // Lead capture handler
    const leadForm = document.getElementById('calcLeadForm');
    if (leadForm) {
      leadForm.addEventListener('submit', (e) => {
        if (leadForm.dataset.submitting === 'true') {
          e.preventDefault();
          return;
        }
        e.preventDefault();
        const nameInput = document.getElementById('calcLeadName');
        const phoneInput = document.getElementById('calcLeadPhone');
        const name = nameInput ? nameInput.value.trim() : '';
        const phone = phoneInput ? phoneInput.value.trim() : '';
        const dest = document.getElementById('calcDest')?.value || 'USA';
        const loanAmt = document.getElementById('loanAmount')?.value || '3000000';
        const loanRate = document.getElementById('loanRate')?.value || '10.5';
        const loanTenure = document.getElementById('loanTenure')?.value || '10';
        const emiText = document.getElementById('calcOutputEMI')?.textContent || '';
        const successBox = document.getElementById('calcLeadSuccess');

        if (!name || !phone) {
          showAbbacyToast('Please enter your name and phone number.');
          return;
        }

        if (!isValidPhone(phone)) {
          showAbbacyToast('Please enter a valid 10-digit mobile number.');
          if (phoneInput) phoneInput.focus();
          return;
        }

        leadForm.dataset.submitting = 'true';

        const leadPayload = {
          name,
          phone,
          destination: dest.toUpperCase(),
          course: `Education Loan: ₹${(parseFloat(loanAmt)/100000).toFixed(1)} Lakhs @ ${loanRate}% (${loanTenure} yrs, EMI ${emiText})`,
          message: `Study Abroad Calculator Lead: Destination ${dest.toUpperCase()}, Loan ₹${(parseFloat(loanAmt)/100000).toFixed(1)}L, Est. EMI ${emiText}`,
          source_page: window.location.pathname,
          timestamp: new Date().toISOString()
        };

        const cleanPhone = String(leadPayload.phone || '').replace(/\D/g, '');


        const calcSubmitBtn = leadForm.querySelector('button[type="submit"]');
        if (calcSubmitBtn) {
          calcSubmitBtn.innerHTML = 'Securing Loan Offer &amp; Redirecting... <i class="fas fa-spinner fa-spin"></i>';
          calcSubmitBtn.disabled = true;
        }
        leadForm.style.pointerEvents = 'none';

        try {
          sessionStorage.setItem('abbacy_last_lead', JSON.stringify(leadPayload));
          if (cleanPhone) {
            sessionStorage.setItem('abbacy_thankyou_lead_' + cleanPhone, 'submitted');
            sessionStorage.setItem('abbacy_lead_submitted_' + cleanPhone, 'true');
          }
          if (leadPayload.phone) {
            sessionStorage.setItem('abbacy_thankyou_lead_' + leadPayload.phone, 'submitted');
            sessionStorage.setItem('abbacy_lead_submitted_' + leadPayload.phone, 'true');
          }
        } catch(err) {}

        // Transmit to Google Sheets backend (guaranteed single request)
        submitToGoogleSheets(leadPayload);

        // Store display state in sessionStorage (not in URL)
        try {
          sessionStorage.setItem('abbacy_lead_name', (leadPayload.name || '').trim());
          sessionStorage.setItem('abbacy_lead_dest', (leadPayload.destination || 'General').trim());
        } catch (_) {}

        const cleanParams = new URLSearchParams({
          destination: leadPayload.destination || 'General',
          source: 'cost-loan-calculator'
        });

        // Immediate redirect to thank-you page for conversion tracking
        setTimeout(() => {
          window.location.href = 'thank-you.html?' + cleanParams.toString();
        }, 60);
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', setupCalculator);
  } else {
    setupCalculator();
  }
})();

/* ── Unified Mobile Bottom Conversion Bar ────────────────── */
(function initMobileBottomBar() {
  function attachBar() {
    if (document.querySelector('.mobile-bottom-bar')) return;
    const bar = document.createElement('div');
    bar.className = 'mobile-bottom-bar';
    bar.setAttribute('aria-label', 'Quick Contact Actions');
    const formTarget = document.querySelector('#contactForm, #leadForm, #eligForm, #form-container')
      ? '#form-container'
      : 'contact.html';
    // Button label matches the offer on the page's own form card (audit 10 Nov 2026)
    const path = window.location.pathname;
    const ctaLabel = /overseas-scholarship|vidya-nidhi/.test(path) ? 'ePASS alert'
      : /ielts|pte-|gre-|duolingo/.test(path) ? 'Free demo'
      : /vfs-global/.test(path) ? 'Doc check'
      : /consulate|f1-visa/.test(path) ? 'Free mock'
      : 'Free check';
    // WhatsApp text matches the page's own offer when the hero has one (website 360 plan, 21 Nov 2026)
    const heroWa = document.querySelector('.ab-herocta .ab-btn--wa');
    const waHref = heroWa ? heroWa.getAttribute('href') : 'https://wa.me/918309713212?text=Hi%20Abbacy%20Global%20Team%2C%20I%20want%20a%20free%20study%20abroad%20profile%20evaluation.';
    bar.innerHTML = `
      <a href="tel:+918309713212" class="mbb-btn mbb-call" aria-label="Call Abbacy Global">
        <i class="fas fa-phone-alt"></i> Call Now
      </a>
      <a href="${waHref}" target="_blank" rel="noopener" class="mbb-btn mbb-wa" aria-label="WhatsApp Abbacy Global">
        <i class="fab fa-whatsapp"></i> WhatsApp
      </a>
      <a href="${formTarget}" class="mbb-btn mbb-apply">
        ${ctaLabel} →
      </a>
    `;
    document.body.appendChild(bar);
    // The bar is added after the page's smooth-scroll links are wired, so give its form button its own
    // handler: jump straight to the form (a long smooth scroll felt like nothing happened) and pulse the card.
    const apply = bar.querySelector('.mbb-apply');
    if (apply && formTarget.charAt(0) === '#') {
      apply.addEventListener('click', e => {
        const t = document.querySelector(formTarget);
        if (!t) return;
        e.preventDefault();
        window.scrollTo({ top: t.getBoundingClientRect().top + window.scrollY - 76, behavior: 'instant' });
        t.classList.remove('ab-flash');
        void t.offsetWidth;
        t.classList.add('ab-flash');
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', attachBar);
  } else {
    attachBar();
  }
})();

/* ── Desktop WhatsApp + call float (website 360 plan, 21 Nov 2026). Phones already have the bottom bar,
      so site.css shows this only from 900px. Skipped on pages with their own floating buttons. ── */
(function initDesktopFloat() {
  function attach() {
    if (document.querySelector('.ab-dfloat, .fab-whatsapp') || !document.getElementById('i-wa')) return;
    var heroWa = document.querySelector('.ab-herocta .ab-btn--wa');
    var wa = heroWa ? heroWa.getAttribute('href') : 'https://wa.me/918309713212?text=Hi%20Abbacy%2C%20I%27d%20like%20free%20study%20abroad%20advice.';
    var box = document.createElement('div');
    box.className = 'ab-dfloat';
    box.innerHTML = '<a class="ab-dfloat__wa" href="' + wa + '" target="_blank" rel="noopener" data-cta="whatsapp"><svg aria-hidden="true"><use href="#i-wa"/></svg> WhatsApp us</a>'
      + '<a class="ab-dfloat__call" href="tel:+918309713212" data-cta="call"><svg aria-hidden="true"><use href="#i-phone"/></svg> +91 83097 13212</a>';
    document.body.appendChild(box);
    // Show it once the visitor scrolls past the hero, so it never covers the hero form
    var onScroll = function () { box.classList.toggle('is-on', window.scrollY > 520); };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', attach);
  else attach();
})();

/* ── Live office hours for [data-hours] (Hyderabad time, IST). Most form leads arrive after
      closing time, so after hours we say plainly when a counsellor will reply ── */
(function initOfficeHours() {
  function fill() {
    var els = document.querySelectorAll('[data-hours]');
    if (!els.length) return;
    var now = new Date(Date.now() + (new Date().getTimezoneOffset() + 330) * 60000);
    var day = now.getDay(), mins = now.getHours() * 60 + now.getMinutes();
    var open = day === 0 ? 600 : 540, close = day === 0 ? 960 : 1170;
    var fmt = function (m) { var h = Math.floor(m / 60), mm = m % 60, ap = h >= 12 ? 'PM' : 'AM'; h = h % 12 || 12; return h + (mm ? ':' + (mm < 10 ? '0' : '') + mm : '') + ' ' + ap; };
    var isOpen = mins >= open && mins < close, text;
    if (isOpen) {
      text = 'Open now until ' + fmt(close) + '. Call or WhatsApp a counsellor.';
    } else {
      var nextOpen = mins < open ? open : ((day + 1) % 7 === 0 ? 600 : 540);
      text = 'We’re closed now. WhatsApp us or send your details, and a counsellor replies from ' +
        fmt(nextOpen) + (mins < open ? ' today.' : ' tomorrow.');
    }
    els.forEach(function (el) { el.textContent = text; el.classList.toggle('is-open', isOpen); });
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', fill);
  } else {
    fill();
  }
})();


/* ── Highlight colour: bright on dark backgrounds, vivid orange on light ── */
(function tagHighlightsOnDark() {
  function run() {
    document.querySelectorAll('.text-gradient').forEach(function (el) {
      var host = el.parentElement;
      if (!host) return;
      var m = getComputedStyle(host).color.match(/\d+(\.\d+)?/g);
      if (!m) return;
      // Relative luminance of the surrounding text: light text means the designer put it on a dark background
      var lum = (0.2126 * m[0] + 0.7152 * m[1] + 0.0722 * m[2]) / 255;
      if (lum > 0.6) el.classList.add('ab-on-dark');
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run);
  else run();
})();

/* ── GA4: call, WhatsApp and mobile-bar CTA click tracking (forms untouched) ── */
(function trackContactClicks() {
  // One delegated listener so links added later (e.g. the mobile bottom bar) are counted too
  document.addEventListener('click', function (e) {
    var link = e.target.closest && e.target.closest('a[href]');
    if (!link || typeof window.gtag !== 'function') return;
    var href = link.getAttribute('href') || '';
    var name = /^tel:/i.test(href) ? 'phone_click'
      : /(wa\.me|api\.whatsapp\.com|whatsapp:\/\/)/i.test(href) ? 'whatsapp_click'
      : link.classList && link.classList.contains('mbb-apply') ? 'cta_click'
      : null;
    if (!name) return;
    var where = link.closest('.mobile-bottom-bar, .mbb, .mbb-apply') ? 'mobile_bar'
      : link.closest('header, .ab-mmenu') ? 'header'
      : link.closest('footer') ? 'footer'
      : link.closest('form, .lead-card, .lp-form-box, #form-container') ? 'form_card'
      : link.closest('.ab-hero, .ab-chero') ? 'hero'
      : link.closest('.ab-side, .ab-sidecard') ? 'sidecard'
      : link.closest('.ab-inline-cta') ? 'inline_cta'
      : link.closest('nav') ? 'header'
      : 'page_body';
    try {
      window.gtag('event', name, {
        link_location: where,
        page_path: window.location.pathname,
        transport_type: 'beacon'
      });
    } catch (_) {}
  }, true);
})();

/* ── GA4: on-page calculator & checker widget tracking (non-form tools only) ── */
(function trackOnPageTools() {
  var interacted = {};
  var completed = {};

  function sendToolEvent(eventName, toolName) {
    if (typeof window.gtag !== 'function' || !toolName) return;
    try {
      window.gtag('event', eventName, {
        tool_name: toolName,
        page_path: window.location.pathname,
        transport_type: 'beacon'
      });
    } catch (_) {}
  }

  function markInteract(toolName) {
    if (!toolName || interacted[toolName]) return;
    interacted[toolName] = true;
    sendToolEvent('tool_interact', toolName);
  }

  function markComplete(toolName) {
    if (!toolName || completed[toolName]) return;
    completed[toolName] = true;
    sendToolEvent('tool_complete', toolName);
  }

  function hasValidResult(container, toolName) {
    if (toolName === 'ielts_band_calculator') {
      var band = container.querySelector('#bcBand');
      return !!(band && band.textContent.trim());
    }
    if (toolName === 'ielts_cost_calculator') {
      var tot = container.querySelector('#fcTotal');
      return !!(tot && tot.textContent.trim());
    }
    if (toolName === 'emi_calculator') {
      var emi = container.querySelector('[data-o="emi"], #calcOutputEMI');
      return !!(emi && emi.textContent.trim() && emi.textContent.trim() !== '—');
    }
    if (toolName === 'cgpa_converter') {
      var a = container.querySelector('[data-o="a"]');
      var b = container.querySelector('[data-o="b"]');
      return !!((a && a.textContent.indexOf('/') !== -1) || (b && b.textContent.indexOf('/') !== -1));
    }
    if (toolName === 'first_year_cost_calculator') {
      var inr = container.querySelector('[data-o="inr"]');
      return !!(inr && inr.textContent.trim() && inr.textContent.trim() !== '—');
    }
    if (toolName === 'study_cost_calculator') {
      var tuition = container.querySelector('#calcOutputTuition');
      return !!(tuition && tuition.textContent.trim());
    }
    return false;
  }

  function bindToolContainer(container, toolName) {
    if (!container || container.dataset.toolTracked === '1') return;
    container.dataset.toolTracked = '1';

    var onFieldEvent = function (e) {
      var target = e.target;
      if (!target || (target.closest && target.closest('form, .calc-lead-box, .elig-lead-form'))) return;
      if (!target.matches || !target.matches('input, select, textarea')) return;
      markInteract(toolName);
      if (toolName !== 'telangana_scholarship_checker' && toolName !== 'eligibility_checker') {
        if (hasValidResult(container, toolName)) markComplete(toolName);
      }
    };

    container.addEventListener('input', onFieldEvent);
    container.addEventListener('change', onFieldEvent);

    container.addEventListener('click', function (e) {
      var target = e.target;
      if (!target || (target.closest && target.closest('form, .calc-lead-box, .elig-lead-form'))) return;

      var chip = target.closest && target.closest('[data-set]');
      if (chip) {
        markInteract(toolName);
        if (hasValidResult(container, toolName)) markComplete(toolName);
        return;
      }

      if (toolName === 'telangana_scholarship_checker') {
        var goBtn = target.closest && target.closest('#tgc_go');
        if (goBtn) {
          var out = container.querySelector('#tgc_out');
          if (out && !out.hidden && out.textContent.trim() && out.textContent.indexOf('Please answer all 5') === -1) {
            markInteract(toolName);
            markComplete(toolName);
          }
        }
        return;
      }

      if (toolName === 'eligibility_checker') {
        var opt = target.closest && target.closest('.elig-option');
        if (opt) markInteract(toolName);
      }
    });

    if (toolName === 'eligibility_checker' && 'MutationObserver' in window) {
      var resultStep = container.querySelector('.eligibility-step[data-step="result"]');
      if (resultStep) {
        var obs = new MutationObserver(function () {
          if (resultStep.classList.contains('active') && resultStep.querySelector('#eligResultDisplay')) {
            markComplete(toolName);
            obs.disconnect();
          }
        });
        obs.observe(resultStep, { attributes: true, attributeFilter: ['class'] });
      }
    }
  }

  function initTools() {
    bindToolContainer(document.getElementById('bandCalc'), 'ielts_band_calculator');
    bindToolContainer(document.getElementById('feeCalc'), 'ielts_cost_calculator');
    bindToolContainer(document.getElementById('emi-tool'), 'emi_calculator');
    bindToolContainer(document.getElementById('gpa-tool'), 'cgpa_converter');
    document.querySelectorAll('.fyc').forEach(function (el) {
      bindToolContainer(el, 'first_year_cost_calculator');
    });
    var calcSection = document.getElementById('calculator');
    if (calcSection && calcSection.classList.contains('calc-section')) {
      calcSection.querySelectorAll('.calc-card').forEach(function (card) {
        if (card.querySelector('#calcDest')) bindToolContainer(card, 'study_cost_calculator');
        else if (card.querySelector('#loanAmount')) bindToolContainer(card, 'emi_calculator');
      });
    }
    bindToolContainer(document.querySelector('.tg-check'), 'telangana_scholarship_checker');
    bindToolContainer(document.querySelector('.eligibility-card'), 'eligibility_checker');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initTools);
  } else {
    initTools();
  }
})();

/* ── Spam trap ───────────────────────────────────────────────
   Adds one invisible, UNNAMED field to every form. People never see or fill it; bots that fill
   every field do. A capturing listener runs before any form handler and drops a submission only
   when that field has a value. Because the field has no name, it is never part of FormData or
   any lead payload, so genuine leads reach the Google Sheet exactly as before. */
(function initSpamTrap() {
  function addTraps() {
    document.querySelectorAll('form').forEach(function (form) {
      if (form.querySelector('.ab-hp')) return;
      var wrap = document.createElement('div');
      wrap.setAttribute('aria-hidden', 'true');
      wrap.style.cssText = 'position:absolute;left:-10000px;top:auto;width:1px;height:1px;overflow:hidden;';
      var trap = document.createElement('input');
      trap.type = 'text';
      trap.className = 'ab-hp';
      trap.tabIndex = -1;
      trap.setAttribute('autocomplete', 'off');
      trap.id = 'abhp-' + Math.random().toString(36).slice(2, 8);
      wrap.appendChild(trap);
      form.appendChild(wrap);
    });
  }
  document.addEventListener('submit', function (e) {
    var trap = e.target && e.target.querySelector ? e.target.querySelector('.ab-hp') : null;
    if (trap && trap.value) {
      e.preventDefault();
      e.stopImmediatePropagation();
    }
  }, true);
  function start() {
    addTraps();
    // Some forms (the eligibility quiz's contact step) are copied in from a <template> later
    if ('MutationObserver' in window) {
      new MutationObserver(function (records) {
        for (var i = 0; i < records.length; i++) {
          if (records[i].addedNodes.length) { addTraps(); return; }
        }
      }).observe(document.body, { childList: true, subtree: true });
    }
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
})();

/* ── Folded sections (homepage country table, guide groups): closed on phones to keep the page short, open on desktop ── */
(function () {
  function openFolds() {
    if (!window.matchMedia('(min-width: 900px)').matches) return;
    document.querySelectorAll('details[data-open-desktop]').forEach(function (d) { d.open = true; });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', openFolds); else openFolds();
})();
