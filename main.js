// 1. Cargar API KEY de las variables de entorno de Vite
const API_KEY = import.meta.env.VITE_EXCHANGERATE_API_KEY;
const BASE_URL = `https://v6.exchangerate-api.com/v6/${API_KEY}/latest/DOP`;

// 12 Monedas contra el DOP
const targetCurrencies = ['USD', 'EUR', 'GBP', 'CAD', 'CHF', 'JPY', 'AUD', 'CNY', 'BRL', 'MXN', 'COP', 'ARS'];

// Mapeo para las banderas usando FlagCDN
const flagMap = {
  'USD': 'us', 'EUR': 'eu', 'GBP': 'gb', 'CAD': 'ca', 'CHF': 'ch', 'JPY': 'jp',
  'AUD': 'au', 'CNY': 'cn', 'BRL': 'br', 'MXN': 'mx', 'COP': 'co', 'ARS': 'ar', 'DOP': 'do'
};

let exchangeRates = {};

// DOM Elements
const dashboard = document.getElementById('dashboard');
const fromCurrency = document.getElementById('from-currency');
const toCurrency = document.getElementById('to-currency');
const amountInput = document.getElementById('amount');
const calcResult = document.getElementById('calc-result');

// Inicialización
async function initApp() {
  try {
    const response = await fetch(BASE_URL);
    const data = await response.json();
    
    if(data.result === "success") {
      exchangeRates = data.conversion_rates;
      renderCards();
      populateSelects();
      setupCalculator();
      renderChart(exchangeRates['USD']); // Gráfico basado en la tasa actual de USD
    } else {
      console.error("Error en API:", data['error-type']);
      dashboard.innerHTML = `<p style="color: red;">Error cargando datos de API. Verifica tu API Key en .env</p>`;
    }
  } catch (error) {
    console.error("Error fetching data:", error);
  }
}

// Renderizar Tarjetas
function renderCards() {
  dashboard.innerHTML = '';
  targetCurrencies.forEach(currency => {
    // La API nos da base DOP (1 DOP = X USD). Invertimos para ver 1 USD = X DOP
    const rate = (1 / exchangeRates[currency]).toFixed(2);
    const flagCode = flagMap[currency];
    
    const card = document.createElement('div');
    card.className = 'currency-card';
    card.innerHTML = `
      <div class="card-left">
        <img src="https://flagcdn.com/w80/${flagCode}.png" alt="${currency}" class="flag">
        <span class="code">${currency}</span>
      </div>
      <div class="rate">$${rate}</div>
    `;
    dashboard.appendChild(card);
  });
}

// Calculador Maestro
function populateSelects() {
  const allCurrencies = ['DOP', ...targetCurrencies];
  let optionsHTML = '';
  allCurrencies.forEach(curr => {
    optionsHTML += `<option value="${curr}">${curr}</option>`;
  });
  
  fromCurrency.innerHTML = optionsHTML;
  toCurrency.innerHTML = optionsHTML;
  
  fromCurrency.value = 'USD';
  toCurrency.value = 'DOP';
}

function setupCalculator() {
  const calculate = () => {
    const amount = parseFloat(amountInput.value) || 0;
    const from = fromCurrency.value;
    const to = toCurrency.value;
    
    // Convertir de 'from' a DOP base, y luego de DOP a 'to'
    const rateFrom = exchangeRates[from];
    const rateTo = exchangeRates[to];
    
    const result = (amount / rateFrom) * rateTo;
    calcResult.textContent = `${result.toFixed(2)} ${to}`;
  };

  amountInput.addEventListener('input', calculate);
  fromCurrency.addEventListener('change', calculate);
  toCurrency.addEventListener('change', calculate);
  calculate();
}

// Gráfico con ApexCharts (Simulación de 6 meses basado en tasa actual)
// Nota: La API gratuita no da series de tiempo, por eso generamos datos visuales realistas basados en la tasa de hoy.
function renderChart(currentUsdRate) {
  const todayRate = 1 / currentUsdRate; // Ejemplo: 58.50
  
  // Generar datos ficticios fluctuantes de los últimos 6 meses para la demo
  const months = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun'];
  const mockData = months.map((_, i) => (todayRate - (5 - i) * 0.15 + (Math.random() * 0.5)).toFixed(2));
  mockData[5] = todayRate.toFixed(2); // El último mes es la tasa real actual

  const options = {
    series: [{ name: 'Tasa USD a DOP', data: mockData }],
    chart: { type: 'area', height: 350, toolbar: { show: false }, foreColor: '#c5c6c7' },
    colors: ['#66fcf1'],
    fill: { type: 'gradient', gradient: { shadeIntensity: 1, opacityFrom: 0.7, opacityTo: 0.1, stops: [0, 90, 100] } },
    dataLabels: { enabled: false },
    stroke: { curve: 'smooth', width: 3 },
    xaxis: { categories: months, axisBorder: { show: false }, axisTicks: { show: false } },
    yaxis: { min: todayRate - 2, max: todayRate + 1 },
    grid: { borderColor: '#1f2833', strokeDashArray: 4 },
    tooltip: { theme: 'dark' }
  };

  const chart = new ApexCharts(document.querySelector("#chart"), options);
  chart.render();
}

// Modal Interactivo
const modal = document.getElementById('modal');
document.getElementById('open-modal').addEventListener('click', () => modal.classList.add('active'));
document.getElementById('close-modal').addEventListener('click', () => modal.classList.remove('active'));
modal.addEventListener('click', (e) => {
  if(e.target === modal) modal.classList.remove('active');
});

// Arrancar App
initApp();