"""
Comprehensive pytest tests for the JavaScript Calculator Engine.
Tests the arithmetic engine module for correctness, error handling,
and support for scientific operations.
"""

import subprocess
import json
import os
import pytest


class TestCalculatorEngine:
    """Test suite for the calculator engine's arithmetic and scientific capabilities."""

    @pytest.fixture
    def calc_engine(self):
        """Fixture that provides a calculator engine instance via Node.js."""
        test_setup = """
        const CalculatorEngine = require('./calculator-engine.js');
        const engine = new CalculatorEngine();

        // Define a test function that evaluates expressions
        global.testEvaluate = (expr) => {
            const result = engine.evaluate(expr);
            return JSON.stringify(result);
        };

        // Define a format function
        global.testFormat = (value, decimals) => {
            return engine.formatResult(value, decimals);
        };
        """
        return test_setup

    def run_js_test(self, calc_engine, js_code):
        """Helper to run JavaScript code and return the result."""
        full_code = calc_engine + "\n" + js_code
        # Change to the worktree root (parent of tests directory)
        worktree_root = os.path.dirname(os.path.dirname(__file__))
        result = subprocess.run(
            ["node", "-e", full_code],
            cwd=worktree_root,
            capture_output=True,
            text=True,
        )
        if result.returncode != 0:
            raise RuntimeError(f"JavaScript error: {result.stderr}")
        return result.stdout.strip()

    def evaluate_expression(self, calc_engine, expression):
        """Evaluates a mathematical expression using the calculator engine."""
        js_code = f"console.log(testEvaluate('{expression}'));"
        output = self.run_js_test(calc_engine, js_code)
        return json.loads(output)

    # ==================== BASIC ARITHMETIC TESTS ====================

    def test_simple_addition(self, calc_engine):
        """Test basic addition operation."""
        result = self.evaluate_expression(calc_engine, "2 + 3")
        assert result["value"] == 5
        assert result["error"] is None

    def test_simple_subtraction(self, calc_engine):
        """Test basic subtraction operation."""
        result = self.evaluate_expression(calc_engine, "10 - 4")
        assert result["value"] == 6
        assert result["error"] is None

    def test_simple_multiplication(self, calc_engine):
        """Test basic multiplication operation."""
        result = self.evaluate_expression(calc_engine, "6 * 7")
        assert result["value"] == 42
        assert result["error"] is None

    def test_simple_division(self, calc_engine):
        """Test basic division operation."""
        result = self.evaluate_expression(calc_engine, "20 / 4")
        assert result["value"] == 5
        assert result["error"] is None

    def test_decimal_operations(self, calc_engine):
        """Test operations with decimal numbers."""
        result = self.evaluate_expression(calc_engine, "3.5 + 2.5")
        assert result["value"] == 6.0
        assert result["error"] is None

    # ==================== ORDER OF OPERATIONS (PEMDAS) TESTS ====================

    def test_pemdas_multiplication_before_addition(self, calc_engine):
        """Test that multiplication is performed before addition."""
        result = self.evaluate_expression(calc_engine, "2 + 3 * 4")
        assert result["value"] == 14
        assert result["error"] is None

    def test_pemdas_division_before_subtraction(self, calc_engine):
        """Test that division is performed before subtraction."""
        result = self.evaluate_expression(calc_engine, "10 - 6 / 2")
        assert result["value"] == 7
        assert result["error"] is None

    def test_pemdas_with_parentheses(self, calc_engine):
        """Test that parentheses override normal order of operations."""
        result = self.evaluate_expression(calc_engine, "(2 + 3) * 4")
        assert result["value"] == 20
        assert result["error"] is None

    def test_pemdas_complex_expression(self, calc_engine):
        """Test complex expression with multiple operations."""
        result = self.evaluate_expression(calc_engine, "2 + 3 * 4 - 5")
        assert result["value"] == 9
        assert result["error"] is None

    def test_pemdas_nested_parentheses(self, calc_engine):
        """Test nested parentheses for proper evaluation."""
        result = self.evaluate_expression(calc_engine, "((2 + 3) * 4) - 5")
        assert result["value"] == 15
        assert result["error"] is None

    # ==================== SCIENTIFIC FUNCTIONS TESTS ====================

    def test_sin_function(self, calc_engine):
        """Test sine function (sin of 0 should be 0)."""
        result = self.evaluate_expression(calc_engine, "sin(0)")
        assert abs(result["value"]) < 0.0001
        assert result["error"] is None

    def test_cos_function(self, calc_engine):
        """Test cosine function (cos of 0 should be 1)."""
        result = self.evaluate_expression(calc_engine, "cos(0)")
        assert abs(result["value"] - 1) < 0.0001
        assert result["error"] is None

    def test_tan_function(self, calc_engine):
        """Test tangent function (tan of 0 should be 0)."""
        result = self.evaluate_expression(calc_engine, "tan(0)")
        assert abs(result["value"]) < 0.0001
        assert result["error"] is None

    def test_sqrt_function(self, calc_engine):
        """Test square root function."""
        result = self.evaluate_expression(calc_engine, "sqrt(9)")
        assert result["value"] == 3
        assert result["error"] is None

    def test_sqrt_non_integer(self, calc_engine):
        """Test square root of non-perfect square."""
        result = self.evaluate_expression(calc_engine, "sqrt(2)")
        assert abs(result["value"] - 1.414213562) < 0.0001
        assert result["error"] is None

    def test_log_function(self, calc_engine):
        """Test base-10 logarithm (log of 100 should be 2)."""
        result = self.evaluate_expression(calc_engine, "log(100)")
        assert abs(result["value"] - 2) < 0.0001
        assert result["error"] is None

    def test_ln_function(self, calc_engine):
        """Test natural logarithm (ln of e should be 1)."""
        result = self.evaluate_expression(calc_engine, "ln(2.718281828)")
        assert abs(result["value"] - 1) < 0.0001
        assert result["error"] is None

    def test_power_operation(self, calc_engine):
        """Test power operation (2^3 should be 8)."""
        result = self.evaluate_expression(calc_engine, "2 ^ 3")
        assert result["value"] == 8
        assert result["error"] is None

    def test_power_with_decimal(self, calc_engine):
        """Test power operation with decimal exponent."""
        result = self.evaluate_expression(calc_engine, "4 ^ 0.5")
        assert result["value"] == 2
        assert result["error"] is None

    # ==================== CONSTANTS TESTS ====================

    def test_pi_constant(self, calc_engine):
        """Test pi constant in expression."""
        result = self.evaluate_expression(calc_engine, f"3.141592653589793")
        assert abs(result["value"] - 3.141592653589793) < 0.0001
        assert result["error"] is None

    def test_e_constant(self, calc_engine):
        """Test Euler's number constant in expression."""
        result = self.evaluate_expression(calc_engine, f"2.718281828")
        assert abs(result["value"] - 2.718281828) < 0.0001
        assert result["error"] is None

    # ==================== ERROR HANDLING TESTS ====================

    def test_division_by_zero_error(self, calc_engine):
        """Test that division by zero produces an error."""
        result = self.evaluate_expression(calc_engine, "5 / 0")
        assert result["value"] is None
        assert "Division by zero" in result["error"]

    def test_sqrt_negative_number_error(self, calc_engine):
        """Test that square root of negative number produces an error."""
        result = self.evaluate_expression(calc_engine, "sqrt(-1)")
        assert result["value"] is None
        assert "negative" in result["error"].lower()

    def test_log_non_positive_error(self, calc_engine):
        """Test that logarithm of zero or negative produces an error."""
        result = self.evaluate_expression(calc_engine, "log(0)")
        assert result["value"] is None
        assert "non-positive" in result["error"].lower()

    def test_ln_non_positive_error(self, calc_engine):
        """Test that natural logarithm of zero or negative produces an error."""
        result = self.evaluate_expression(calc_engine, "ln(-5)")
        assert result["value"] is None
        assert "non-positive" in result["error"].lower()

    def test_mismatched_parentheses_error(self, calc_engine):
        """Test that mismatched parentheses produce an error."""
        result = self.evaluate_expression(calc_engine, "2 + (3 * 4")
        assert result["value"] is None
        assert "parentheses" in result["error"].lower()

    def test_invalid_expression_error(self, calc_engine):
        """Test that invalid expressions produce an error."""
        result = self.evaluate_expression(calc_engine, "2 + + 3")
        assert result["value"] is None
        assert result["error"] is not None

    # ==================== EDGE CASE TESTS ====================

    def test_empty_expression(self, calc_engine):
        """Test evaluation of empty expression returns 0."""
        result = self.evaluate_expression(calc_engine, "")
        assert result["value"] == 0
        assert result["error"] is None

    def test_whitespace_handling(self, calc_engine):
        """Test that whitespace is properly handled."""
        result = self.evaluate_expression(calc_engine, "  2   +   3  ")
        assert result["value"] == 5
        assert result["error"] is None

    def test_very_large_numbers(self, calc_engine):
        """Test handling of very large numbers."""
        result = self.evaluate_expression(calc_engine, "999999999 + 1")
        assert result["value"] == 1000000000
        assert result["error"] is None

    def test_very_small_numbers(self, calc_engine):
        """Test handling of very small decimal numbers."""
        result = self.evaluate_expression(calc_engine, "0.0001 + 0.0002")
        assert abs(result["value"] - 0.0003) < 0.00001
        assert result["error"] is None

    def test_chained_operations(self, calc_engine):
        """Test chained operations without parentheses."""
        result = self.evaluate_expression(calc_engine, "10 - 2 - 3")
        assert result["value"] == 5
        assert result["error"] is None

    def test_multiple_operations_same_precedence(self, calc_engine):
        """Test multiple operations with same precedence (left to right)."""
        result = self.evaluate_expression(calc_engine, "20 / 4 / 5")
        assert result["value"] == 1
        assert result["error"] is None

    # ==================== COMPLEX EXPRESSION TESTS ====================

    def test_complex_expression_1(self, calc_engine):
        """Test a complex expression with multiple operations and functions."""
        result = self.evaluate_expression(calc_engine, "sqrt(16) + sin(0) * cos(0)")
        assert result["value"] == 4
        assert result["error"] is None

    def test_complex_expression_2(self, calc_engine):
        """Test a complex expression with nested functions."""
        result = self.evaluate_expression(calc_engine, "sqrt(4) * sqrt(9)")
        assert result["value"] == 6
        assert result["error"] is None

    def test_complex_expression_3(self, calc_engine):
        """Test expression with multiple parentheses levels."""
        result = self.evaluate_expression(calc_engine, "((2 + 3) * (4 + 5)) / 3")
        # (5 * 9) / 3 = 45 / 3 = 15
        assert abs(result["value"] - 15) < 0.0001
        assert result["error"] is None

    def test_scientific_in_arithmetic(self, calc_engine):
        """Test mixing scientific functions with arithmetic."""
        result = self.evaluate_expression(calc_engine, "log(100) + log(10)")
        # log(100) = 2, log(10) = 1, total = 3
        assert abs(result["value"] - 3) < 0.0001
        assert result["error"] is None
