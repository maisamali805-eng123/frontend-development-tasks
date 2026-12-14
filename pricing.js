const plans = [
  {
    name: 'Starter', category: 'Basic', monthly: 10,
    description: 'For solo designers organizing their first projects.',
    colors: ['#c1f4dc', '#75d8b4', '#31ac88'],
    features: ['1 editor', '5 active projects', '10 GB storage', 'Community support']
  },
  {
    name: 'Pro', category: 'Premium', monthly: 25, popular: true,
    description: 'For small teams designing and sharing work together.',
    colors: ['#d0c4ff', '#a58aff', '#6b49ee'],
    features: ['5 editors', 'Unlimited projects', '100 GB storage', 'Priority email support']
  },
  {
    name: 'Studio', category: 'Premium', monthly: 50,
    description: 'For agencies managing multiple teams and clients.',
    colors: ['#ffdec1', '#ffad71', '#ef7847'],
    features: ['20 editors', 'Unlimited projects', '1 TB storage', 'Dedicated account manager']
  }
];

const grid = document.querySelector('#plans');
const period = document.querySelector('#period');
const filters = document.querySelectorAll('[data-filter]');
const dialog = document.querySelector('dialog');
let yearly = false;
let category = 'All';

// Stack one more layer for each plan.
function planIcon(colors, layers) {
  const [top, left, right] = colors;
  let shapes = '';
  for (let i = 0; i < layers; i++) {
    shapes += `<g transform="translate(0 ${29 - i * 13})">
      <path fill="${left}" d="M2 12L26 24V33L2 21Z"/>
      <path fill="${right}" d="M26 24L50 12V21L26 33Z"/>
      <path fill="${top}" d="M2 12L26 0L50 12L26 24Z"/>
    </g>`;
  }
  return `<svg viewBox="0 0 52 64" aria-hidden="true">${shapes}</svg>`;
}

plans.forEach((plan, index) => {
  const card = document.createElement('article');
  if (plan.popular) card.classList.add('popular');
  card.innerHTML = `
    <div class="card-top">
      ${planIcon(plan.colors, index + 1)}
      ${plan.popular ? '<strong class="badge">✦ Most Popular</strong>' : ''}
    </div>
    <h2>${plan.name}</h2>
    <p class="description">${plan.description}</p>
    <p class="price"></p>
    <ul>${plan.features.map(feature => `<li>${feature}</li>`).join('')}</ul>
    <button class="choose">Choose ${plan.name} <span aria-hidden="true">→</span></button>`;
  card.querySelector('button').addEventListener('click', () => {
    document.querySelector('#selection').textContent = plan.name + ' selected';
    document.querySelector('#summary').textContent =
      `$${price(plan)} per ${yearly ? 'year' : 'month'} for your workspace.`;
    dialog.showModal();
  });
  grid.append(card);
});

function price(plan) {
  return yearly ? Math.round(plan.monthly * 12 * 0.8) : plan.monthly;
}

function updatePlans() {
  let visible = 0;
  plans.forEach((plan, index) => {
    const card = grid.children[index];
    card.hidden = category !== 'All' && category !== plan.category;
    if (!card.hidden) visible++;
    card.querySelector('.price').innerHTML =
      `<b>$${price(plan)}</b> / ${yearly ? 'year' : 'month'}`;
  });
  document.querySelector('#updates').textContent =
    `${visible} ${visible === 1 ? 'plan' : 'plans'} shown with ${yearly ? 'yearly' : 'monthly'} prices.`;
}

period.addEventListener('click', () => {
  yearly = !yearly;
  period.setAttribute('aria-checked', yearly);
  updatePlans();
});

filters.forEach(button => {
  button.addEventListener('click', () => {
    category = button.dataset.filter;
    filters.forEach(item => item.setAttribute('aria-pressed', item === button));
    updatePlans();
  });
});

updatePlans();
