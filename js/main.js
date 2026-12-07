(() => {
const { PILLARS, WORKS, RETRATO_SERIES } = window.PORTFOLIO_DATA;

const state = {
  activePillar: 'cinema',
};

// Security helpers: prevent DOM XSS and restrict external URLs to http(s)
function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function safeUrl(url) {
  if (!url) return '';
  try {
    const parsed = new URL(url, window.location.origin);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.href;
    }
  } catch {
    return '';
  }
  return '';
}

function safeMediaId(id) {
  return String(id ?? '').replace(/[^a-zA-Z0-9_-]/g, '');
}

// DOM Elements
const header = document.getElementById('siteHeader');
const progressBar = document.getElementById('scrollProgress');
const navToggle = document.getElementById('navToggle');
const navLinks = document.getElementById('navLinks');
const filterBar = document.getElementById('filterBar');
const worksGrid = document.getElementById('worksGrid');
const retratoGallery = document.getElementById('retratoGallery');

// Modal Elements
const modal = document.getElementById('mediaModal');
const modalEyebrow = document.getElementById('modalEyebrow');
const modalStage = document.getElementById('modalStage');
const modalTitle = document.getElementById('modalTitle');
const modalSubtitle = document.getElementById('modalSubtitle');
const modalExternal = document.getElementById('modalExternal');
const modalClose = document.getElementById('modalClose');

// Count items per pillar
function countForPillar(pillarId) {
  if (pillarId === 'todos') return WORKS.length;
  return WORKS.filter(
    (w) => w.pillar === pillarId || (w.secondaryPillars && w.secondaryPillars.includes(pillarId))
  ).length;
}

// Render Filter Pills
function renderFilters() {
  filterBar.innerHTML = PILLARS.map((p) => {
    const count = countForPillar(p.id);
    const active = state.activePillar === p.id ? 'active' : '';
    return `
      <button class="filter-pill ${active}" data-pillar="${p.id}" type="button">
        <span class="pill-code">${p.code}</span>
        <span>${p.label}</span>
        <span class="pill-count">${count}</span>
      </button>
    `;
  }).join('');

  filterBar.querySelectorAll('.filter-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.activePillar = btn.dataset.pillar;
      renderFilters();
      renderWorks();
    });
  });
}

// Build single work card HTML
function createWorkCard(work) {
  const isVideo = work.mediaType === 'youtube' || work.mediaType === 'vimeo';
  const badgeText =
    work.mediaType === 'youtube'
      ? 'YouTube'
      : work.mediaType === 'vimeo'
      ? 'Vimeo'
      : work.mediaType === 'placeholder'
      ? 'Em Curadoria'
      : work.tags[0] || 'Obra';

  const safeTitle = escapeHtml(work.title);
  const safeSubtitle = escapeHtml(work.subtitle);
  const safeCredits = escapeHtml(work.credits);
  const safeTags = escapeHtml(work.tags.join(' · '));
  const safeYear = escapeHtml(work.year);
  const safeBadge = escapeHtml(badgeText);
  const safeAccent = escapeHtml(work.accentLabel || work.tags.join(' · '));

  const mediaHtml = work.thumb
    ? `
      <img
        src="${escapeHtml(work.thumb)}"
        alt="${safeTitle}"
        loading="lazy"
        data-fallback="${escapeHtml(work.fallbackThumb || '')}"
        data-poster-label="${safeAccent}"
        data-poster-title="${safeTitle}"
      />
    `
    : `
      <div class="work-poster-fallback">
        <span class="poster-label">${safeAccent}</span>
        <span class="poster-title">${safeTitle}</span>
      </div>
    `;

  const playButtonHtml = isVideo
    ? `
      <div class="work-play-btn" aria-hidden="true">
        <svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
      </div>
    `
    : '';

  return `
    <article class="work-card" data-id="${escapeHtml(work.id)}" tabindex="0" role="button" aria-label="Abrir ${safeTitle}">
      <div class="work-media">
        <span class="work-overlay-badge">${safeBadge}</span>
        ${mediaHtml}
        ${playButtonHtml}
      </div>
      <div class="work-body">
        <div class="work-meta-row">
          <span>${safeTags}</span>
          <span>${safeYear}</span>
        </div>
        <h3 class="work-title">${safeTitle}</h3>
        <p class="work-subtitle">${safeSubtitle}</p>
        <div class="work-credits">${safeCredits}</div>
      </div>
    </article>
  `;
}

