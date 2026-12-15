// Existing homepage carousel.
document.querySelectorAll('.map-carousel').forEach(carousel => {
  const slides = [...carousel.querySelectorAll('.carousel-slide')];
  let current = 0;
  function show(next) {
    current = (next + slides.length) % slides.length;
    slides.forEach((slide, index) => { slide.hidden = index !== current; });
    carousel.querySelector('[data-counter]').textContent = `${current + 1} / ${slides.length}`;
  }
  if (!slides.length) return;
  carousel.querySelector('[data-prev]').addEventListener('click', () => show(current - 1));
  carousel.querySelector('[data-next]').addEventListener('click', () => show(current + 1));
});

// Desktop mouse hover; keep Bootstrap's usual click, touch and keyboard behaviour.
const desktopHover = window.matchMedia('(min-width: 992px) and (hover: hover) and (pointer: fine)');
document.querySelectorAll('#quarto-header .navbar-nav .dropdown').forEach(dropdown => {
  const toggle = dropdown.querySelector('[data-bs-toggle="dropdown"]');
  if (!toggle) return;
  dropdown.addEventListener('pointerenter', event => {
    if (!desktopHover.matches || event.pointerType !== 'mouse') return;
    if (window.bootstrap?.Dropdown) window.bootstrap.Dropdown.getOrCreateInstance(toggle).show();
  });
  dropdown.addEventListener('pointerleave', event => {
    if (!desktopHover.matches || event.pointerType !== 'mouse') return;
    if (dropdown.contains(document.activeElement) && document.activeElement !== toggle) return;
    if (window.bootstrap?.Dropdown) window.bootstrap.Dropdown.getOrCreateInstance(toggle).hide();
  });
});

// Sticky contents for interior pages, using the existing Quarto headings.
(() => {
  const content = document.querySelector('.site-content:not(.home-content)');
  if (!content || document.body.classList.contains('home-page')) return;
  const headings = [...content.querySelectorAll('h2, h3')];
  if (!headings.length) return; // A PDF-only CV has no HTML subsections.
  const header = document.querySelector('#quarto-header');
  let offset = 130;
  function setOffset() {
    offset = Math.ceil(header?.getBoundingClientRect().height || 0) + 20;
    document.documentElement.style.setProperty('--site-header-offset', `${offset}px`);
  }
  setOffset();
  if (header && 'ResizeObserver' in window) new ResizeObserver(setOffset).observe(header);
  window.addEventListener('resize', setOffset, {passive:true});

  const layout = document.createElement('div');
  layout.className = 'inner-page-layout';
  const nav = document.createElement('nav');
  nav.className = 'page-contents';
  nav.setAttribute('aria-label', 'On this page');
  const title = document.createElement('p');
  title.className = 'page-contents-title';
  title.textContent = 'On this page';
  nav.append(title);
  const list = document.createElement('ul');
  let parentItem = null;
  const items = headings.map((heading, index) => {
    // Quarto may assign the anchor to a surrounding section rather than the h2.
    let target = heading.id ? heading : heading.closest('section[id]');
    if (!target || target.querySelector('h2, h3') !== heading && target !== heading) target = heading;
    if (!target.id) {
      let id = `page-subsection-${index + 1}`;
      while (document.getElementById(id)) id += '-section';
      target.id = id;
    }
    const link = document.createElement('a');
    link.href = '#' + encodeURIComponent(target.id);
    link.textContent = heading.textContent.trim();
    if (heading.tagName === 'H3') link.className = 'toc-subheading';
    const li = document.createElement('li');
    li.append(link);
    if (heading.tagName === 'H3' && parentItem) {
      let children = parentItem.querySelector('ul');
      if (!children) { children = document.createElement('ul'); parentItem.append(children); }
      children.append(li);
    } else {
      list.append(li);
      if (heading.tagName === 'H2') parentItem = li;
    }
    return {heading, link};
  });
  nav.append(list);
  content.before(layout);
  layout.append(nav, content);

  let queued = false;
  function updateCurrent() {
    queued = false;
    let current = 0;
    items.forEach((item, index) => {
      if (item.heading.getBoundingClientRect().top <= offset + 30) current = index;
    });
    const root = document.documentElement;
    if (root.scrollHeight > window.innerHeight + 10 && window.scrollY + window.innerHeight >= root.scrollHeight - 4) current = items.length - 1;
    items.forEach(({link}, index) => {
      link.classList.toggle('is-current', index === current);
      if (index === current) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }
  function scheduleUpdate() {
    if (!queued) { queued = true; requestAnimationFrame(updateCurrent); }
  }
  window.addEventListener('scroll', scheduleUpdate, {passive:true});
  window.addEventListener('resize', scheduleUpdate, {passive:true});
  window.addEventListener('hashchange', scheduleUpdate);
  window.addEventListener('load', scheduleUpdate);
  updateCurrent();
})();
