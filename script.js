const currentDisplay = document.getElementById("current");
const previousDisplay = document.getElementById("previous");
const keypad = document.querySelector(".keypad");
const themeToggle = document.getElementById("themeToggle");

let expression = "";
let justCalculated = false;

function updateDisplay() {
  currentDisplay.textContent = expression || "0";
}

function appendValue(value) {
  if (justCalculated && /[0-9.]/.test(value)) {
    expression = "";
  }

  justCalculated = false;

  const last = expression.slice(-1);

  if (value === ".") {
    const currentNumber = expression.split(/[+−×÷%]/).pop();

    if (currentNumber.includes(".")) return;

    if (!currentNumber) expression += "0";
  }

  if (["+", "−", "×", "÷"].includes(value)) {
    if (!expression && value !== "−") return;

    if (["+", "−", "×", "÷"].includes(last)) {
      expression = expression.slice(0, -1);
    }
  }

  expression += value;
  updateDisplay();
}

function clearAll() {
  expression = "";
  previousDisplay.textContent = "";
  justCalculated = false;
  updateDisplay();
}

function deleteLast() {
  expression = expression.slice(0, -1);
  justCalculated = false;
  updateDisplay();
}

// Percentage calculation parser

function calculate() {
  if (!expression) return;

  try {
    const tokens = expression.match(
      /(?:\d+(?:\.\d*)?|\.\d+)|[()+−×÷%\-]/g
    );

    if (!tokens || tokens.join("") !== expression.replace(/\s/g, "")) {
      throw new Error("Invalid input");
    }

    let pos = 0;

    function primary() {
      const token = tokens[pos++];

      if (token === "(") {
        const result = addSubtract();

        if (tokens[pos++] !== ")") {
          throw new Error("Missing bracket");
        }

        return {
          value: result.value,
          percent: false
        };
      }

      if (
        token === undefined ||
        !/^(?:\d+\.?\d*|\.\d+)$/.test(token)
      ) {
        throw new Error("Invalid number");
      }

      return {
        value: Number(token),
        percent: false
      };
    }

    function postfix() {
      let result = primary();

      while (tokens[pos] === "%") {
        pos++;
        result.value /= 100;
        result.percent = true;
      }

      return result;
    }

    function unary() {
      if (tokens[pos] === "−" || tokens[pos] === "-") {
        pos++;

        const result = unary();

        return {
          value: -result.value,
          percent: result.percent
        };
      }

      if (tokens[pos] === "+") {
        pos++;
        return unary();
      }

      return postfix();
    }

    function multiplyDivide() {
      let left = unary();

      while (
        tokens[pos] === "×" ||
        tokens[pos] === "÷"
      ) {
        const operator = tokens[pos++];
        const right = unary();

        left.value =
          operator === "×"
            ? left.value * right.value
            : left.value / right.value;

        left.percent = false;
      }

      return left;
    }

    function addSubtract() {
      let left = multiplyDivide();

      while (
        tokens[pos] === "+" ||
        tokens[pos] === "−" ||
        tokens[pos] === "-"
      ) {
        const operator = tokens[pos++];
        const right = multiplyDivide();

        const amount = right.percent
          ? left.value * right.value
          : right.value;

        left.value =
          operator === "+"
            ? left.value + amount
            : left.value - amount;

        left.percent = false;
      }

      return left;
    }

    const result = addSubtract();

    if (
      pos !== tokens.length ||
      !Number.isFinite(result.value)
    ) {
      throw new Error("Math error");
    }

    previousDisplay.textContent = expression + " =";

    expression = String(
      Number(result.value.toPrecision(12))
    );

    justCalculated = true;
    updateDisplay();

  } catch (error) {
    currentDisplay.textContent = "Error";
    expression = "";
    justCalculated = false;
  }
}

// Button click events

keypad.addEventListener("click", (event) => {
  const button = event.target.closest("button");

  if (!button) return;

  const { action, value } = button.dataset;

  if (action === "clear") {
    clearAll();
  } else if (action === "delete") {
    deleteLast();
  } else if (action === "equals") {
    calculate();
  } else if (value) {
    appendValue(value);
  }
});

// Keyboard support

document.addEventListener("keydown", (event) => {
  const map = {
    "*": "×",
    "/": "÷",
    "-": "−",
    Enter: "=",
    "=": "=",
    Backspace: "DEL",
    Escape: "AC"
  };

  const key = map[event.key] || event.key;

  if (
    /^[0-9.]$/.test(key) ||
    ["+", "−", "×", "÷", "%"].includes(key)
  ) {
    appendValue(key);
  } else if (key === "=") {
    calculate();
  } else if (key === "DEL") {
    deleteLast();
  } else if (key === "AC") {
    clearAll();
  }
});

// Theme toggle

themeToggle.addEventListener("click", () => {
  document.body.classList.toggle("light");

  themeToggle.textContent =
    document.body.classList.contains("light")
      ? "☀"
      : "☾";
});