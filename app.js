(() => {
  'use strict';
  const projects = window.PORTFOLIO_PROJECTS;
  const main = document.getElementById('main');
  const dialog = document.getElementById('viewer');
  const image = document.getElementById('viewer-image');
  const thumbnails = document.getElementById('viewer-thumbnails');
  const sections = {
    prezentatsii: {title: 'Презентации'},
    otchety: {title: 'Отчёты', text: 'Здесь появятся выбранные отчёты и многостраничные документы.'},
    saity: {title: 'Сайты', text: 'Здесь появятся выбранные сайты и интерфейсы.'},
    pechat: {title: 'Печатные материалы', text: 'Здесь появятся книги, журналы и другие печатные работы.'},
    infografika: {title: 'Инфографика', text: 'Здесь появятся выбранные схемы и визуализации данных.'},
    'obo-mne': {title: 'Обо мне'}
  };
  let currentProject = null;
  let currentSlide = 0;
  let lastFocus = null;
  let touchStart = null;
  const escapeHTML = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const projectMeta = project => [project.company, project.year].filter(Boolean).join(' · ');
  const mediaLabels = project => project.mediaType === 'pages'
    ? {single:'Страница', plural:'Страницы', previous:'Предыдущая страница', next:'Следующая страница', choose:'Выбрать страницу'}
    : project.mediaType === 'cards'
      ? {single:'Карточка', plural:'Карточки', previous:'Предыдущая карточка', next:'Следующая карточка', choose:'Выбрать карточку'}
      : {single:'Слайд', plural:'Слайды', previous:'Предыдущий слайд', next:'Следующий слайд', choose:'Выбрать слайд'};
  const buttonImage = (project, index) => {
    const slide = project.slides[index];
    const width = slide.width || project.imageWidth || 1600;
    const height = slide.height || project.imageHeight || 900;
    return `<button type="button" class="image-button gallery-slide" style="--slide-ratio:${width}/${height}" data-project="${project.id}" data-slide="${index}" aria-label="${escapeHTML('Открыть: ' + slide.alt)}"><img src="${slide.src}" alt="${escapeHTML(slide.alt)}" width="${width}" height="${height}" loading="${index === 0 ? 'eager' : 'lazy'}" decoding="async"><span class="image-action" aria-hidden="true">Смотреть ↗</span></button>`;
  };
  function projectHTML(project) {
    return `<article class="project" id="project-${project.id}" aria-labelledby="title-${project.id}">
      <div class="project-caption"><div class="project-heading"><h2 id="title-${project.id}">${project.url ? `<a class="project-title-link" href="${escapeHTML(project.url)}" target="_blank" rel="noopener noreferrer">${escapeHTML(project.title)} <span aria-hidden="true">↗</span></a>` : escapeHTML(project.title)}</h2>${projectMeta(project) ? `<p class="company-year">${escapeHTML(projectMeta(project))}</p>` : ''}${project.description ? `<p class="project-description">${escapeHTML(project.description)}</p>` : ''}${project.audience ? `<p class="audience">${escapeHTML(project.audience)}</p>` : ''}</div>
      <div class="project-details">${project.tools?.length ? `<p><span class="detail-label">Программы</span> ${escapeHTML(project.tools.join(', '))}</p>` : ''}${project.duration ? `<p><span class="detail-label">Срок работы</span> ${escapeHTML(project.duration)}</p>` : ''}${project.ai ? `<p>${escapeHTML(project.ai)}</p>` : ''}${project.note ? `<p class="project-note">${escapeHTML(project.note)}</p>` : ''}</div></div>
      <div class="gallery-toolbar"><p class="gallery-counter" aria-live="polite" aria-atomic="true">1 / ${project.slides.length}</p><div class="gallery-arrows"><button type="button" class="gallery-arrow" data-carousel-step="-1" aria-label="${mediaLabels(project).previous} проекта ${escapeHTML(project.title)}" disabled>←</button><button type="button" class="gallery-arrow" data-carousel-step="1" aria-label="${mediaLabels(project).next} проекта ${escapeHTML(project.title)}">→</button></div></div>
      <div class="gallery-track${project.mediaType === 'pages' ? ' gallery-track--pages' : ''}" id="gallery-${project.id}" tabindex="0" role="region" aria-roledescription="карусель" aria-label="${mediaLabels(project).plural} проекта ${escapeHTML(project.title)}" data-current="0">${project.slides.map((slide,index) => buttonImage(project,index)).join('')}</div>
    </article>`;
  }
  function setupGalleries() {
    main.querySelectorAll('.gallery-track').forEach(track => {
      let scheduled = false;
      const update = () => {
        const cards = [...track.querySelectorAll('.gallery-slide')];
        let selected = 0;
        let distance = Infinity;
        cards.forEach((card,index) => {const delta = Math.abs(card.offsetLeft - track.scrollLeft);if(delta < distance){distance = delta;selected = index;}});
        track.dataset.current = String(selected);
        const project = track.closest('.project');
        project.querySelector('.gallery-counter').textContent = `${selected + 1} / ${cards.length}`;
        project.querySelector('[data-carousel-step="-1"]').disabled = selected === 0;
        project.querySelector('[data-carousel-step="1"]').disabled = selected === cards.length - 1;
        scheduled = false;
      };
      track.addEventListener('scroll', () => {if(!scheduled){scheduled = true;requestAnimationFrame(update);}}, {passive:true});
      track.addEventListener('keydown', event => {
        if(event.key === 'ArrowRight' || event.key === 'ArrowLeft') {event.preventDefault();moveGallery(track,event.key === 'ArrowRight' ? 1 : -1);}
      });
      update();
    });
  }
  function moveGallery(track,step) {
    const cards = [...track.querySelectorAll('.gallery-slide')];
    const next = Math.max(0,Math.min(cards.length - 1,Number(track.dataset.current) + step));
    track.scrollTo({left:cards[next].offsetLeft,behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
  }
  function aboutHTML() {
    return `<div class="about-layout">
      <div class="about-main">
        <p>Я Екатерина Можелянская, графический и цифровой дизайнер.</p>
        <p>Люблю сложную типографику, книги и журналы. Работаю с презентациями, отчётами и интерфейсами, в которых нужно сделать большой объём информации понятным.</p>
        <p>Живу в Москве, работаю удалённо.</p>
      </div>
      <section class="education" aria-labelledby="experience-title">
        <h2 id="experience-title">Опыт работы</h2>
        <div class="education-item"><p class="education-dates">2022–2023</p><h3>НИУ ВШЭ, Центр поддержки проектной деятельности</h3><p>Дизайнер, администратор сайтов</p></div>
        <div class="education-item"><p class="education-dates">2023–2025</p><h3>Горстройзаказчик</h3><p>Дизайнер-верстальщик и корректор</p></div>
        <div class="education-item"><p class="education-dates">2024 — настоящее время</p><h3>Газинформсервис</h3><p>Универсальный дизайнер</p></div>
        <div class="education-item"><p class="education-dates">Дополнительно</p><p>Фриланс-проекты для Positive Technologies, Skolkovo Tech, Яндекс и других.</p></div>
      </section>
      <section class="education" aria-labelledby="education-title">
        <h2 id="education-title">Образование</h2>
        <div class="education-item"><p class="education-dates">2018–2022</p><h3>НИУ ВШЭ, Москва</h3><p>Бакалавриат «Медиакоммуникации»</p></div>
        <div class="education-item"><p class="education-dates">С 2025 года</p><h3>НИУ ВШЭ, Москва</h3><p>Магистратура «Русская литература и компаративистика»</p></div>
      </section>
      <section class="profile-section" aria-labelledby="languages-title">
        <h2 id="languages-title">Знание языков</h2>
        <ul class="about-list" role="list"><li>Английский — C1</li><li>Немецкий — B2</li><li>Французский — A1</li></ul>
      </section>
      <section class="profile-section" aria-labelledby="interests-title">
        <h2 id="interests-title">Увлечения</h2>
        <ul class="about-list" role="list"><li>Мотоциклы</li><li>Warhammer 40,000</li><li>Электрогитары</li><li>Спортивный зал</li><li>Хорьки</li><li>Киберпанк-литература</li></ul>
      </section>
      <aside class="about-aside"><h2>Инструменты</h2><p>PowerPoint<br>Adobe Illustrator<br>Adobe Photoshop<br>Figma<br>ИИ-ассистент</p><h2>Связаться</h2><p><a href="tel:+79859111489">+7 (985) 911-14-89</a><br><a href="mailto:cookie-genius@mail.ru">cookie-genius@mail.ru</a><br><a href="https://t.me/ekaterina_mozhelyanskaya" target="_blank" rel="noopener noreferrer">Telegram ↗</a></p></aside>
    </div>`;
  }
  function render() {
    const requested = location.hash.slice(1) || 'prezentatsii';
    const key = Object.hasOwn(sections, requested) ? requested : 'prezentatsii';
    const section = sections[key];
    const sectionProjects = projects.filter(project => (project.category || 'prezentatsii') === key);
    const count = sectionProjects.length;
    const projectWord = count % 10 === 1 && count % 100 !== 11 ? 'проект' : count % 10 >= 2 && count % 10 <= 4 && (count % 100 < 12 || count % 100 > 14) ? 'проекта' : 'проектов';
    if (dialog.open) dialog.close();
    document.title = `${section.title} — Екатерина Можелянская`;
    document.querySelectorAll('[data-section]').forEach(link => {
      if (link.dataset.section === key) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
    const intro = `<section class="page-intro"><div class="title-row"><h1>${section.title}</h1>${count ? `<span class="project-count">${count} ${projectWord}</span>` : ''}</div>${key === 'prezentatsii' ? '<p class="intro-text">Обычно работаю в PowerPoint, Adobe Illustrator и Figma, использую ИИ-ассистента.</p>' : ''}</section>`;
    if (count) {main.innerHTML = intro + `<div class="projects">${sectionProjects.map(projectHTML).join('')}</div>`;setupGalleries();}
    else if (key === 'obo-mne') main.innerHTML = intro + aboutHTML();
    else main.innerHTML = intro + `<div class="empty-section"><p>${section.text}</p></div>`;
    window.scrollTo({top: 0, behavior: 'instant'});
  }
  function showSlide(index) {
    if (!currentProject) return;
    currentSlide = Math.max(0, Math.min(currentProject.slides.length - 1, index));
    const slide = currentProject.slides[currentSlide];
    image.src = slide.src;
    image.alt = slide.alt;
    document.getElementById('viewer-caption').textContent = slide.note || currentProject.note || '';
    document.getElementById('viewer-counter').textContent = `${currentSlide + 1} / ${currentProject.slides.length}`;
    document.getElementById('viewer-original').href = slide.src;
    document.getElementById('previous-slide').disabled = currentSlide === 0;
    document.getElementById('next-slide').disabled = currentSlide === currentProject.slides.length - 1;
    thumbnails.querySelectorAll('button').forEach((button, i) => {
      button.setAttribute('aria-current', String(i === currentSlide));
      if (i === currentSlide) button.scrollIntoView({block:'nearest', inline:'nearest', behavior:'instant'});
    });
    const nextImage = currentProject.slides[currentSlide + 1];
    if (nextImage) {const preload = new Image(); preload.src = nextImage.src;}
  }
  function openProject(id, index) {
    const project = projects.find(item => item.id === id);
    if (!project) return;
    currentProject = project;
    lastFocus = document.activeElement;
    document.getElementById('viewer-title').textContent = project.title;
    document.getElementById('viewer-meta').textContent = [projectMeta(project), project.tools?.join(', '), project.ai, project.audience === 'Проект под NDA' ? project.audience : ''].filter(Boolean).join(' · ');
    thumbnails.innerHTML = project.slides.map((slide, i) => `<button type="button" data-viewer-slide="${i}" aria-label="${mediaLabels(project).single} ${i + 1}: ${escapeHTML(slide.alt)}"><img src="${slide.src}" alt="" loading="lazy" width="80" height="45"></button>`).join('');
    thumbnails.setAttribute('aria-label', mediaLabels(project).choose);
    document.getElementById('previous-slide').setAttribute('aria-label', mediaLabels(project).previous);
    document.getElementById('next-slide').setAttribute('aria-label', mediaLabels(project).next);
    document.body.classList.add('viewer-open');
    dialog.showModal();
    showSlide(index);
    document.getElementById('viewer-close').focus();
  }
  main.addEventListener('click', event => {
    const arrow = event.target.closest('[data-carousel-step]');
    if (arrow) {moveGallery(arrow.closest('.project').querySelector('.gallery-track'),Number(arrow.dataset.carouselStep));return;}
    const button = event.target.closest('[data-project]');
    if (button) openProject(button.dataset.project, Number(button.dataset.slide));
  });
  thumbnails.addEventListener('click', event => {
    const button = event.target.closest('[data-viewer-slide]');
    if (button) showSlide(Number(button.dataset.viewerSlide));
  });
  document.getElementById('viewer-close').addEventListener('click', () => dialog.close());
  document.getElementById('previous-slide').addEventListener('click', () => showSlide(currentSlide - 1));
  document.getElementById('next-slide').addEventListener('click', () => showSlide(currentSlide + 1));
  dialog.addEventListener('close', () => {document.body.classList.remove('viewer-open'); if (lastFocus?.isConnected) lastFocus.focus({preventScroll: true});});
  dialog.addEventListener('keydown', event => {
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {event.preventDefault();showSlide(currentSlide + (event.key === 'ArrowRight' ? 1 : -1));}
    if (event.key === 'Home') {event.preventDefault();showSlide(0);}
    if (event.key === 'End') {event.preventDefault();showSlide(currentProject.slides.length - 1);}
  });
  image.addEventListener('touchstart', event => {touchStart = event.touches[0]?.clientX ?? null;}, {passive: true});
  image.addEventListener('touchend', event => {
    if (touchStart === null) return;
    const delta = (event.changedTouches[0]?.clientX ?? touchStart) - touchStart;
    if (Math.abs(delta) > 55) showSlide(currentSlide + (delta < 0 ? 1 : -1));
    touchStart = null;
  }, {passive: true});
  window.addEventListener('hashchange', render);
  document.querySelector('.skip-link').addEventListener('click', event => {event.preventDefault();main.focus();});
  render();
})();
