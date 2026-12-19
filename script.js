(() => {
  const header = document.querySelector('.site-header');
  const menu = document.querySelector('.menu-toggle');
  const nav = document.querySelector('#nav');
  const compact = matchMedia('(max-width: 760px)');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

  function showMenu(open) {
    menu.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('open', open);
    if (open) nav.querySelector('a').focus({ preventScroll: true });
  }

  function sizeMenu() {
    showMenu(false);
    menu.hidden = !compact.matches;
  }

  header.classList.add('has-menu');
  sizeMenu();
  compact.addEventListener('change', sizeMenu);
  menu.addEventListener('click', () => showMenu(!nav.classList.contains('open')));
  document.addEventListener('click', event => {
    if (nav.classList.contains('open') && !menu.contains(event.target)) showMenu(false);
  });
  document.addEventListener('focusin', event => {
    if (nav.classList.contains('open') && !nav.contains(event.target) && !menu.contains(event.target)) showMenu(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && nav.classList.contains('open')) {
      showMenu(false);
      menu.focus();
    }
  });

  const clock = document.querySelector('#clock');
  if (clock) {
    const time = new Intl.DateTimeFormat('en-US', {
      timeZone: 'America/Chicago', hour: 'numeric', minute: '2-digit'
    });
    const tick = () => { clock.textContent = time.format(new Date()); };
    tick();
    setInterval(tick, 15000);
  }

  // Elements start visible, including when motion or scripting is disabled.
  if (!reducedMotion.matches && 'IntersectionObserver' in window) {
    const reveals = new IntersectionObserver(entries => {
      for (const { target, isIntersecting } of entries) {
        if (isIntersecting) {
          target.classList.remove('waiting');
          reveals.unobserve(target);
        }
      }
    }, { rootMargin: '0px 0px -4%' });
    document.querySelectorAll('.reveal').forEach(el => {
      if (el.getBoundingClientRect().top >= innerHeight) {
        el.classList.add('waiting');
        reveals.observe(el);
      }
    });
    document.addEventListener('focusin', event => event.target.closest('.waiting')?.classList.remove('waiting'));
  }

  const hero = document.querySelector('.hero-art');
  const story = document.querySelector('.story');
  const chapters = [...document.querySelectorAll('.chapters article')];
  const sections = [...document.querySelectorAll('main > section[id]')].reverse();
  const links = [...nav.querySelectorAll('a[href^="#"]')];
  let pending = false;
  let activeSection;

  function paintScroll() {
    pending = false;
    const threshold = header.offsetHeight + 2;
    const atEnd = scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
    const current = atEnd ? sections[0] : sections.find(section => section.getBoundingClientRect().top <= threshold);
    if (story) {
      // Follow the text in the normal scroll flow. The phone is illustrative.
      const line = innerHeight * (compact.matches ? .76 : .5);
      let closest = 0;
      let distance = Infinity;
      chapters.forEach((chapter, i) => {
        const box = chapter.getBoundingClientRect();
        const delta = Math.abs(box.top + box.height / 2 - line);
        if (delta < distance) { distance = delta; closest = i; }
      });
      if (story.dataset.step !== String(closest)) story.dataset.step = closest;
    }
    if (current !== activeSection) {
      activeSection = current;
      header.classList.toggle('over-dark', Boolean(current?.classList.contains('dark')));
      for (const link of links) {
        if (link.hash === '#' + current?.id) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      }
    }
    if (hero && scrollY < innerHeight * 1.5) {
      const progress = reducedMotion.matches ? 0 : Math.min(1, Math.max(0, scrollY / innerHeight));
      hero.style.setProperty('--lift', progress * -20 + 'px');
      hero.style.setProperty('--scale', 1 + progress * .045);
    }
  }
  function requestPaint() {
    if (pending) return;
    pending = true;
    requestAnimationFrame(paintScroll);
  }
  addEventListener('scroll', requestPaint, { passive: true });
  addEventListener('resize', requestPaint);
  addEventListener('pageshow', requestPaint);
  reducedMotion.addEventListener('change', requestPaint);
  paintScroll();
})();

// A local preview. No checkout or personal data is involved.
const demo = document.querySelector('.demo');
if (demo) {
  const count = demo.querySelector('.quantity output');
  const controls = demo.querySelectorAll('[data-change]');
  const options = demo.querySelector('.order-options');
  const review = demo.querySelector('.review-order');
  const summary = demo.querySelector('.order-summary');
  const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
  let quantity = 1;

  function updateOrder() {
    const size = demo.querySelector('input:checked');
    const total = currency.format(quantity * Number(size.value) / 100);
    count.value = quantity;
    controls[0].disabled = quantity === 1;
    controls[1].disabled = quantity === 9;
    review.querySelector('output').value = total;
    summary.querySelector('p').textContent = quantity + ' × ' + size.labels[0].textContent + ' iced latte';
  }
  demo.addEventListener('change', updateOrder);
  controls.forEach(button => button.addEventListener('click', () => {
    quantity += Number(button.dataset.change);
    updateOrder();
  }));
  review.addEventListener('click', () => {
    options.hidden = !options.hidden;
    summary.hidden = !options.hidden;
    review.querySelector('span').textContent = options.hidden ? 'Edit order' : 'Review order';
  });
  updateOrder();
}
