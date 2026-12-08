(() => {
  const entries = [...document.querySelectorAll('.site-head .tabs a')].map(link => ({
    link,
    section: document.getElementById(link.hash.slice(1)),
  }));
  const sections = entries.filter(entry => entry.section);
  let current;
  let endTarget;
  let scheduled = false;

  function trackAnchor() {
    const target = document.getElementById(window.location.hash.slice(1));
    endTarget = sections.find(({ section }) => section.contains(target));
    scheduleNavigation();
  }

  function updateNavigation() {
    scheduled = false;
    const offset = parseFloat(getComputedStyle(sections[0].section).scrollMarginTop) + 2;
    let next = sections[0].link;

    for (const { link, section } of sections) {
      if (section.getBoundingClientRect().top > offset) break;
      next = link;
    }

    const remaining = document.documentElement.scrollHeight - window.innerHeight - window.scrollY;
    if (window.scrollY > 0 && remaining <= 2) {
      next = endTarget?.link || sections.at(-1).link;
    } else {
      endTarget = undefined;
    }
    if (current === next) return;

    current = next;
    for (const { link } of sections) {
      link.classList.toggle('active', link === next);
      if (link === next) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }

    const tabs = next.parentElement;
    const navBox = tabs.getBoundingClientRect();
    const linkBox = next.getBoundingClientRect();
    if (linkBox.left < navBox.left) tabs.scrollLeft += linkBox.left - navBox.left;
    if (linkBox.right > navBox.right) tabs.scrollLeft += linkBox.right - navBox.right;
  }

  function scheduleNavigation() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(updateNavigation);
  }

  if (sections.length) {
    window.addEventListener('scroll', scheduleNavigation, { passive: true });
    window.addEventListener('resize', scheduleNavigation);
    window.addEventListener('hashchange', trackAnchor);
    window.addEventListener('load', trackAnchor);
    trackAnchor();
  }

  const languageSwitch = document.querySelector('.language-switch');
  if (languageSwitch) {
    const destination = languageSwitch.getAttribute('href');
    languageSwitch.addEventListener('click', () => {
      const fragment = window.location.hash;
      const target = document.getElementById(fragment.slice(1));
      const activeSection = current && document.getElementById(current.hash.slice(1));
      const anchor = activeSection?.contains(target) ? fragment : current?.hash;
      languageSwitch.setAttribute('href', destination + (window.scrollY > 2 ? anchor || '' : ''));
    });
  }

  for (const button of document.querySelectorAll('#publications button[aria-controls]')) {
    const panel = document.getElementById(button.getAttribute('aria-controls'));
    if (!panel) continue;

    button.addEventListener('click', () => {
      const open = panel.hidden;
      panel.hidden = !open;
      button.setAttribute('aria-expanded', String(open));
      button.classList.toggle('is-open', open);
      scheduleNavigation();
    });
  }
})();
