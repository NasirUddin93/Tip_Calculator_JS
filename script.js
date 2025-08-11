// Helper: safe parse to float; returns null for invalid
function toNumber(value) {
  if (value === null || value === undefined) return null;
  const s = String(value).trim().replace(',', '.');
  if (s === '') return null;
  const n = parseFloat(s);
  return Number.isFinite(n) ? n : null;
}

// Format to currency with 2 decimals
function fmtCurrency(num) {
  return '৳' + (Math.round((num + Number.EPSILON) * 100) / 100).toFixed(2);
}

// DOM refs
const billInput = document.getElementById('bill');
const peopleInput = document.getElementById('people');
const tipButtons = Array.from(document.querySelectorAll('.tip-btn'));
const customTipInput = document.getElementById('customTip');

const tipAmountEl = document.getElementById('tipAmount');
const totalAmountEl = document.getElementById('totalAmount');
const perPersonEl = document.getElementById('perPerson');
const errorEl = document.getElementById('error');

let selectedTipPercent = null; // number, e.g. 15 for 15%

// Activate a tip button visually and clear others
function setActiveTipButton(activeBtn) {
  tipButtons.forEach(btn => btn.classList.toggle('active', btn === activeBtn));
  if (!activeBtn) selectedTipPercent = null;
  else selectedTipPercent = toNumber(activeBtn.dataset.tip);
  if (activeBtn) customTipInput.value = '';
  calculate();
}

tipButtons.forEach(btn => {
  btn.addEventListener('click', () => setActiveTipButton(btn));
});

// If user enters custom tip, clear presets
customTipInput.addEventListener('input', () => {
  tipButtons.forEach(b => b.classList.remove('active'));
  selectedTipPercent = toNumber(customTipInput.value);
  calculate();
});

// Recalculate on input changes
[billInput, peopleInput].forEach(el => el.addEventListener('input', calculate));

// Main calculation
function calculate() {
  errorEl.hidden = true;
  const bill = toNumber(billInput.value);
  const people = Math.max(1, Math.trunc(toNumber(peopleInput.value) || 1)); // at least 1
  const tipPercent = selectedTipPercent != null ? selectedTipPercent : null;

  // Validation
  if (bill === null) {
    showZero();
    showError('Please enter a valid bill amount.');
    return;
  }
  if (bill < 0) {
    showZero();
    showError('Bill cannot be negative.');
    return;
  }
  if (tipPercent === null || tipPercent < 0) {
    showZero();
    showError('Please enter a valid tip percent (0 or positive).');
    return;
  }
  if (!Number.isFinite(people) || people < 1) {
    showZero();
    showError('Number of people must be at least 1.');
    return;
  }

  // Math: tip = bill * tipPercent/100
  const tip = bill * (tipPercent / 100);
  const total = bill + tip;
  const perPerson = total / people;

  // Display (rounded to 2 decimals)
  tipAmountEl.textContent = fmtCurrency(tip);
  totalAmountEl.textContent = fmtCurrency(total);
  perPersonEl.textContent = fmtCurrency(perPerson);
}

function showZero() {
  tipAmountEl.textContent = '৳0.00';
  totalAmountEl.textContent = '৳0.00';
  perPersonEl.textContent = '৳0.00';
}

function showError(msg) {
  errorEl.textContent = msg;
  errorEl.hidden = false;
}

// Initialize default: select 15%
setActiveTipButton(tipButtons.find(b => b.dataset.tip === '15'));

// Accessibility: press Enter on custom tip to blur & recalc
customTipInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') customTipInput.blur();
});
