const STORAGE_KEY = "advent_opened";
const AUTH_KEY = "advent_auth";
const MODE_KEY = "advent_mode"; // "her" | "admin"

// --- Авторизация ---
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
  return new Date() >= getWeekUnlockDate(weekIndex);
}

// Номер текущей недели (0-based). -1, если старт ещё не наступил.
function getCurrentWeekIndex() {
  const start = getStartDate();
  const now = new Date();
  if (now < start) return -1;
  const diffDays = Math.floor((now - start) / (1000 * 60 * 60 * 24));
  return Math.floor(diffDays / 7);
}

// --- Открытые ячейки (для неё) ---
function getOpened() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || []; }
  catch { return []; }
}
function markOpened(i) {
  const opened = getOpened();
  if (!opened.includes(i)) {
    opened.push(i);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(opened));
  }
}

// --- Режим ---
function getMode() {
  return localStorage.getItem(MODE_KEY) || "her";
}
function setMode(mode) {
  localStorage.setItem(MODE_KEY, mode);
  renderAll();
}

// --- Инициализация ---
function initApp() {
  document.getElementById("login-screen").classList.add("hidden");
  document.getElementById("app").classList.remove("hidden");

  document.getElementById("title").textContent = CONFIG.title;
  document.getElementById("subtitle").textContent = CONFIG.subtitle;

  // Панель переключения режимов показываем всегда (но по умолчанию режим "для неё")
  document.getElementById("admin-bar").classList.remove("hidden");

  document.getElementById("btn-her").addEventListener("click", () => setMode("her"));
  document.getElementById("btn-admin").addEventListener("click", () => setMode("admin"));

  renderAll();
}

function renderAll() {
  const mode = getMode();
  document.body.classList.toggle("admin-mode", mode === "admin");

  document.getElementById("btn-her").classList.toggle("active", mode === "her");
  document.getElementById("btn-admin").classList.toggle("active", mode === "admin");

  renderGrid();
  updateProgress();
}

// --- Сетка ---
function renderGrid() {
  const grid = document.getElementById("grid");
  grid.innerHTML = "";
  const mode = getMode();
  const opened = getOpened();
  const currentWeek = getCurrentWeekIndex();

  CONFIG.weeks.forEach((week, index) => {
    const cell = document.createElement("div");
    cell.className = "cell";
    cell.innerHTML = `<span class="week-num">${index + 1}</span>`;

    if (mode === "admin") {
      // Админ видит всё и может открыть любую
      const status = index < currentWeek ? "past" :
                     index === currentWeek ? "current" : "future";
      cell.classList.add(status);
      cell.innerHTML += `<span class="icon">${getIcon(week.type)}</span>`;
      cell.innerHTML += `<span class="badge">${status === "past" ? "прошла" : status === "current" ? "сейчас" : "будет"}</span>`;
      cell.innerHTML += `<span class="date-label">${formatDateShort(getWeekUnlockDate(index))}</span>`;
      cell.addEventListener("click", () => openWeek(index, true));
    } else {
      // Режим для неё: строго по неделям
      if (index < currentWeek) {
        // Прошедшие недели: если открыта — показываем иконку, можно перечитать
        cell.classList.add(opened.includes(index) ? "past" : "past");
        cell.innerHTML += `<span class="icon">${opened.includes(index) ? getIcon(week.type) : "📖"}</span>`;
        cell.addEventListener("click", () => openWeek(index, false));
      } else if (index === currentWeek) {
        // Текущая неделя: одна, яркая, пульсирует
        cell.classList.add("current");
        cell.innerHTML += `<span class="icon">🎁</span>`;
        cell.addEventListener("click", () => openWeek(index, false));
      } else {
        // Будущие — закрыты
        cell.classList.add("future");
        cell.innerHTML += `<span class="icon">🔒</span>`;
        cell.title = `Откроется ${formatDate(getWeekUnlockDate(index))}`;
      }
    }

    grid.appendChild(cell);
  });
}

function getIcon(type) {
  if (type === "image") return "📷";
  if (type === "coupon") return "🎟️";
  return "💌";
}

function openWeek(index, isAdminPreview) {
  const week = CONFIG.weeks[index];
  if (!week) return;

  if (!isAdminPreview) markOpened(index);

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

  // В админ-режиме добавляем ссылку "редактировать"
  if (getMode() === "admin") {
    const link = document.createElement("a");
    link.className = "admin-edit-btn";
    link.href = `https://github.com/ВАШ_НИК/advent-calendar/edit/main/config.js`;
    link.target = "_blank";
    link.textContent = "✏️ Редактировать config.js (неделя " + (index + 1) + ")";
    modalBody.appendChild(link);
  }

  document.getElementById("modal").classList.remove("hidden");
  if (!isAdminPreview) {
    renderGrid();
    updateProgress();
  }
}

document.getElementById("modal-close").addEventListener("click", () => {
  document.getElementById("modal").classList.add("hidden");
});
document.getElementById("modal").addEventListener("click", (e) => {
  if (e.target.id === "modal") document.getElementById("modal").classList.add("hidden");
});

function updateProgress() {
  const total = CONFIG.weeks.length;
  const currentWeek = getCurrentWeekIndex();
  const opened = getOpened().filter(i => i <= currentWeek).length;
  const percent = total ? (opened / total) * 100 : 0;

  document.getElementById("progress-text").textContent =
    `Открыто ${opened} из ${total} сюрпризов`;
  document.getElementById("progress-fill").style.width = percent + "%";
}

function formatDate(date) {
  return date.toLocaleDateString("ru-RU", { day: "numeric", month: "long" });
}
function formatDateShort(date) {
  return date.toLocaleDateString("ru-RU", { day: "2-digit", month: "2-digit" });
}

// --- Старт ---
if (checkAuth()) initApp();
