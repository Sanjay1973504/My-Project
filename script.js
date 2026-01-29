// Simple calculator logic without eval()
// Selectors
const previousOperandEl = document.getElementById('previousOperand');
const currentOperandEl = document.getElementById('currentOperand');
const buttonsGrid = document.querySelector('.buttons-grid');

let current = '';       // string for current input
let previous = '';      // previous value as string
let operator = null;    // operator: '+', '−', '×', '÷'
let justComputed = false;

function updateDisplay(){
  currentOperandEl.textContent = current === '' ? '0' : current;
  previousOperandEl.textContent = previous === '' ? '' : `${previous} ${operator || ''}`;
}

function appendNumber(num){
  if (justComputed) {
    // start new number after result
    current = '';
    justComputed = false;
  }
  // Prevent multiple leading zeros
  if (num === '0' && current === '0') return;
  if (current === '0' && num !== '.') current = num;
  else current += num;
}

function appendDecimal(){
  if (justComputed) {
    current = '0';
    justComputed = false;
  }
  if (!current.includes('.')) {
    if (current === '') current = '0.';
    else current += '.';
  }
}

function chooseOperator(op){
  if (current === '' && previous === '') return;
  if (current === '' && previous !== '') {
    operator = op; // allow changing operator
    updateDisplay();
    return;
  }
  if (previous === '') {
    previous = current;
    operator = op;
    current = '';
  } else {
    // chain compute
    const result = computeInternal(previous, operator, current);
    previous = result;
    operator = op;
    current = '';
  }
  updateDisplay();
}

function compute(){
  if (previous === '' || current === '' || operator === null) return;
  const result = computeInternal(previous, operator, current);
  current = result;
  previous = '';
  operator = null;
  justComputed = true;
  updateDisplay();
}

function computeInternal(aStr, op, bStr){
  const a = parseFloat(aStr);
  const b = parseFloat(bStr);
  if (Number.isNaN(a) || Number.isNaN(b)) return '';
  let res = 0;
  switch(op){
    case '+': res = a + b; break;
    case '−': res = a - b; break;
    case '×': res = a * b; break;
    case '÷':
      if (b === 0) return 'Error';
      res = a / b; break;
    default: return '';
  }
  // trim trailing zeros
  const str = res.toString();
  if (str.includes('e')) return str; // scientific
  return Number.isInteger(res) ? String(res) : String(parseFloat(res.toFixed(10))).replace(/\.?0+$/, '');
}

function clearAll(){
  current = '';
  previous = '';
  operator = null;
  justComputed = false;
  updateDisplay();
}

function deleteLast(){
  if (justComputed) {
    current = '';
    justComputed = false;
  } else {
    current = current.slice(0, -1);
  }
  updateDisplay();
}

// Click handling (event delegation)
buttonsGrid.addEventListener('click', (e) => {
  const target = e.target.closest('button');
  if (!target) return;

  if (target.classList.contains('number')) {
    appendNumber(target.dataset.number);
    updateDisplay();
    return;
  }
  const action = target.dataset.action;
  if (action === 'decimal') {
    appendDecimal();
    updateDisplay();
    return;
  }
  if (action === 'clear') {
    clearAll();
    return;
  }
  if (action === 'delete') {
    deleteLast();
    return;
  }
  if (action === 'equals') {
    compute();
    return;
  }
  if (target.classList.contains('operator')) {
    chooseOperator(target.dataset.operator);
    return;
  }
});

// Keyboard support
window.addEventListener('keydown', (e) => {
  const key = e.key;
  if ((key >= '0' && key <= '9')) {
    appendNumber(key);
    updateDisplay();
    return;
  }
  if (key === '.' || key === ',') {
    appendDecimal();
    updateDisplay();
    return;
  }
  if (key === '+' || key === '-' || key === '*' || key === '/') {
    // map to our symbols
    const map = { '+': '+', '-': '−', '*': '×', '/': '÷' };
    chooseOperator(map[key]);
    return;
  }
  if (key === 'Enter' || key === '=') {
    e.preventDefault();
    compute();
    return;
  }
  if (key === 'Backspace') {
    deleteLast();
    return;
  }
  if (key.toLowerCase() === 'c') {
    clearAll();
    return;
  }
});

// Initialize
clearAll();