// Render Works Grid
function renderWorks() {
  const filtered =
    state.activePillar === 'todos'
      ? WORKS
      : WORKS.filter(
          (w) =>
            w.pillar === state.activePillar ||
            (w.secondaryPillars && w.secondaryPillars.includes(state.activePillar))
        );

  worksGrid.innerHTML = filtered.map(createWorkCard).join('');

  // Attach image fallback handlers (also catch YouTube 120x90 placeholder)
  worksGrid.querySelectorAll('img').forEach((img) => {
    const applyFallback = () => {
      const fb = img.dataset.fallback;
      if (fb && img.src !== fb) {
        img.src = fb;
        img.dataset.fallback = '';
      } else {
        const poster = document.createElement('div');
        poster.className = 'work-poster-fallback';
        poster.innerHTML = `
          <span class="poster-label">${img.dataset.posterLabel || 'OBRA VISUAL'}</span>
          <span class="poster-title">${img.dataset.posterTitle || ''}</span>
        `;
        img.replaceWith(poster);
      }
    };

    img.addEventListener('error', applyFallback);
    img.addEventListener('load', () => {
      if (img.naturalWidth <= 120 && img.dataset.fallback) {
        applyFallback();
      }
    });
  });

  // Attach click/keyboard handlers
  worksGrid.querySelectorAll('.work-card').forEach((card) => {
    const open = () => {
      const item = WORKS.find((w) => w.id === card.dataset.id);
      if (item) openWorkModal(item);
    };
    card.addEventListener('click', open);
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        open();
      }
    });
  });
}

// Render (re)trato Gallery
function renderRetrato() {
  retratoGallery.innerHTML = RETRATO_SERIES.map(
    (item, index) => `
      <figure class="retrato-item" data-index="${index}" tabindex="0" role="button" aria-label="Ampliar ${item.title}">
        <img src="${item.src}" alt="${item.title} — ${item.note}" decoding="async" />
        <figcaption class="retrato-caption">
          <strong>${item.title}</strong>
          <span>${item.note}</span>
        </figcaption>
      </figure>
    `
  ).join('');

  retratoGallery.querySelectorAll('.retrato-item').forEach((el) => {
    const open = () => {
      const item = RETRATO_SERIES[Number(el.dataset.index)];
      if (!item) return;
      openImageLightbox({
        eyebrow: '(RE)TRATO — EXPERIMENTAÇÕES FOTOGRÁFICAS',
        src: item.src,
        title: item.title,
        subtitle: `${item.note} · Direção e Fotografia: Claudio Brandão`,
        externalUrl: 'https://retratoexperimentacoes.46graus.com/',
        externalLabel: 'Ver projeto completo',
      });
    };
    el.addEventListener('click', open);
    el.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        open();
      }
    });
  });
}

