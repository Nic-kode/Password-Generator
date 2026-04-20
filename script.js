// Password Generator - Steps

// Create an array
// Fill the array with at least one number according to certain conditions:
// Password-length, Include Uppercase, Lowercase, Numbers, Symbols7
// Fill the rest of the array
// Shuffle the array and return it
// Display on UI

//DOM VARS
const range = document.getElementById("password-input");
const rangeUINumber = document.getElementById("range-value");
const isUppercase = document.getElementById("uppercase-input");
const isLowercase = document.getElementById("lowercase-input");
const isSymbols = document.getElementById("symbols-input");
const generateBtn = document.getElementById("generate-btn");
const passwordText = document.getElementById("password-text");
const strengthText = document.getElementById("strength-text");
const strengthBar = document.getElementById("strong-bar-fill");
const copyBtn = document.getElementById("copy-btn");

// reset checkboxes
window.addEventListener("DOMContentLoaded", () => {
  isUppercase.checked = false;
  isLowercase.checked = false;
  isSymbols.checked = false;

  includeUppercase = false;
  includeLowercase = false;
  includeSymbols = false;

  range.value = 12;
  passwordSize = 12;

  rangeUINumber.innerHTML = range.value;
  updateRange();
});

// modificar css del range slider
range.addEventListener("input", updateRange);
updateRange(); // inicial

//asignar valor de range a password size
range.addEventListener("input", function () {
  rangeUINumber.innerHTML = range.value;
  passwordSize = range.value;
  return passwordSize;
});

//checkbox uppercase
isUppercase.addEventListener("change", function () {
  if (isUppercase.checked) {
    includeUppercase = true;
  } else {
    includeUppercase = false;
  }
  return includeUppercase;
});

//checkbox lowercase
isLowercase.addEventListener("change", function () {
  if (isLowercase.checked) {
    includeLowercase = true;
  } else {
    includeLowercase = false;
  }
  return includeLowercase;
});

//checkbox symbols
isSymbols.addEventListener("change", function () {
  if (isSymbols.checked) {
    includeSymbols = true;
  } else {
    includeSymbols = false;
  }
  return includeSymbols;
});

//botón de generación
generateBtn.addEventListener("click", function () {
  let userp = CreatePassword(passwordSize);
  passwordText.innerHTML = userp;

  //Si es mensaje de error, no calcular strength
  if (userp === "Select at least one option" || userp.startsWith("Mínimo")) {
    resetStrengthUI();
    return;
  }

  //botón de copiar password
  copyBtn.addEventListener("click", function () {
    navigator.clipboard.writeText(userp);
    showToast("Password copied 🔐");
  });

  //Solo si la password es valida
  updateStrengthUI(userp);
});

// ============Password Logic=================

let passwordSize = 12;
let includeUppercase = false;
let includeLowercase = false;
let includeNumbers = false;
let includeSymbols = false;

const symbols = ["!", "@", "#", "$", "%", "&", "*", "-", "_", "+", "=", "?"];

const numbers = "123456789";

function CreatePassword(passwordLength) {
  let passwordArray = [];

  const allOptions = [];

  if (includeUppercase || includeLowercase) allOptions.push("letter");
  if (includeNumbers) allOptions.push("number");
  if (includeSymbols) allOptions.push("symbol");

  if (allOptions.length === 0) {
    return "Select at least one option";
  }

  const minRequired =
    (includeUppercase || includeLowercase ? 1 : 0) +
    (includeNumbers ? 1 : 0) +
    (includeSymbols ? 1 : 0);

  if (passwordLength < minRequired) {
    return `At least ${minRequired} caracteres`;
  }

  // Forzar mínimos
  if (includeUppercase || includeLowercase) {
    passwordArray.push(CreateRandomLetter(includeUppercase, includeLowercase));
  }

  if (includeNumbers) {
    passwordArray.push(numbers[Math.floor(Math.random() * numbers.length)]);
  }

  if (includeSymbols) {
    passwordArray.push(symbols[Math.floor(Math.random() * symbols.length)]);
  }

  // Rellenar
  while (passwordArray.length < passwordLength) {
    const randomType =
      allOptions[Math.floor(Math.random() * allOptions.length)];

    if (randomType === "letter") {
      passwordArray.push(
        CreateRandomLetter(includeUppercase, includeLowercase)
      );
    }

    if (randomType === "number") {
      passwordArray.push(numbers[Math.floor(Math.random() * numbers.length)]);
    }

    if (randomType === "symbol") {
      passwordArray.push(symbols[Math.floor(Math.random() * symbols.length)]);
    }
  }

  // Shuffle
  for (let i = passwordArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [passwordArray[i], passwordArray[j]] = [passwordArray[j], passwordArray[i]];
  }

  return passwordArray.join("");
}

function CreateRandomLetter(upper, lower) {
  const letters = "abcdefghijklmnopqrstuvwxyz";
  const letter = letters[Math.floor(Math.random() * letters.length)];

  // 50% upper, 50% lower
  if (upper === true && lower === true) {
    return Math.random() < 0.5 ? letter.toUpperCase() : letter;
  } else if (upper === true && lower === false) {
    return letter.toUpperCase();
  } else if (!upper && lower) {
    return letter;
  } else if (upper === false && lower === false) {
    return "";
  }
}

function updateRange() {
  const value = range.value;
  const min = range.min;
  const max = range.max;

  const percent = ((value - min) / (max - min)) * 100;

  range.style.background = `linear-gradient(
    to right,
    #125ea5 ${percent}%,
    #d6e4f0 ${percent}%
  )`;
}

function calculateEntropy(password) {
  let charsetSize = 0;

  if (/[a-z]/.test(password)) charsetSize += 26;
  if (/[A-Z]/.test(password)) charsetSize += 26;
  if (/[0-9]/.test(password)) charsetSize += 10;
  if (/[!@#$%&*\-_+=?]/.test(password)) charsetSize += 20;

  if (charsetSize === 0) return 0;

  let entropy = password.length * Math.log2(charsetSize);

  // Penalizaciones realistas
  if (/^(.)\1+$/.test(password)) entropy -= 20;

  return Math.max(0, entropy);
}

function getStrengthLevel(entropy) {
  if (entropy < 28) return "Very Weak";
  if (entropy < 36) return "Weak";
  if (entropy < 60) return "Medium";
  if (entropy < 128) return "Strong";
  return "Very Strong";
}

function updateStrengthUI(password) {
  const score = calculateEntropy(password);
  const level = getStrengthLevel(score);

  strengthText.innerHTML = level;

  let width = 0;
  let color = "";

  if (level === "Very Weak") {
    width = 20;
    color = "red";
  } else if (level === "Weak") {
    width = 40;
    color = "orange";
  } else if (level === "Medium") {
    width = 60;
    color = "yellowgreen";
  } else if (level === "Strong") {
    width = 80;
    color = "green";
  } else {
    width = 100;
    color = "darkorchid";
  }

  strengthBar.style.width = width + "%";
  strengthBar.style.background = color;
}

function showToast(message) {
  const toast = document.getElementById("toast");

  toast.textContent = message;
  toast.classList.add("show");

  setTimeout(() => {
    toast.classList.remove("show");
  }, 3000);
}
