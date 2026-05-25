/* ==========================================
   SCRIPT OPTIMIZADO - MENTORÍA MATEMÁTICA PREMIUM
   Versión corregida - navbar siempre visible
========================================== */

// ========== DOM ELEMENTS ==========
const navbar = document.querySelector('.navbar');
const backToTopBtn = document.getElementById('backToTop');
const mobileMenuBtn = document.getElementById('mobileMenuBtn');
const menu = document.querySelector('.menu');
const allSections = document.querySelectorAll('section[id]');
const animatedElements = document.querySelectorAll('.method-card, .resources-text, .contact-content, .level-card-dual');

// ========== NAVBAR SCROLL EFFECT ==========
function handleNavbarScroll() {
  if (navbar) {
    navbar.classList.toggle('scrolled', window.scrollY > 50);
  }
}

// ========== BACK TO TOP VISIBILITY ==========
function handleBackToTopVisibility() {
  if (backToTopBtn) {
    backToTopBtn.classList.toggle('visible', window.scrollY > 500);
  }
}

// ========== ACTIVE LINK IN NAVBAR ==========
function updateActiveLink() {
  const scrollPosition = window.scrollY + 150;
  let current = '';

  allSections.forEach(section => {
    const sectionTop = section.offsetTop;
    const sectionHeight = section.offsetHeight;
    if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
      current = section.getAttribute('id');
    }
  });

  document.querySelectorAll('.menu a').forEach(link => {
    const href = link.getAttribute('href');
    if (href && href.startsWith('#')) {
      const targetId = href.substring(1);
      link.classList.toggle('active', targetId === current);
    }
  });
}

// ========== SCROLL HANDLER ==========
let ticking = false;

function onScroll() {
  if (!ticking) {
    requestAnimationFrame(() => {
      handleNavbarScroll();
      handleBackToTopVisibility();
      updateActiveLink();
      ticking = false;
    });
    ticking = true;
  }
}

// ========== SCROLL SUAVE ==========
function initSmoothScroll() {
  document.querySelectorAll("a[href^='#']").forEach(link => {
    link.addEventListener("click", function (e) {
      const href = this.getAttribute("href");
      if (href === "#") return;
      
      const target = document.querySelector(href);
      if (!target) return;

      e.preventDefault();
      const navbarHeight = navbar?.offsetHeight || 0;
      window.scrollTo({ top: target.offsetTop - navbarHeight, behavior: "smooth" });

      if (menu?.classList.contains('active')) {
        menu.classList.remove('active');
        const menuIcon = mobileMenuBtn?.querySelector('i');
        if (menuIcon) {
          menuIcon.classList.replace('fa-times', 'fa-bars');
        }
        if (mobileMenuBtn) {
          mobileMenuBtn.setAttribute('aria-expanded', 'false');
        }
        document.body.classList.remove('menu-open');
      }
    });
  });
}

// ========== MENÚ MÓVIL ==========
function initMobileMenu() {
  if (!mobileMenuBtn || !menu) return;

  mobileMenuBtn.addEventListener('click', () => {
    const icon = mobileMenuBtn.querySelector('i');
    const isActive = menu.classList.toggle('active');
    
    if (icon) {
      icon.classList.toggle('fa-times', isActive);
      icon.classList.toggle('fa-bars', !isActive);
    }
    
    mobileMenuBtn.setAttribute('aria-expanded', isActive ? 'true' : 'false');
    document.body.classList.toggle('menu-open', isActive);
  });
}

// ========== ANIMACIONES AL SCROLL ==========
function initScrollAnimations() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('show');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -30px 0px' });

  animatedElements.forEach(el => {
    el.classList.add('hidden');
    observer.observe(el);
  });
}

// ========== BACK TO TOP CLICK ==========
function initBackToTop() {
  if (backToTopBtn) {
    backToTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }
}

// ========== ANIMACIONES ADICIONALES ==========
function initCardAnimations() {
  const methodCards = document.querySelectorAll('.method-card');
  methodCards.forEach((card, index) => {
    card.style.transitionDelay = `${index * 0.05}s`;
  });
}

// ========== INICIALIZACIÓN ==========
function init() {
  window.addEventListener('scroll', onScroll, { passive: true });
  
  handleNavbarScroll();
  handleBackToTopVisibility();
  initSmoothScroll();
  initMobileMenu();
  initScrollAnimations();
  initBackToTop();
  initCardAnimations();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}