// Open Modal for Work Item
function openWorkModal(work) {
  if (work.mediaType === 'link' && work.externalUrl) {
    window.open(work.externalUrl, '_blank', 'noopener,noreferrer');
    return;
  }

  modalEyebrow.textContent = `${work.tags.join(' · ')} — ${work.year}`;
  modalTitle.textContent = work.title;
  modalSubtitle.textContent = `${work.subtitle} · ${work.credits}`;

  if (work.externalUrl) {
    modalExternal.href = work.externalUrl;
    modalExternal.style.display = 'inline-flex';
    modalExternal.textContent =
      work.mediaType === 'youtube'
        ? 'Abrir no YouTube ↗'
        : work.mediaType === 'vimeo'
        ? 'Abrir no Vimeo ↗'
        : 'Abrir original ↗';
  } else {
    modalExternal.style.display = 'none';
  }

  if (work.mediaType === 'youtube') {
    const ytId = safeMediaId(work.youtubeId);
    modalStage.innerHTML = `
      <div class="modal-video-wrap">
        <iframe
          src="https://www.youtube-nocookie.com/embed/${ytId}?autoplay=1&rel=0&modestbranding=1"
          title="${escapeHtml(work.title)}"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowfullscreen
        ></iframe>
      </div>
    `;
  } else if (work.mediaType === 'vimeo') {
    const vimeoId = safeMediaId(work.vimeoId);
    modalStage.innerHTML = `
      <div class="modal-video-wrap">
        <iframe
          src="https://player.vimeo.com/video/${vimeoId}?autoplay=1&title=0&byline=0&portrait=0"
          title="${escapeHtml(work.title)}"
          allow="autoplay; fullscreen; picture-in-picture"
          allowfullscreen
        ></iframe>
      </div>
    `;
  } else if (work.mediaType === 'image' && work.fullImage) {
    modalStage.innerHTML = `
      <div class="modal-image-wrap">
        <img src="${escapeHtml(work.fullImage)}" alt="${escapeHtml(work.title)}" />
      </div>
    `;
    const img = modalStage.querySelector('img');
    img.addEventListener('error', () => {
      modalStage.innerHTML = `
        <div class="modal-image-wrap" style="padding: 64px 24px; text-align: center;">
          <div>
            <p style="font-family: var(--font-mono); font-size: 0.78rem; color: var(--accent); margin-bottom: 12px;">ARQUIVO EXTERNO</p>
            <p style="color: var(--text-secondary); max-width: 420px;">A pré-visualização incorporada está indisponível. Clique em “Abrir original” abaixo para ver a obra em alta resolução.</p>
          </div>
        </div>
      `;
    });
  } else {
    modalStage.innerHTML = `
      <div class="modal-image-wrap" style="padding: 64px 32px; text-align: center;">
        <div>
          <p style="font-family: var(--font-mono); font-size: 0.78rem; letter-spacing: 0.16em; color: var(--accent); margin-bottom: 12px;">${work.accentLabel || 'CURADORIA'}</p>
          <p style="font-family: var(--font-display); font-size: 2rem; margin-bottom: 12px;">${work.title}</p>
          <p style="color: var(--text-secondary); max-width: 480px; margin: 0 auto;">Este eixo já está estruturado no portfólio. Basta adicionar seus links do YouTube/Vimeo ou imagens em <code>data.js</code> para atualizar automaticamente.</p>
        </div>
      </div>
    `;
  }

  openModal();
}

function openImageLightbox({ eyebrow, src, title, subtitle, externalUrl, externalLabel }) {
  modalEyebrow.textContent = eyebrow;
  modalTitle.textContent = title;
  modalSubtitle.textContent = subtitle;
  modalStage.innerHTML = `
    <div class="modal-image-wrap">
      <img src="${src}" alt="${title}" />
    </div>
  `;
  if (externalUrl) {
    modalExternal.href = externalUrl;
    modalExternal.textContent = `${externalLabel || 'Ver original'} ↗`;
    modalExternal.style.display = 'inline-flex';
  } else {
    modalExternal.style.display = 'none';
  }
  openModal();
}

function openModal() {
  modal.classList.add('open');
  modal.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
}

function closeModal() {
  modal.classList.remove('open');
  modal.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
  // Stop any playing video iframe
  setTimeout(() => {
    if (!modal.classList.contains('open')) {
      modalStage.innerHTML = '';
    }
  }, 300);
}

// Hero Quick Pillar Buttons
document.querySelectorAll('[data-jump-pillar]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const pillar = btn.dataset.jumpPillar;
    state.activePillar = pillar;
    renderFilters();
    renderWorks();
    document.getElementById('obras').scrollIntoView({ behavior: 'smooth' });
  });
});

// Hero "Assistir Seleção" CTA
const heroWatchBtn = document.getElementById('heroWatchBtn');
if (heroWatchBtn) {
  heroWatchBtn.addEventListener('click', () => {
    const featuredVideo = WORKS.find((w) => w.id === 'cinema-coca-cola') || WORKS[0];
    openWorkModal(featuredVideo);
  });
}

// Modal close events
modalClose.addEventListener('click', closeModal);
modal.addEventListener('click', (e) => {
  if (e.target === modal) closeModal();
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && modal.classList.contains('open')) {
    closeModal();
  }
});

// Scroll Effects
window.addEventListener(
  'scroll',
  () => {
    const scrollY = window.scrollY;
    header.classList.toggle('scrolled', scrollY > 40);

    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? (scrollY / docHeight) * 100 : 0;
    progressBar.style.width = `${Math.min(100, Math.max(0, pct))}%`;
  },
  { passive: true }
);

// Mobile Navigation Toggle
navToggle.addEventListener('click', () => {
  navLinks.classList.toggle('open');
});
navLinks.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => navLinks.classList.remove('open'));
});

// IntersectionObserver Reveal (low threshold + immediate fallback)
const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.01, rootMargin: '0px 0px -20px 0px' }
);

document.querySelectorAll('.reveal').forEach((el) => observer.observe(el));

// Initialize
renderFilters();
renderWorks();
renderRetrato();
})();
