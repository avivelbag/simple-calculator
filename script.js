/**
 * Calculator UI Controller
 * Integrates the calculator engine with the HTML/CSS UI
 */

const calculator = {
  engine: new CalculatorEngine(),
  currentInput: '0',
  previousValue: null,
  operation: null,
  shouldResetDisplay: false,
  expressionHistory: '',

  init() {
    this.cacheElements();
    this.attachEventListeners();
    console.log('Calculator UI loaded successfully');
  },

  cacheElements() {
    this.displayInput = document.getElementById('currentInput');
    this.displayHistory = document.getElementById('expressionHistory');
  },

  attachEventListeners() {
    document.querySelectorAll('.btn-digit').forEach(btn => {
      btn.addEventListener('click', e => this.handleDigit(e.target.dataset.digit));
    });

    document.querySelectorAll('.btn-operator').forEach(btn => {
      btn.addEventListener('click', e => this.handleOperator(e.target.dataset.operator));
    });

    document.querySelectorAll('.btn-scientific').forEach(btn => {
      btn.addEventListener('click', e => this.handleFunction(e.target.dataset.function));
    });

    document.querySelectorAll('.btn-equals').forEach(btn => {
      btn.addEventListener('click', () => this.handleEquals());
    });

    document.querySelectorAll('.btn-clear').forEach(btn => {
      btn.addEventListener('click', () => this.handleClear());
    });
  },

  handleDigit(digit) {
    if (this.shouldResetDisplay) {
      this.currentInput = digit;
      this.shouldResetDisplay = false;
    } else {
      if (this.currentInput === '0' && digit !== '.') {
        this.currentInput = digit;
      } else if (digit === '.' && this.currentInput.includes('.')) {
        return;
      } else {
        this.currentInput += digit;
      }
    }
    this.updateDisplay();
  },

  handleOperator(operator) {
    if (operator === '(') {
      if (this.shouldResetDisplay) {
        this.currentInput = '(';
        this.shouldResetDisplay = false;
      } else {
        this.currentInput += '(';
      }
    } else if (operator === ')') {
      this.currentInput += ')';
    } else {
      this.currentInput += operator;
    }
    this.updateDisplay();
  },

  handleFunction(func) {
    if (this.shouldResetDisplay) {
      this.currentInput = func + '(';
      this.shouldResetDisplay = false;
    } else {
      this.currentInput += func + '(';
    }
    this.updateDisplay();
  },

  handleEquals() {
    const result = this.engine.evaluate(this.currentInput);
    if (result.error) {
      this.displayInput.textContent = 'Error: ' + result.error;
    } else {
      const formattedResult = this.engine.formatResult(result.value);
      this.expressionHistory = this.currentInput;
      this.currentInput = formattedResult;
      this.shouldResetDisplay = true;
    }
    this.updateDisplay();
  },

  handleClear() {
    this.currentInput = '0';
    this.previousValue = null;
    this.operation = null;
    this.shouldResetDisplay = false;
    this.expressionHistory = '';
    this.updateDisplay();
  },

  updateDisplay() {
    this.displayInput.textContent = this.currentInput;
    if (this.expressionHistory) {
      this.displayHistory.textContent = this.expressionHistory;
    }
  },
};

document.addEventListener('DOMContentLoaded', () => {
  calculator.init();
});
