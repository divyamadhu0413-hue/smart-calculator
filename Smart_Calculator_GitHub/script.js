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
  if (justCalculated && /[0-9.]/.test(value)) expression = "";
  justCalculated = false;

  const last = expression.slice(-1);
  if (value === ".") {
    const currentNumber = expression.split(/[+−×÷%]/).pop();
    if (currentNumber.includes(".")) return;
    if (!currentNumber) expression += "0";
  }
  if (["+", "−", "×", "÷", "%"].includes(value)) {
    if (!expression && value !== "−") return;
    if (["+", "−", "×", "÷", "%"].includes(last)) {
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

function calculate() {
  if (!expression) return;
  try {
    let safe = expression
      .replaceAll("×", "*")
      .replaceAll("÷", "/")
      .replaceAll("−", "-");

    if (!/^[0-9+*/%.()\- ]+$/.test(safe)) throw new Error("Invalid input");
    if (/[+*/.%-]$/.test(safe)) throw new Error("Incomplete expression");

    // Evaluate only the restricted arithmetic expression built from calculator keys.
    const result = Function('"use strict"; return (' + safe + ')')();
    if (!Number.isFinite(result)) throw new Error("Math error");

    previousDisplay.textContent = expression + " =";
    expression = String(Number(result.toPrecision(12)));
    justCalculated = true;
    updateDisplay();
  } catch {
    currentDisplay.textContent = "Error";
    expression = "";
    justCalculated = false;
  }
}

keypad.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;
  const { action, value } = button.dataset;
  if (action === "clear") clearAll();
  else if (action === "delete") deleteLast();
  else if (action === "equals") calculate();
  else if (value) appendValue(value);
});

document.addEventListener("keydown", (event) => {
  const map = { "*": "×", "/": "÷", "-": "−", Enter: "=", "=": "=", Backspace: "DEL", Escape: "AC" };
  const key = map[event.key] || event.key;
  if (/^[0-9.]$/.test(key) || ["+", "−", "×", "÷", "%"].includes(key)) appendValue(key);
  else if (key === "=") calculate();
  else if (key === "DEL") deleteLast();
  else if (key === "AC") clearAll();
});

themeToggle.addEventListener("click", () => {
  document.body.classList.toggle("light");
  themeToggle.textContent = document.body.classList.contains("light") ? "☀" : "☾";
});
