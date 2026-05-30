/**
 * Calculator Engine - Core arithmetic and scientific calculation module
 * Handles parsing, evaluation, and error handling for mathematical expressions
 */

class CalculatorEngine {
  constructor() {
    this.PI = Math.PI;
    this.E = Math.E;
  }

  /**
   * Evaluates a mathematical expression string with proper order of operations
   * @param {string} expression - The expression to evaluate
   * @returns {Object} - {value: number, error: null} or {value: null, error: string}
   */
  evaluate(expression) {
    try {
      if (!expression || expression.trim() === '') {
        return { value: 0, error: null };
      }

      const sanitized = this.sanitizeExpression(expression);
      const tokenized = this.tokenize(sanitized);
      const rpn = this.toRPN(tokenized);
      const result = this.evaluateRPN(rpn);

      return { value: result, error: null };
    } catch (error) {
      return { value: null, error: error.message };
    }
  }

  /**
   * Sanitizes input expression by replacing display symbols with operators
   * @param {string} expression - The input expression
   * @returns {string} - The sanitized expression
   */
  sanitizeExpression(expression) {
    return expression
      .replace(/÷/g, '/')
      .replace(/×/g, '*')
      .replace(/−/g, '-')
      .replace(/π/g, Math.PI.toString())
      .replace(/e(?![a-zA-Z])/g, Math.E.toString())
      .trim();
  }

  /**
   * Tokenizes an expression into components (numbers, operators, functions)
   * @param {string} expression - The expression to tokenize
   * @returns {Array} - Array of tokens
   */
  tokenize(expression) {
    const tokens = [];
    let i = 0;

    while (i < expression.length) {
      const char = expression[i];

      if (/\s/.test(char)) {
        i++;
        continue;
      }

      if (/\d/.test(char) || char === '.') {
        let number = '';
        while (i < expression.length && (/\d/.test(expression[i]) || expression[i] === '.')) {
          number += expression[i];
          i++;
        }
        tokens.push({ type: 'number', value: parseFloat(number) });
      } else if (/[a-zA-Z]/.test(char)) {
        let func = '';
        while (i < expression.length && /[a-zA-Z]/.test(expression[i])) {
          func += expression[i];
          i++;
        }
        if (this.isValidFunction(func)) {
          tokens.push({ type: 'function', value: func });
        } else {
          throw new Error(`Invalid function: ${func}`);
        }
      } else if ((char === '-' || char === '+') && this.shouldTreatAsUnary(tokens)) {
        // Handle unary minus/plus (negative/positive numbers)
        const sign = char;
        i++;
        if (i >= expression.length) {
          throw new Error('Invalid expression');
        }
        let number = '';
        while (i < expression.length && (/\d/.test(expression[i]) || expression[i] === '.')) {
          number += expression[i];
          i++;
        }
        if (!number) {
          throw new Error('Invalid expression');
        }
        const value = parseFloat(sign + number);
        tokens.push({ type: 'number', value });
      } else if ('+-*/^'.includes(char)) {
        tokens.push({ type: 'operator', value: char });
        i++;
      } else if ('()'.includes(char)) {
        tokens.push({ type: 'parenthesis', value: char });
        i++;
      } else {
        throw new Error(`Invalid character: ${char}`);
      }
    }

    return tokens;
  }

  /**
   * Determines if a minus/plus sign should be treated as unary
   * @param {Array} tokens - Tokens parsed so far
   * @returns {boolean} - Whether this is a unary operator
   */
  shouldTreatAsUnary(tokens) {
    if (tokens.length === 0) return true;
    const lastToken = tokens[tokens.length - 1];
    return (
      lastToken.type === 'operator' ||
      lastToken.type === 'function' ||
      (lastToken.type === 'parenthesis' && lastToken.value === '(')
    );
  }

  /**
   * Checks if a string is a valid function name
   * @param {string} func - The function name
   * @returns {boolean} - Whether the function is valid
   */
  isValidFunction(func) {
    const validFunctions = ['sin', 'cos', 'tan', 'log', 'ln', 'sqrt', 'pow', 'abs', 'exp'];
    return validFunctions.includes(func);
  }

