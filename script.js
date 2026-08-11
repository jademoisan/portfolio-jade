/* ==========================================================================
   Jade Moisan — Portfolio Scripts
   Navigation + Project Viewer (Lightbox)
   ========================================================================== */

(function () {
  'use strict';

  /* --- Navigation --- */
  const navToggle = document.getElementById('navToggle');
  const mainNav = document.getElementById('mainNav');
  const header = document.getElementById('header');

  if (navToggle && mainNav) {
    navToggle.addEventListener('click', () => {
      const isOpen = mainNav.classList.toggle('nav--open');
      navToggle.classList.toggle('nav-toggle--active');
      navToggle.setAttribute('aria-expanded', isOpen);
      navToggle.setAttribute('aria-label', isOpen ? 'Fermer le menu' : 'Ouvrir le menu');
    });

    mainNav.querySelectorAll('.nav__link').forEach((link) => {
      link.addEventListener('click', () => {
        mainNav.classList.remove('nav--open');
        navToggle.classList.remove('nav-toggle--active');
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  if (header) {
    window.addEventListener('scroll', () => {
      header.classList.toggle('header--scrolled', window.scrollY > 20);
    }, { passive: true });
  }

  /* --- Cloudinary Portfolio Assets --- */
  const CLOUDINARY_CLOUD = 'du9ccy6mz';
  const CLOUDINARY_PORTFOLIO = 'portfolio-jade';
  const COVER_PLACEHOLDER = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='450' viewBox='0 0 800 450'%3E%3Crect fill='%23e8e8e8' width='800' height='450'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' fill='%23999' font-family='sans-serif' font-size='14'%3EImage %C3%A0 venir%3C/text%3E%3C/svg%3E";

  function normalizePortfolioFilename(file, defaultExt = '.jpg') {
    if (!file) return `cover${defaultExt}`;

    if (/\.[a-z0-9]+$/i.test(file)) {
      return file;
    }

    return `${file}${defaultExt}`;
  }

  function cloudPortfolioImage(folder, file, transforms = 'f_auto,q_auto') {
    const normalizedFile = normalizePortfolioFilename(file);
    const path = [CLOUDINARY_PORTFOLIO, folder, normalizedFile]
      .map((segment) => encodeURIComponent(segment))
      .join('/');
    return `https://res.cloudinary.com/${CLOUDINARY_CLOUD}/image/upload/${transforms}/${path}`;
  }

  function createProject({
    id,
    title,
    category,
    description = '',
    cloudFolder,
    cover,
    mediaList = [],
    vimeoUrl,
    legacyCoverUrl,
  }) {
    const normalizedCover = normalizePortfolioFilename(cover || `${id}-cover.jpg`);
    const normalizedGallery = mediaList.map((file) => normalizePortfolioFilename(file));

    return {
      id,
      title,
      category,
      description,
      cloudFolder,
      cover: normalizedCover,
      mediaList: normalizedGallery,
      legacyCoverUrl,
      coverUrl: cloudPortfolioImage(cloudFolder, normalizedCover, 'f_auto,q_auto,w_800'),
      vimeoUrl,
      media: normalizedGallery.map((file) => ({
        type: 'image',
        src: cloudPortfolioImage(cloudFolder, file),
      })),
    };
  }

  /* --- Projects Data (Decap CMS / projects.json) --- */
  const PROJECTS_DATA_URL = 'data/projects.json';
  let projectsData = [];

  function normalizeMediaListItem(item) {
    if (typeof item === 'string') {
      return item;
    }

    if (item?.image) {
      return item.image;
    }

    if (item?.url) {
      return item.url;
    }

    return null;
  }

  function normalizeCmsProject(entry) {
    const mediaList = (entry.mediaList || [])
      .map(normalizeMediaListItem)
      .filter(Boolean);

    return {
      id: entry.id,
      title: entry.title,
      category: entry.category,
      description: entry.description || '',
      vimeoUrl: entry.vimeoUrl || '',
      coverUrl: entry.coverUrl || '',
      media: mediaList.map((src) => ({ type: 'image', src })),
    };
  }

  async function loadProjectsData() {
    try {
      const response = await fetch(PROJECTS_DATA_URL, { cache: 'no-cache' });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const payload = await response.json();
      const entries = Array.isArray(payload) ? payload : payload.projects;

      if (!Array.isArray(entries)) {
        throw new Error('Format projects.json invalide');
      }

      projectsData = entries.map(normalizeCmsProject);
    } catch (error) {
      console.warn('[Portfolio] Impossible de charger data/projects.json.', error);
      projectsData = [];
    }
  }

  function initPortfolioApp() {
  const IN_PROGRESS_PASSWORD = 'Jade2026';
  const IN_PROGRESS_SESSION_KEY = 'jade-portfolio-in-progress-unlocked';
  const IN_PROGRESS_CATEGORY = 'en-cours';
  const CATEGORY_LABELS = {
    storyboard: 'Storyboard',
    decor: 'Layout & BG',
    'en-cours': 'En cours',
  };
  const STORYBOARD_PAGE_PROJECT_IDS = [
    'repeuple',
    'decollage-de-nos-souvenirs',
    'la-laine-sur-le-dos',
  ];
  const DECOR_PAGE_PROJECT_IDS = [
    'city-bug',
    'hors-jeu',
    'deux-voisins',
    'frankenstein',
    'flapacha',
    'jour-de-fete',
  ];

  function getProjectById(id) {
    return projectsData.find((project) => project.id === id);
  }

  function getProjectCategoryLabel(project) {
    return CATEGORY_LABELS[project.category] || project.category;
  }

  function getProjectsByCategory(category) {
    return projectsData.filter((project) => project.category === category);
  }

  function getProjectsForCategoryPage(category) {
    const pageProjectIds = category === 'storyboard'
      ? STORYBOARD_PAGE_PROJECT_IDS
      : category === 'decor'
        ? DECOR_PAGE_PROJECT_IDS
        : null;

    if (!pageProjectIds) {
      return getProjectsByCategory(category);
    }

    return pageProjectIds
      .map((id) => getProjectById(id))
      .filter(Boolean);
  }

  function getProjectCardCoverSrc(project) {
    const coverSrc = getProjectCoverSrc(project);
    if (!coverSrc) {
      return COVER_PLACEHOLDER;
    }

    return getCloudinaryThumbUrl(coverSrc);
  }

  function getInProgressPageElements() {
    return {
      accessGate: document.getElementById('accessGate'),
      inProgressContent: document.getElementById('inProgressContent'),
      inProgressGrid: document.getElementById('inProgressGrid'),
      accessGateForm: document.getElementById('accessGateForm'),
      accessPassword: document.getElementById('accessPassword'),
      accessGateError: document.getElementById('accessGateError'),
    };
  }

  function isInProgressPage() {
    const { accessGate, inProgressContent, inProgressGrid } = getInProgressPageElements();
    return Boolean(accessGate && inProgressContent && inProgressGrid);
  }

  function getInProgressProjects() {
    return projectsData.filter((project) => project.category === IN_PROGRESS_CATEGORY);
  }

  function getCloudinaryThumbUrl(src) {
    if (!src || !src.includes('res.cloudinary.com/') || !src.includes('/image/upload/')) {
      return src;
    }

    const marker = '/image/upload/';
    const markerIndex = src.indexOf(marker);
    const prefix = src.slice(0, markerIndex + marker.length);
    let suffix = src.slice(markerIndex + marker.length);

    if (!suffix.startsWith('v') && suffix.includes('/')) {
      const segments = suffix.split('/');
      let index = 0;

      while (index < segments.length) {
        const segment = segments[index];
        const isTransform = segment.includes(',') || /^[a-z0-9_]+_[a-z0-9_,]+$/i.test(segment);

        if (/^v\d+$/.test(segment)) {
          suffix = segments.slice(index).join('/');
          break;
        }

        if (isTransform) {
          index += 1;
          continue;
        }

        suffix = segments.slice(index).join('/');
        break;
      }
    }

    return `${prefix}f_auto,q_auto,w_800/${suffix}`;
  }

  function getProjectCoverCandidates(project) {
    const candidates = [];

    if (project.coverUrl) {
      candidates.push(getCloudinaryThumbUrl(project.coverUrl));
      candidates.push(project.coverUrl);
    }

    if (project.cloudFolder) {
      const slugCover = `${project.id}-cover.jpg`;
      const coverFile = project.cover || slugCover;

      candidates.push(
        cloudPortfolioImage(project.cloudFolder, coverFile, 'f_auto,q_auto,w_800'),
        cloudPortfolioImage(project.cloudFolder, slugCover, 'f_auto,q_auto,w_800'),
        cloudPortfolioImage(project.cloudFolder, `${project.id}-cover.png`, 'f_auto,q_auto,w_800'),
        cloudPortfolioImage(project.cloudFolder, 'cover.jpg', 'f_auto,q_auto,w_800'),
        cloudPortfolioImage(project.cloudFolder, 'cover.png', 'f_auto,q_auto,w_800'),
      );

      (project.mediaList || []).forEach((file) => {
        candidates.push(cloudPortfolioImage(project.cloudFolder, file, 'f_auto,q_auto,w_800'));

        const baseName = file.replace(/\.[a-z0-9]+$/i, '');
        if (baseName !== file) {
          candidates.push(cloudPortfolioImage(project.cloudFolder, `${baseName}.png`, 'f_auto,q_auto,w_800'));
        }
      });
    }

    if (project.legacyCoverUrl) {
      candidates.push(getCloudinaryThumbUrl(project.legacyCoverUrl));
    }

    const firstImage = project.media?.find((item) => item.type === 'image');
    if (firstImage?.src) {
      candidates.push(getCloudinaryThumbUrl(firstImage.src));
    }

    candidates.push(COVER_PLACEHOLDER);

    return [...new Set(candidates.filter(Boolean))];
  }

  function getProjectCoverSrc(project) {
    if (project.coverUrl) {
      return project.coverUrl;
    }

    if (project.cloudFolder) {
      const coverFile = project.cover || `${project.id}-cover.jpg`;
      return cloudPortfolioImage(project.cloudFolder, coverFile);
    }

    if (project.legacyCoverUrl) {
      return project.legacyCoverUrl;
    }

    return null;
  }

  function slideImageSourcesMatch(left, right) {
    if (!left || !right) return false;
    if (left === right) return true;

    const leftPath = left.split('/upload/')[1] || left;
    const rightPath = right.split('/upload/')[1] || right;

    return leftPath === rightPath;
  }

  function applyImageWithFallback(img, urls) {
    let index = 0;

    const tryNext = () => {
      if (index >= urls.length) {
        img.onerror = null;
        return;
      }

      img.src = urls[index];
      index += 1;
    };

    img.onload = () => {
      img.onerror = null;
    };
    img.onerror = tryNext;
    tryNext();
  }

  function getVisibleProjectCards() {
    return Array.from(document.querySelectorAll('.project-card[data-project-id]'));
  }

  function syncProjectCardCovers(cards = getVisibleProjectCards()) {
    cards.forEach((card) => {
      const project = getProjectById(card.dataset.projectId);
      if (!project) return;

      const img = card.querySelector('.project-card__media img');
      if (!img) return;

      img.alt = project.title;
      applyImageWithFallback(img, getProjectCoverCandidates(project));

      const categoryEl = card.querySelector('.project-card__category');
      if (categoryEl) {
        categoryEl.textContent = getProjectCategoryLabel(project);
      }
    });
  }

  if (!isInProgressPage()) {
    syncProjectCardCovers();
  }

  /* --- Project Viewer --- */
  const lightbox = document.getElementById('lightbox');
  const lightboxMedia = document.getElementById('lightboxMedia');
  let lightboxVimeo = document.getElementById('lightboxVimeo');
  const lightboxDots = document.getElementById('lightboxDots');
  const lightboxTitle = document.getElementById('lightboxTitle');
  const lightboxCategory = document.getElementById('lightboxCategory');
  const lightboxDescription = document.getElementById('lightboxDescription');
  const lightboxClose = document.getElementById('lightboxClose');
  const lightboxPrev = document.getElementById('lightboxPrev');
  const lightboxNext = document.getElementById('lightboxNext');
  const lightboxNextProject = document.getElementById('lightboxNextProject');
  const lightboxOverlay = lightbox?.querySelector('.lightbox__overlay');

  let currentProjectIndex = 0;
  let currentMediaIndex = 0;
  let activeVideo = null;
  let mediaLoadToken = 0;
  const preloadedUrls = new Set();

  if (lightbox) {

  if (!lightboxVimeo && lightboxMedia) {
    lightboxVimeo = document.createElement('div');
    lightboxVimeo.id = 'lightboxVimeo';
    lightboxVimeo.className = 'lightbox__vimeo';
    lightboxVimeo.hidden = true;
    lightboxMedia.parentNode.insertBefore(lightboxVimeo, lightboxMedia);
  }

  const CLOUDINARY_TRANSFORMS = 'f_auto,q_auto,w_1600';

  function optimizeCloudinaryImageUrl(src) {
    if (!src || !src.includes('res.cloudinary.com/') || !src.includes('/image/upload/')) {
      return src;
    }

    const marker = '/image/upload/';
    const markerIndex = src.indexOf(marker);
    const prefix = src.slice(0, markerIndex + marker.length);
    let suffix = src.slice(markerIndex + marker.length);

    if (!suffix.startsWith('v') && suffix.includes('/')) {
      const segments = suffix.split('/');
      const cleaned = [];
      let index = 0;

      while (index < segments.length) {
        const segment = segments[index];
        const isTransform = segment.includes(',') || /^[a-z0-9_]+_[a-z0-9_,]+$/i.test(segment);

        if (/^v\d+$/.test(segment)) {
          cleaned.push(...segments.slice(index));
          break;
        }

        if (isTransform) {
          index += 1;
          continue;
        }

        cleaned.push(...segments.slice(index));
        break;
      }

      suffix = cleaned.join('/');
    }

    return `${prefix}${CLOUDINARY_TRANSFORMS}/${suffix}`;
  }

  function getMediaUrl(media) {
    if (media.type === 'image') {
      return optimizeCloudinaryImageUrl(media.src);
    }
    return media.src;
  }

  function preloadImage(url) {
    if (!url || preloadedUrls.has(url)) return;

    preloadedUrls.add(url);
    const img = new Image();
    img.decoding = 'async';
    img.src = url;
  }

  function preloadAdjacentMedia() {
    const project = getCurrentProject();
    const slides = getProjectSlides(project);

    if (slides.length > 1) {
      const nextSlide = slides[(currentMediaIndex + 1) % slides.length];
      if (nextSlide.type === 'image') {
        preloadImage(getMediaUrl(nextSlide));
      }
    }

    const nextProjectIndex = getNextProjectIndex();
    const nextProject = projectsData[nextProjectIndex];
    const nextSlides = getProjectSlides(nextProject);
    const firstImageSlide = nextSlides.find((slide) => slide.type === 'image');
    if (firstImageSlide) {
      preloadImage(getMediaUrl(firstImageSlide));
    }
  }

  function getPageProjectIndices() {
    return getVisibleProjectCards()
      .map((card) => resolveProjectFromCard(card))
      .filter((index) => index !== -1);
  }

  function getNextProjectIndex(projectIndex = currentProjectIndex) {
    const pageIndices = getPageProjectIndices();

    if (pageIndices.length === 0) {
      return (projectIndex + 1) % projectsData.length;
    }

    const currentPos = pageIndices.indexOf(projectIndex);
    if (currentPos === -1) {
      return pageIndices[0];
    }

    return pageIndices[(currentPos + 1) % pageIndices.length];
  }

  function showMediaLoader() {
    lightboxMedia.classList.add('lightbox__media--loading');
    lightboxMedia.innerHTML = '';

    const loader = document.createElement('div');
    loader.className = 'lightbox__loader';
    loader.setAttribute('aria-hidden', 'true');

    const spinner = document.createElement('span');
    spinner.className = 'lightbox__spinner';
    loader.appendChild(spinner);
    lightboxMedia.appendChild(loader);
  }

  function revealMediaElement(element, type) {
    lightboxMedia.classList.remove('lightbox__media--loading');
    lightboxMedia.innerHTML = '';
    lightboxMedia.appendChild(element);

    if (type === 'image') {
      bindLightboxImageFullscreen(element);
    }

    requestAnimationFrame(() => {
      element.classList.add(type === 'video' ? 'lightbox__video--visible' : 'lightbox__image--visible');
    });
  }

  function getProjectIndexById(id) {
    return projectsData.findIndex((project) => project.id === id);
  }

  function resolveProjectFromCard(card) {
    const projectId = card.dataset.projectId;
    if (!projectId) return -1;
    return getProjectIndexById(projectId);
  }

  function getGalleryMedia(project) {
    return project.media || [];
  }

  function getProjectSlides(project) {
    const slides = [];

    if (projectHasVimeo(project)) {
      slides.push({ type: 'vimeo', src: project.vimeoUrl });
    }

    const coverSrc = getProjectCoverSrc(project);
    if (coverSrc) {
      slides.push({ type: 'image', src: coverSrc, isCover: true });
    }

    getGalleryMedia(project).forEach((item) => {
      if (item.type === 'image' && coverSrc && slideImageSourcesMatch(item.src, coverSrc)) {
        return;
      }
      slides.push(item);
    });

    return slides;
  }

  function projectHasVimeo(project) {
    return Boolean(project?.vimeoUrl);
  }

  function getCurrentProject() {
    return projectsData[currentProjectIndex];
  }

  function stopActiveVideo() {
    if (activeVideo) {
      activeVideo.pause();
      activeVideo.removeAttribute('src');
      activeVideo.load();
      activeVideo = null;
    }
  }

  function clearMediaContainer() {
    exitImageFullscreen();

    const iframe = lightboxMedia?.querySelector('iframe');
    if (iframe) {
      iframe.src = '';
    }

    if (lightboxMedia) {
      lightboxMedia.classList.remove('lightbox__media--loading');
      lightboxMedia.innerHTML = '';
      lightboxMedia.hidden = false;
    }

    if (lightboxVimeo) {
      lightboxVimeo.innerHTML = '';
      lightboxVimeo.hidden = true;
    }
  }

  function exitImageFullscreen() {
    if (!document.fullscreenElement) return;
    document.exitFullscreen().catch(() => {});
  }

  function toggleImageFullscreen(img) {
    if (!img) return;

    if (document.fullscreenElement === img) {
      exitImageFullscreen();
      return;
    }

    const requestFullscreen = img.requestFullscreen
      || img.webkitRequestFullscreen
      || img.msRequestFullscreen;

    if (!requestFullscreen) return;

    requestFullscreen.call(img).catch(() => {});
  }

  function bindLightboxImageFullscreen(img) {
    img.classList.add('lightbox__image--zoomable');
    img.setAttribute('role', 'button');
    img.setAttribute('tabindex', '0');
    img.setAttribute('aria-label', `${img.alt} — afficher en plein écran`);

    img.addEventListener('click', (event) => {
      event.stopPropagation();
      toggleImageFullscreen(img);
    });

    img.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        event.stopPropagation();
        toggleImageFullscreen(img);
      }
    });
  }

  function renderSlide() {
    const project = getCurrentProject();
    const slides = getProjectSlides(project);
    const loadToken = ++mediaLoadToken;

    stopActiveVideo();
    clearMediaContainer();

    if (slides.length === 0) {
      lightboxMedia.hidden = true;
      return;
    }

    if (currentMediaIndex >= slides.length) {
      currentMediaIndex = 0;
    }

    const slide = slides[currentMediaIndex];

    if (slide.type === 'vimeo') {
      const wrapper = document.createElement('div');
      wrapper.className = 'lightbox__vimeo-inner';

      const iframe = document.createElement('iframe');
      iframe.src = slide.src;
      iframe.width = '100%';
      iframe.height = '100%';
      iframe.setAttribute('frameborder', '0');
      iframe.setAttribute('allow', 'autoplay; fullscreen; picture-in-picture');
      iframe.setAttribute('allowfullscreen', '');
      iframe.title = `${project.title} — Vimeo`;

      wrapper.appendChild(iframe);
      lightboxMedia.appendChild(wrapper);
      preloadAdjacentMedia();
      return;
    }

    showMediaLoader();

    if (slide.type === 'video') {
      const video = document.createElement('video');
      video.className = 'lightbox__video';
      video.controls = true;
      video.autoplay = true;
      video.loop = true;
      video.muted = true;
      video.playsInline = true;
      video.preload = 'auto';
      video.src = slide.src;
      video.setAttribute('aria-label', `${project.title} — vidéo`);

      const onReady = () => {
        if (loadToken !== mediaLoadToken) return;
        activeVideo = video;
        revealMediaElement(video, 'video');
        video.play().catch(() => {});
      };

      video.addEventListener('loadeddata', onReady, { once: true });
      video.addEventListener('error', () => {
        if (loadToken !== mediaLoadToken) return;
        revealMediaElement(video, 'video');
      }, { once: true });
    } else {
      const url = getMediaUrl(slide);
      const img = new Image();
      img.className = 'lightbox__image';
      img.alt = slide.isCover ? `${project.title} — couverture` : project.title;
      img.decoding = 'async';

      img.onload = () => {
        if (loadToken !== mediaLoadToken) return;
        revealMediaElement(img, 'image');
      };

      img.onerror = () => {
        if (loadToken !== mediaLoadToken) return;
        revealMediaElement(img, 'image');
      };

      img.src = url;
    }

    preloadAdjacentMedia();
  }

  function renderDots() {
    const project = getCurrentProject();
    const slides = getProjectSlides(project);
    lightboxDots.innerHTML = '';

    if (slides.length <= 1) {
      lightboxDots.hidden = true;
      return;
    }

    lightboxDots.hidden = false;

    slides.forEach((slide, index) => {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'lightbox__dot';
      dot.setAttribute('role', 'tab');
      dot.setAttribute(
        'aria-label',
        slide.type === 'vimeo'
          ? `Vidéo — diapositive ${index + 1} sur ${slides.length}`
          : slide.isCover
            ? `Couverture — diapositive ${index + 1} sur ${slides.length}`
            : `Diapositive ${index + 1} sur ${slides.length}`,
      );
      dot.setAttribute('aria-selected', index === currentMediaIndex ? 'true' : 'false');

      if (index === currentMediaIndex) {
        dot.classList.add('lightbox__dot--active');
      }

      dot.addEventListener('click', () => {
        currentMediaIndex = index;
        updateViewer();
      });

      lightboxDots.appendChild(dot);
    });
  }

  function renderInfo() {
    const project = getCurrentProject();

    lightboxTitle.textContent = project.title;
    lightboxCategory.textContent = getProjectCategoryLabel(project);
    lightboxDescription.textContent = project.description || '';
    lightboxDescription.hidden = !project.description;
  }

  function updateNavVisibility() {
    const slides = getProjectSlides(getCurrentProject());
    const hasMultipleSlides = slides.length > 1;
    lightboxPrev.hidden = !hasMultipleSlides;
    lightboxNext.hidden = !hasMultipleSlides;

    const pageIndices = getPageProjectIndices();
    const showNextProject = pageIndices.length > 1;
    lightboxNextProject.hidden = !showNextProject;

    if (showNextProject) {
      const nextProject = projectsData[getNextProjectIndex()];
      lightboxNextProject.innerHTML = `Projet suivant <span aria-hidden="true">→</span>`;
      lightboxNextProject.setAttribute('aria-label', `Passer au projet ${nextProject.title}`);
    }
  }

  function updateViewer() {
    renderInfo();
    renderDots();
    updateNavVisibility();
    renderSlide();
  }

  function openProject(projectIndex, mediaIndex = 0) {
    currentProjectIndex = projectIndex;
    currentMediaIndex = mediaIndex;

    lightbox.classList.add('lightbox--open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.classList.add('lightbox-open');

    renderInfo();
    renderDots();
    updateNavVisibility();
    renderSlide();

    lightboxClose.focus();
  }

  function closeLightbox() {
    mediaLoadToken += 1;
    exitImageFullscreen();
    lightbox.classList.remove('lightbox--open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('lightbox-open');
    stopActiveVideo();
    clearMediaContainer();

    setTimeout(() => {
      lightboxDots.innerHTML = '';
    }, 400);
  }

  function goToPrevMedia() {
    const slides = getProjectSlides(getCurrentProject());
    if (slides.length === 0) return;
    currentMediaIndex = (currentMediaIndex - 1 + slides.length) % slides.length;
    updateViewer();
  }

  function goToNextMedia() {
    const slides = getProjectSlides(getCurrentProject());
    if (slides.length === 0) return;
    currentMediaIndex = (currentMediaIndex + 1) % slides.length;
    updateViewer();
  }

  function goToNextProject() {
    currentProjectIndex = getNextProjectIndex();
    currentMediaIndex = 0;
    updateViewer();
  }

  function bindProjectCardListeners(cards = getVisibleProjectCards()) {
    cards.forEach((card) => {
      const trigger = card.querySelector('.project-card__link');
      if (!trigger || trigger.dataset.bound === 'true') return;

      trigger.dataset.bound = 'true';

      trigger.addEventListener('click', () => {
        const projectIndex = resolveProjectFromCard(card);
        if (projectIndex === -1) return;

        const project = projectsData[projectIndex];
        const slides = getProjectSlides(project);
        const firstImageSlide = slides.find((slide) => slide.type === 'image');
        if (firstImageSlide) {
          preloadImage(getMediaUrl(firstImageSlide));
        }

        openProject(projectIndex, 0);
      });
    });
  }

  function createProjectCardMarkup(project) {
    const categoryLabel = getProjectCategoryLabel(project);
    const coverSrc = getProjectCardCoverSrc(project);

    return `
      <article class="project-card" data-project-id="${project.id}">
        <button type="button" class="project-card__link" aria-label="Voir ${project.title} en grand format">
          <div class="project-card__media">
            <img src="${coverSrc}" alt="${project.title}" loading="lazy" decoding="async">
          </div>
          <div class="project-card__info">
            <h3 class="project-card__title">${project.title}</h3>
            <p class="project-card__category">${categoryLabel}</p>
          </div>
        </button>
      </article>
    `;
  }

  function renderProjectGrid(projects, gridId = 'projectsGrid') {
    if (isInProgressPage() && gridId === 'projectsGrid') {
      return;
    }

    const grid = document.getElementById(gridId);
    if (!grid) return;

    grid.innerHTML = projects.map((project) => createProjectCardMarkup(project)).join('');
    syncProjectCardCovers();
  }

  function renderCategoryGrid(category) {
    renderProjectGrid(getProjectsForCategoryPage(category), 'projectsGrid');
  }

  function initCategoryPage() {
    const category = document.body.dataset.filterCategory;
    if (!category || isInProgressPage()) return;

    renderCategoryGrid(category);
  }

  function renderInProgressGrid() {
    if (!isInProgressPage()) return;

    renderProjectGrid(getInProgressProjects(), 'inProgressGrid');
  }

  function initInProgressPage() {
    if (!isInProgressPage()) return;

    const {
      accessGate,
      inProgressContent,
      accessGateForm,
      accessPassword,
      accessGateError,
    } = getInProgressPageElements();

    if (!accessGate || !inProgressContent || !accessGateForm || !accessPassword) return;

    function unlockInProgressPage() {
      accessGate.hidden = true;
      inProgressContent.hidden = false;
      renderInProgressGrid();
      bindProjectCardListeners();
    }

    if (sessionStorage.getItem(IN_PROGRESS_SESSION_KEY) === 'true') {
      unlockInProgressPage();
      return;
    }

    accessGateForm.addEventListener('submit', (event) => {
      event.preventDefault();

      if (accessGateError) {
        accessGateError.hidden = true;
      }

      if (accessPassword.value === IN_PROGRESS_PASSWORD) {
        sessionStorage.setItem(IN_PROGRESS_SESSION_KEY, 'true');
        accessPassword.value = '';
        unlockInProgressPage();
        return;
      }

      if (accessGateError) {
        accessGateError.hidden = false;
      }

      accessPassword.focus();
    });
  }

  initCategoryPage();
  initInProgressPage();
  bindProjectCardListeners();

  lightboxClose?.addEventListener('click', closeLightbox);
  lightboxOverlay?.addEventListener('click', closeLightbox);
  lightboxPrev?.addEventListener('click', (e) => {
    e.stopPropagation();
    goToPrevMedia();
  });
  lightboxNext?.addEventListener('click', (e) => {
    e.stopPropagation();
    goToNextMedia();
  });
  lightboxNextProject?.addEventListener('click', (e) => {
    e.stopPropagation();
    goToNextProject();
  });

  lightbox.addEventListener('click', (e) => {
    const clickedInsideContent = e.target.closest('.lightbox__content');
    const clickedControl = e.target.closest('.lightbox__close, .lightbox__nav, .lightbox__next-project');
    if (!clickedInsideContent && !clickedControl) {
      closeLightbox();
    }
  });

  lightbox.querySelector('.lightbox__content')?.addEventListener('click', (e) => {
    e.stopPropagation();
  });

  document.addEventListener('keydown', (e) => {
    if (!lightbox.classList.contains('lightbox--open')) return;

    switch (e.key) {
      case 'Escape':
        if (document.fullscreenElement) {
          exitImageFullscreen();
          break;
        }
        closeLightbox();
        break;
      case 'ArrowLeft':
        goToPrevMedia();
        break;
      case 'ArrowRight':
        goToNextMedia();
        break;
    }
  });

  }

  }

  loadProjectsData().then(initPortfolioApp);

})();
