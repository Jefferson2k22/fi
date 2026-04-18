// API KEY desde Vite (.env)
const API_KEY = import.meta.env.VITE_EXCHANGERATE_API_KEY;

if (!API_KEY) {
  console.error("Falta la API KEY. Configúrala en Vercel.");
}

const BASE_URL = `https://v6.exchangerate-api.com/v6/${API_KEY}/latest/DOP`;

// Monedas
const targetCurrencies = ['USD', 'EUR', 'GBP', 'CAD', 'CHF', 'JPY', 'AUD', 'CNY', 'BRL', 'MXN', 'COP', 'ARS'];

const flagMap = {
  'USD': 'us', 'EUR': 'eu', 'GBP': 'gb', 'CAD': 'ca', 'CHF': 'ch', 'JPY': 'jp',
  'AUD': 'au', 'CNY': 'cn', 'BRL': 'br', 'MXN': 'mx', 'COP': 'co', 'ARS': 'ar', 'DOP': 'do'
};

let exchangeRates = {};

// DOM
const dashboard = document.getElementById('dashboard');
const fromCurrency = document.getElementById('from-currency');
const toCurrency = document.getElementById('to-currency');
const amountInput = document.getElementById('amount');
const calcResult = document.getElementById('calc-result');

// INIT
async function initApp() {
  try {
    const response = await fetch(BASE_URL);
    const data = await response.json();

    if (data.result === "success") {
      exchangeRates = data.conversion_rates;

      renderCards();
      populateSelects();
      setupCalculator();
      renderChart(exchangeRates['USD']);
    } else {
      dashboard.innerHTML = `<p style="color:red;">Error API: ${data['error-type']}</p>`;
    }
  } catch (error) {
    console.error(error);
    dashboard.innerHTML = `<p style="color:red;">Error de conexión</p>`;
  }
}

// TARJETAS
function renderCards() {
  dashboard.innerHTML = '';

  targetCurrencies.forEach(currency => {
    const rate = (1 / exchangeRates[currency]).toFixed(2);
    const flagCode = flagMap[currency];

    const card = document.createElement('div');
    card.className = 'currency-card';

    card.innerHTML = `
      <div class="card-left">
        <img src="https://flagcdn.com/w80/${flagCode}.png">
        <span>${currency}</span>
      </div>
      <div>$${rate}</div>
    `;

    dashboard.appendChild(card);
  });
}

// SELECTS
function populateSelects() {
  const all = ['DOP', ...targetCurrencies];

  fromCurrency.innerHTML = '';
  toCurrency.innerHTML = '';

  all.forEach(c => {
    fromCurrency.innerHTML += `<option value="${c}">${c}</option>`;
    toCurrency.innerHTML += `<option value="${c}">${c}</option>`;
  });

  fromCurrency.value = 'USD';
  toCurrency.value = 'DOP';
}

// CALCULADORA (ARREGLADA)
function setupCalculator() {
  const calculate = () => {
    const amount = parseFloat(amountInput.value) || 0;
    const from = fromCurrency.value;
    const to = toCurrency.value;

    const rateFrom = from === 'DOP' ? 1 : exchangeRates[from];
    const rateTo = to === 'DOP' ? 1 : exchangeRates[to];

    const result = (amount / rateFrom) * rateTo;

    calcResult.textContent = `${result.toFixed(2)} ${to}`;
  };

  amountInput.addEventListener('input', calculate);
  fromCurrency.addEventListener('change', calculate);
  toCurrency.addEventListener('change', calculate);

  calculate();
}

// CHART (APEX)
function renderChart(currentUsdRate) {
  const today = 1 / currentUsdRate;

  const months = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun'];

  const data = months.map((_, i) =>
    (today - (5 - i) * 0.2 + Math.random()).toFixed(2)
  );

  data[5] = today.toFixed(2);

  const options = {
    series: [{ name: 'USD → DOP', data }],
    chart: { type: 'area', height: 300 },
    stroke: { curve: 'smooth' },
    xaxis: { categories: months }
  };

  const chart = new ApexCharts(document.querySelector("#chart"), options);
  chart.render();
}

// MODAL
const modal = document.getElementById('modal');

document.getElementById('open-modal').onclick = () => modal.classList.add('active');
document.getElementById('close-modal').onclick = () => modal.classList.remove('active');

modal.onclick = (e) => {
  if (e.target === modal) modal.classList.remove('active');
};

// START
initApp();