  /**
   * Converts infix notation to Reverse Polish Notation (RPN)
   * Uses the Shunting Yard algorithm for proper order of operations
   * @param {Array} tokens - Array of tokens
   * @returns {Array} - RPN tokens
   */
  toRPN(tokens) {
    const output = [];
    const operators = [];
    let i = 0;

    while (i < tokens.length) {
      const token = tokens[i];

      if (token.type === 'number') {
        output.push(token);
      } else if (token.type === 'function') {
        operators.push(token);
      } else if (token.type === 'operator') {
        while (
          operators.length > 0 &&
          operators[operators.length - 1].type === 'operator' &&
          this.getPrecedence(operators[operators.length - 1].value) >= this.getPrecedence(token.value)
        ) {
          output.push(operators.pop());
        }
        operators.push(token);
      } else if (token.type === 'parenthesis') {
        if (token.value === '(') {
          operators.push(token);
        } else if (token.value === ')') {
          while (operators.length > 0 && operators[operators.length - 1].value !== '(') {
            output.push(operators.pop());
          }
          if (operators.length === 0) {
            throw new Error('Mismatched parentheses');
          }
          operators.pop();
          if (operators.length > 0 && operators[operators.length - 1].type === 'function') {
            output.push(operators.pop());
          }
        }
      }

      i++;
    }

    while (operators.length > 0) {
      const op = operators.pop();
      if (op.value === '(' || op.value === ')') {
        throw new Error('Mismatched parentheses');
      }
      output.push(op);
    }

    return output;
  }

  /**
   * Returns the precedence of an operator
   * @param {string} operator - The operator
   * @returns {number} - The precedence level
   */
  getPrecedence(operator) {
    const precedence = {
      '+': 1,
      '-': 1,
      '*': 2,
      '/': 2,
      '^': 3,
    };
    return precedence[operator] || 0;
  }

  /**
   * Evaluates an RPN expression
   * @param {Array} rpn - RPN tokens
   * @returns {number} - The result
   */
  evaluateRPN(rpn) {
    const stack = [];

    for (const token of rpn) {
      if (token.type === 'number') {
        stack.push(token.value);
      } else if (token.type === 'operator') {
        if (stack.length < 2) {
          throw new Error('Invalid expression');
        }
        const b = stack.pop();
        const a = stack.pop();
        stack.push(this.applyOperator(a, b, token.value));
      } else if (token.type === 'function') {
        if (stack.length < 1) {
          throw new Error('Invalid expression');
        }
        const arg = stack.pop();
        stack.push(this.applyFunction(arg, token.value));
      }
    }

    if (stack.length !== 1) {
      throw new Error('Invalid expression');
    }

    return stack[0];
  }

  /**
   * Applies an operator to two operands
   * @param {number} a - First operand
   * @param {number} b - Second operand
   * @param {string} operator - The operator
   * @returns {number} - The result
   */
  applyOperator(a, b, operator) {
    switch (operator) {
      case '+':
        return a + b;
      case '-':
        return a - b;
      case '*':
        return a * b;
      case '/':
        if (b === 0) {
          throw new Error('Division by zero');
        }
        return a / b;
      case '^':
        return Math.pow(a, b);
      default:
        throw new Error(`Unknown operator: ${operator}`);
    }
  }

  /**
   * Applies a function to an operand
   * @param {number} arg - The argument
   * @param {string} func - The function name
   * @returns {number} - The result
   */
  applyFunction(arg, func) {
    switch (func) {
      case 'sin':
        return Math.sin(arg);
      case 'cos':
        return Math.cos(arg);
      case 'tan':
        return Math.tan(arg);
      case 'log':
        if (arg <= 0) {
          throw new Error('Logarithm of non-positive number');
        }
        return Math.log10(arg);
      case 'ln':
        if (arg <= 0) {
          throw new Error('Natural logarithm of non-positive number');
        }
        return Math.log(arg);
      case 'sqrt':
        if (arg < 0) {
          throw new Error('Square root of negative number');
        }
        return Math.sqrt(arg);
      case 'abs':
        return Math.abs(arg);
      case 'exp':
        return Math.exp(arg);
      default:
        throw new Error(`Unknown function: ${func}`);
    }
  }

  /**
   * Formats a result for display
   * @param {number} value - The value to format
   * @param {number} decimals - Number of decimal places (default 10)
   * @returns {string} - Formatted result
   */
  formatResult(value, decimals = 10) {
    if (!isFinite(value)) {
      return 'Infinity';
    }

    if (Number.isInteger(value)) {
      return value.toString();
    }

    const rounded = Math.round(value * Math.pow(10, decimals)) / Math.pow(10, decimals);
    return rounded.toString();
  }
}

// Export for use in Node.js/module environments
if (typeof module !== 'undefined' && module.exports) {
  module.exports = CalculatorEngine;
}
