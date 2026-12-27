// ===== НЕ ТРОГАЙ ЭТОТ ФАЙЛ (просто работает) =====

const STORAGE_KEY = "advent_opened";
const AUTH_KEY = "advent_auth";

// --- Логин ---
function checkAuth() {
  return localStorage.getItem(AUTH_KEY) === "true";
}

document.getElementById("login-btn").addEventListener("click", tryLogin);
document.getElementById("password-input").addEventListener("keypress", (e) => {
  if (e.key === "Enter") tryLogin();
});

function tryLogin() {
  const input = document.getElementById("password-input").value;
  if (input === CONFIG.password) {
    localStorage.setItem(AUTH_KEY, "true");
    initApp();
  } else {
    document.getElementById("login-error").textContent = "Неверный пароль 🙈";
  }
}

// --- Даты ---
function getStartDate() {
  return new Date(CONFIG.startDate + "T00:00:00");
}

function getWeekUnlockDate(weekIndex) {
  const start = getStartDate();
  const date = new Date(start);
  date.setDate(date.getDate() + weekIndex * 7);
  return date;
}

function isWeekUnlocked(weekIndex) {
  const unlockDate = getWeekUnlockDate(weekIndex);
  const now = new Date();
  return now >= unlockDate;
}

// --- Открытые ячейки ---
function getOpened() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

function markOpened(weekIndex) {
  const opened = getOpened();
  if (!opened.includes(weekIndex)) {
    opened.push(weekIndex);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(opened));
  }
}

// --- Рендер ---
function initApp() {
  document.getElementById("login-screen").classList.add("hidden");
  document.getElementById("app").classList.remove("hidden");

  document.getElementById("title").textContent = CONFIG.title;
  document.getElementById("subtitle").textContent = CONFIG.subtitle;

  renderGrid();
  updateProgress();
}

function renderGrid() {
  const grid = document.getElementById("grid");
  grid.innerHTML = "";
  const opened = getOpened();

  CONFIG.weeks.forEach((week, index) => {
    const cell = document.createElement("div");
    cell.className = "cell";

    const unlocked = isWeekUnlocked(index);
    const isOpened = opened.includes(index);

    if (!unlocked) {
      cell.classList.add("locked");
      cell.innerHTML = `<span class="week-num">${index + 1}</span><span class="icon">🔒</span>`;
      cell.title = `Откроется ${formatDate(getWeekUnlockDate(index))}`;
    } else if (isOpened) {
      cell.classList.add("opened");
      cell.innerHTML = `<span class="week-num">${index + 1}</span><span class="icon">${getIcon(week.type)}</span>`;
      cell.addEventListener("click", () => openWeek(index));
    } else {
      cell.classList.add("available");
      cell.innerHTML = `<span class="week-num">${index + 1}</span><span class="icon">🎁</span>`;
      cell.addEventListener("click", () => openWeek(index));
    }

    grid.appendChild(cell);
  });
}

function getIcon(type) {
  if (type === "image") return "📷";
  if (type === "coupon") return "🎟️";
  return "💌";
}

function openWeek(index) {
  const week = CONFIG.weeks[index];
  markOpened(index);

  const modalBody = document.getElementById("modal-body");
  modalBody.innerHTML = "";

  if (week.type === "image") {
    modalBody.innerHTML = `
      <img src="${week.image}" alt="Сюрприз" class="modal-image" onerror="this.style.display='none'">
      <p class="modal-caption">${week.caption || ""}</p>
    `;
  } else if (week.type === "coupon") {
    modalBody.innerHTML = `
      <div class="coupon">
        <h2>${week.title}</h2>
        <p>${week.description}</p>
        ${week.code ? `<div class="code">${week.code}</div>` : ""}
      </div>
    `;
  } else {
    modalBody.innerHTML = `
      <div class="text-content">
        <h2>${week.title}</h2>
        <p>${week.description}</p>
      </div>
    `;
  }

  document.getElementById("modal").classList.remove("hidden");
  renderGrid();
  updateProgress();
}

document.getElementById("modal-close").addEventListener("click", () => {
  document.getElementById("modal").classList.add("hidden");
});
document.getElementById("modal").addEventListener("click", (e) => {
  if (e.target.id === "modal") {
    document.getElementById("modal").classList.add("hidden");
  }
});

function updateProgress() {
  const total = CONFIG.weeks.length;
  const opened = getOpened().filter(i => isWeekUnlocked(i)).length;
  const percent = total ? (opened / total) * 100 : 0;

  document.getElementById("progress-text").textContent =
    `Открыто ${opened} из ${total} сюрпризов`;
  document.getElementById("progress-fill").style.width = percent + "%";
}

function formatDate(date) {
  return date.toLocaleDateString("ru-RU", { day: "numeric", month: "long" });
}

// --- Старт ---
if (checkAuth()) {
  initApp();
}
