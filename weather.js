const form = document.querySelector('form');
const input = form.querySelector('input');
const card = document.querySelector('article');
const loading = document.querySelector('#loading');
const errorBox = document.querySelector('#error');
const historyBox = document.querySelector('#history');
const units = document.querySelectorAll('.units button');
const storageKey = 'skylight.recent';
let recent = [];
let current;
let fahrenheit = false;
let activeRequest;

try {
  const saved = JSON.parse(localStorage.getItem(storageKey));
  if (Array.isArray(saved)) {
    recent = saved.filter(item => typeof item === 'string' && item.trim()).slice(0, 3);
  }
} catch {
  // Private browsing or damaged storage should not block a search.
}

function showHistory() {
  historyBox.replaceChildren();
  if (recent.length) historyBox.append('Recent');
  recent.forEach(city => {
    const button = document.createElement('button');
    button.textContent = city;
    button.addEventListener('click', () => {
      input.value = city;
      search(city);
    });
    historyBox.append(button);
  });
}

function remember(city) {
  recent = [city, ...recent.filter(item => item.toLowerCase() !== city.toLowerCase())].slice(0, 3);
  try {
    localStorage.setItem(storageKey, JSON.stringify(recent));
  } catch {
    // Keep the in-memory history if storage is unavailable.
  }
  showHistory();
}

function condition(code) {
  switch (code) {
    case 0: return 'Clear sky';
    case 1: return 'Mostly clear';
    case 2: return 'Partly cloudy';
    case 3: return 'Overcast';
    case 45: case 48: return 'Fog';
    case 51: case 53: case 55: return 'Drizzle';
    case 56: case 57: return 'Freezing drizzle';
    case 61: case 63: case 65: return 'Rain';
    case 66: case 67: return 'Freezing rain';
    case 71: case 73: case 75: case 77: return 'Snow';
    case 80: case 81: case 82: return 'Rain showers';
    case 85: case 86: return 'Snow showers';
    case 95: case 96: case 99: return 'Thunderstorms';
    default: return 'Current conditions';
  }
}

function temperature(value) {
  return fahrenheit ? Math.round(value * 1.8 + 32) + '°F' : Math.round(value) + '°C';
}

function showTemperatures() {
  document.querySelector('#temp').textContent = temperature(current.temperature_2m);
  document.querySelector('#feels').textContent = temperature(current.apparent_temperature);
}

units.forEach((button, index) => {
  button.addEventListener('click', () => {
    fahrenheit = index === 1;
    units.forEach(item => item.setAttribute('aria-pressed', item === button));
    if (current) showTemperatures();
  });
});

function showWeather(place, data) {
  current = data;
  card.querySelector('h2').textContent = [place.name, place.country].filter(Boolean).join(', ');
  card.querySelector('.sky').classList.toggle('night', !data.is_day);
  document.querySelector('#time').textContent = 'Updated ' + data.time.slice(11, 16) + ' local time';
  document.querySelector('#condition').textContent = condition(data.weather_code);
  document.querySelector('#humidity').textContent = data.relative_humidity_2m + '%';
  document.querySelector('#wind').textContent = Math.round(data.wind_speed_10m) + ' km/h';
  showTemperatures();
  card.hidden = false;
}

async function getJSON(url, signal) {
  const response = await fetch(url, { signal });
  if (!response.ok) throw new Error('HTTP ' + response.status);
  return response.json();
}

function showError(message) {
  errorBox.textContent = message;
  errorBox.hidden = false;
}

async function search(city, save = true) {
  // Only the latest search can update the card or history.
  activeRequest?.abort();
  const request = new AbortController();
  activeRequest = request;
  card.hidden = true;
  errorBox.hidden = true;
  loading.hidden = false;
  const timeout = setTimeout(() => request.abort(), 15000);
  try {
    if (city.length < 2) return showError('Enter at least two letters of a city name.');
    const query = new URLSearchParams({ name: city, count: 1 });
    const locations = await getJSON('https://geocoding-api.open-meteo.com/v1/search?' + query, request.signal);
    if (activeRequest !== request) return;
    const place = locations.results?.[0];
    if (!place) return showError('City not found. Check the spelling or try another city.');

    const params = new URLSearchParams({
      latitude: place.latitude,
      longitude: place.longitude,
      current: 'temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code,is_day',
      timezone: 'auto'
    });
    const forecast = await getJSON('https://api.open-meteo.com/v1/forecast?' + params, request.signal);
    if (activeRequest !== request) return;
    const data = forecast.current;
    if (!data?.time || !params.get('current').split(',').every(key => Number.isFinite(data[key]))) {
      throw new Error('Incomplete weather data');
    }
    showWeather(place, data);
    if (save) remember(city);
  } catch {
    if (activeRequest === request) {
      showError(request.signal.aborted ? 'The request timed out. Please try again.' :
        'Couldn’t load the weather. Check your connection and try again.');
    }
  } finally {
    clearTimeout(timeout);
    if (activeRequest === request) loading.hidden = true;
  }
}

form.addEventListener('submit', event => {
  event.preventDefault();
  search(input.value.trim());
});

showHistory();
search(recent[0] || 'Karachi', false);
