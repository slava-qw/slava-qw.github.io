const year = document.getElementById('yr');
if (year) year.textContent = new Date().getFullYear();

// Small covers provide the same disclosure as the keyboard-accessible summary.
document.querySelectorAll('.paper-cover[aria-controls]').forEach(cover => {
  const details = document.getElementById(cover.getAttribute('aria-controls'));
  if (!details) return;
  const title = cover.closest('article').querySelector('.paper-title').textContent;
  function syncDisclosure() {
    cover.setAttribute('aria-expanded', String(details.open));
    cover.setAttribute('aria-label', `${details.open ? 'Collapse' : 'Expand'} details for ${title}`);
  }
  cover.addEventListener('click', () => { details.open = !details.open; });
  details.addEventListener('toggle', syncDisclosure);
  syncDisclosure();
});

const button = document.getElementById('burger');
const menu = document.getElementById('mobileMenu');
function closeMenu() {
  menu.hidden = true;
  button.setAttribute('aria-expanded', 'false');
  button.setAttribute('aria-label', 'Open navigation');
}
if (button && menu) {
  button.addEventListener('click', () => {
    const open = button.getAttribute('aria-expanded') !== 'true';
    menu.hidden = !open;
    button.setAttribute('aria-expanded', String(open));
    button.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  });
  menu.querySelectorAll('a').forEach(a => a.addEventListener('click', closeMenu));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !menu.hidden) {
      closeMenu();
      button.focus();
    }
  });
  window.matchMedia('(min-width: 761px)').addEventListener('change', event => {
    if (event.matches) closeMenu();
  });
}

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const videos = document.querySelectorAll('video[autoplay]');
function updateMotionPreference() {
  videos.forEach(video => {
    if (reducedMotion.matches) {
      video.removeAttribute('autoplay');
      video.pause();
    }
  });
}
updateMotionPreference();
reducedMotion.addEventListener('change', updateMotionPreference);
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting && !reducedMotion.matches) entry.target.play().catch(() => {});
      else entry.target.pause();
    });
  }, {threshold: 0.25});
  videos.forEach(video => observer.observe(video));
}

const viewer = document.createElement('dialog');
viewer.className = 'figure-viewer';
viewer.setAttribute('aria-labelledby', 'figure-name');
viewer.innerHTML = '<header><strong id="figure-name"></strong><button type="button">Close</button></header><a aria-label="Toggle actual size" href="#"><img alt=""></a>';
document.body.append(viewer);
const enlarged = viewer.querySelector('img');
const viewport = viewer.querySelector('a');
viewer.querySelector('button').onclick = () => viewer.close();
viewer.onclick = event => { if (event.target === viewer) viewer.close(); };
viewport.onclick = event => {
  event.preventDefault();
  const rect = enlarged.getBoundingClientRect();
  const x = event.detail ? (event.clientX - rect.left) / rect.width : .5;
  const y = event.detail ? (event.clientY - rect.top) / rect.height : .5;
  if (viewport.classList.toggle('zoomed')) {
    viewport.scrollLeft = x * enlarged.width - viewport.clientWidth / 2;
    viewport.scrollTop = y * enlarged.height - viewport.clientHeight / 2;
  }
};
document.querySelectorAll('.paper-details figure img').forEach(img => {
  let link = img.closest('a');
  if (!link) {
    link = document.createElement('a');
    link.href = img.src;
    img.replaceWith(link);
    link.append(img);
  }
  link.setAttribute('aria-haspopup', 'dialog');
  link.onclick = event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || !viewer.showModal) return;
    event.preventDefault();
    viewport.classList.remove('zoomed');
    enlarged.src = img.src;
    enlarged.alt = img.alt;
    viewer.querySelector('strong').textContent = img.closest('#boundarydelta')
      ? 'Full sampler · BoundaryDelta (ours) · TeaCache'
      : img.closest('#layoutfusion') ? 'Unguided · Guided placement (ours)' : img.alt;
    viewer.showModal();
  };
});
