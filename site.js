const pages = { Home: 'index.html', About: 'about.html', Contact: 'contact.html' };
const links = Object.entries(pages).map(([label, url]) =>
  `<a href="${url}" ${label === document.body.dataset.page ? 'aria-current="page"' : ''}>${label}</a>`
).join('');

document.querySelector('header').innerHTML = `
  <div class="bar">
    <a class="logo" href="index.html">Maisam<span>.</span></a>
    <nav id="menu" aria-label="Main">${links}</nav>
    <button id="theme"></button>
    <button id="toggle" aria-label="Menu" aria-controls="menu" aria-expanded="false"><i></i></button>
  </div>`;
document.querySelector('footer').innerHTML = `
  <div class="bar">
    <small>© ${new Date().getFullYear()} Maisam</small>
    <nav aria-label="Footer">${links}</nav>
  </div>`;

// Inline the icons so they also work when opening the HTML files directly.
const icons = {
  arrow: '<path d="M4 12h16m-7-7 7 7-7 7"/>',
  moon: '<path d="M21 13A9 9 0 0 1 11 3 9 9 0 1 0 21 13Z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
  html: '<path d="M7 7l-5 5 5 5m10-10 5 5-5 5M14 3l-4 18"/>',
  css: '<path d="M3 3h18l-2 17-7 2-7-2zM8 7h8l-1 9-3 1-3-1m0-5h6"/>',
  pen: '<path d="M3 21l3-11 10-4 2 2-4 10zM3 21l6-6m5-11 2-2 6 6-2 2z"/><circle cx="11" cy="13" r="2"/>',
  layout: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="M2 9h20M9 9v11"/>'
};
function icon(name) {
  return `<svg viewBox="0 0 24 24" aria-hidden="true">${icons[name]}</svg>`;
}
document.querySelectorAll('[data-icon]').forEach(item => {
  item.outerHTML = icon(item.dataset.icon);
});

const toggle = document.querySelector('#toggle');
const menu = document.querySelector('#menu');
function setMenu(open) {
  toggle.setAttribute('aria-expanded', open);
  menu.classList.toggle('open', open);
}
toggle.onclick = () => setMenu(!menu.classList.contains('open'));
document.addEventListener('click', event => {
  if (!toggle.contains(event.target)) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.classList.contains('open')) {
    setMenu(false);
    toggle.focus();
  }
});

const theme = document.querySelector('#theme');
const localFile = location.protocol === 'file:';
function applyTheme(dark) {
  const mode = dark ? 'dark' : 'light';
  document.documentElement.dataset.theme = mode;
  theme.innerHTML = icon(dark ? 'sun' : 'moon');
  theme.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
  try { localStorage.setItem('theme', mode); } catch {}
  // Some browsers isolate storage for each file.
  if (localFile) document.querySelectorAll('a').forEach(link => link.search = '?theme=' + mode);
}
let saved;
try { saved = localStorage.getItem('theme'); } catch {}
applyTheme(((localFile && new URLSearchParams(location.search).get('theme')) || saved) === 'dark');
theme.onclick = () => {
  applyTheme(document.documentElement.dataset.theme !== 'dark');
  if (localFile && location.search) {
    try { history.replaceState(null, '', '?theme=' + document.documentElement.dataset.theme); } catch {}
  }
};

const form = document.querySelector('form');
if (form) {
  const fields = [...form.querySelectorAll('input, textarea')];
  const status = form.querySelector('[role=status]');
  function validate(field) {
    const value = field.value.trim();
    let error = '';
    if (!value) error = 'Please enter your ' + field.id + '.';
    else if (field.type === 'email' && (field.validity.typeMismatch || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(value))) {
      error = 'Enter a valid email address, such as name@example.com.';
    } else if (value.length < field.minLength) {
      error = 'Please use at least ' + field.minLength + ' characters.';
    }
    document.getElementById(field.id + '-error').textContent = error;
    field.setAttribute('aria-invalid', Boolean(error));
    return !error;
  }
  fields.forEach(field => {
    field.onblur = () => validate(field);
    field.oninput = () => {
      status.textContent = '';
      if (field.hasAttribute('aria-invalid')) validate(field);
    };
  });
  form.onsubmit = event => {
    event.preventDefault();
    const invalid = fields.filter(field => !validate(field));
    status.textContent = invalid.length ? '' : 'Success! All fields are valid. This demo didn’t send a message.';
    invalid[0]?.focus();
  };
}


