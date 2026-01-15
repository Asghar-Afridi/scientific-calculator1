let display = document.getElementById("display");
let degMode = true;

function toggleMode() {
  degMode = !degMode;
  document.getElementById("mode").textContent = degMode ? "DEG" : "RAD";
}

function input(val) {
  display.value += val;
}

function clearDisplay() {
  display.value = "";
}

function del() {
  display.value = display.value.slice(0, -1);
}

function toRadians(x) {
  return degMode ? x * Math.PI / 180 : x;
}

// --- Parser ---
function calculate() {
  try {
    let expr = display.value
      .replace(/√/g, "sqrt")
      .replace(/sin/g, "sin")
      .replace(/cos/g, "cos")
      .replace(/tan/g, "tan")
      .replace(/log/g, "log10")
      .replace(/ln/g, "ln");

    display.value = evaluate(expr);
  } catch {
    display.value = "Error";
  }
}

function evaluate(expr) {
  const ops = {
    '+': (a,b)=>a+b,
    '-': (a,b)=>a-b,
    '*': (a,b)=>a*b,
    '/': (a,b)=>a/b,
    '^': (a,b)=>Math.pow(a,b)
  };

  const funcs = {
    sin: x => Math.sin(toRadians(x)),
    cos: x => Math.cos(toRadians(x)),
    tan: x => Math.tan(toRadians(x)),
    sqrt: x => Math.sqrt(x),
    log10: x => Math.log10(x),
    ln: x => Math.log(x)
  };

  // Shunting-yard (simplified)
  let output = [];
  let stack = [];
  let tokens = expr.match(/(\d+\.?\d*|sin|cos|tan|sqrt|log10|ln|[()+\-*/^])/g);

  const prec = {'+':1,'-':1,'*':2,'/':2,'^':3};

  for (let t of tokens) {
    if (!isNaN(t)) output.push(parseFloat(t));
    else if (funcs[t]) stack.push(t);
    else if (ops[t]) {
      while (stack.length && prec[stack.at(-1)] >= prec[t]) {
        output.push(stack.pop());
      }
      stack.push(t);
    } else if (t === '(') stack.push(t);
    else if (t === ')') {
      while (stack.at(-1) !== '(') output.push(stack.pop());
      stack.pop();
      if (funcs[stack.at(-1)]) output.push(stack.pop());
    }
  }

  while (stack.length) output.push(stack.pop());

  let evalStack = [];
  for (let t of output) {
    if (typeof t === "number") evalStack.push(t);
    else if (ops[t]) {
      let b = evalStack.pop();
      let a = evalStack.pop();
      evalStack.push(ops[t](a,b));
    } else if (funcs[t]) {
      evalStack.push(funcs[t](evalStack.pop()));
    }
  }
  return evalStack[0];
}

// Keyboard support
document.addEventListener("keydown", e => {
  if ("0123456789+-*/().".includes(e.key)) input(e.key);
  if (e.key === "Enter") calculate();
  if (e.key === "Backspace") del();
});
