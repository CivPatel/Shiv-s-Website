const menu = document.querySelector('.menu');
const navigation = document.querySelector('#navigation');
const compact = window.matchMedia('(max-width: 760px)');

function setMenu(open) {
  navigation.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
  menu.querySelector('path').setAttribute('d', open ? 'M5 5l14 14M5 19 19 5' : 'M3 7h18M3 17h18');
}

function syncMenu() {
  setMenu(false);
  menu.hidden = !compact.matches;
}

document.querySelector('.topbar').classList.add('has-menu');
syncMenu();
compact.addEventListener('change', syncMenu);
menu.addEventListener('click', () => {
  const opening = !navigation.classList.contains('open');
  setMenu(opening);
  if (opening) navigation.querySelector('a').focus({ preventScroll: true });
});
document.addEventListener('click', event => {
  if (navigation.classList.contains('open') && !menu.contains(event.target)) setMenu(false);
});
document.addEventListener('focusin', event => {
  if (navigation.classList.contains('open') && !navigation.contains(event.target) && !menu.contains(event.target)) {
    setMenu(false);
  }
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && navigation.classList.contains('open')) {
    setMenu(false);
    menu.focus();
  }
});
