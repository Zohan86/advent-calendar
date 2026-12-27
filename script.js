const STORAGE_KEY = "advent_opened";
const AUTH_KEY = "advent_auth";

function checkAuth() { return localStorage.getItem(AUTH_KEY) === "true"; }

document.getElementById("login-btn").addEventListener("click", tryLogin);
document.getElementById("password-input").addEventListener("keypress", (e) => { if (e.key === "Enter") tryLogin(); });

function tryLogin() {
  const input = document.getElementById("password-input").value;
  if (input === CONFIG.password) {
    localStorage.setItem(AUTH_KEY, "true");
    initApp();
  } else {
    document.getElementById("login-error").textContent = "Неверный пароль 🙈";
  }
}

function getStartDate() { return new Date(CONFIG.startDate + "T00:00:00"); }
function getWeekUnlockDate(weekIndex) {
  const date = new Date(getStartDate());
  date.setDate(date.getDate() + weekIndex * 7);
  return date;
}
function getCurrentWeekIndex() {
  const start = getStartDate();
  const now = new Date();
  if (now < start) return -1;
  return Math.floor(Math.floor((now - start) / 86400000) / 7);
}
function getOpened() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || []; } catch { return []; }
}
function markOpened(i) {
  const opened = getOpened();
  if (!opened.includes(i)) { opened.push(i); localStorage.setItem(STORAGE_KEY, JSON.stringify(opened)); }
}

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
  const currentWeek = getCurrentWeekIndex();

  CONFIG.weeks.forEach((week, index) => {
    const cell = document.createElement("div");
    cell.className = "cell";
    cell.innerHTML = `<span class="week-num">${index + 1}</span>`;

    if (index < currentWeek) {
      cell.classList.add("past");
      cell.innerHTML += `<span class="icon">${opened.includes(index) ? getIcon(week.type) : "📖"}</span>`;
      cell.addEventListener("click", () => openWeek(index));
    } else if (index === currentWeek) {
      cell.classList.add("current");
      cell.innerHTML += `<span class="icon">🎁</span>`;
      cell.addEventListener("click", () => openWeek(index));
    } else {
      cell.classList.add("future");
      cell.innerHTML += `<span class="icon">🔒</span>`;
      cell.title = `Откроется ${formatDate(getWeekUnlockDate(index))}`;
    }
    grid.appendChild(cell);
  });
}

function getIcon(type) { return type === "image" ? "📷" : type === "coupon" ? "🎟️" : "💌"; }

function openWeek(index) {
  const week = CONFIG.weeks[index];
  if (!week) return;
  markOpened(index);
  const modalBody = document.getElementById("modal-body");
  modalBody.innerHTML = "";

  if (week.type === "image") {
    modalBody.innerHTML = `
      <img src="${week.image}" alt="Сюрприз" class="modal-image"
           onerror="this.outerHTML='<p style=\\'color:#ff6b6b;text-align:center;\\'>⚠️ Фото не найдено.<br>Проверь путь: <b>${week.image}</b></p>'">
      <p class="modal-caption">${week.caption || ""}</p>`;
  } else if (week.type === "coupon") {
    modalBody.innerHTML = `<div class="coupon"><h2>${week.title}</h2><p>${week.description}</p>${week.code ? `<div class="code">${week.code}</div>` : ""}</div>`;
  } else {
    modalBody.innerHTML = `<div class="text-content"><h2>${week.title}</h2><p>${week.description}</p></div>`;
  }

  document.getElementById("modal").classList.remove("hidden");
  renderGrid();
  updateProgress();
}

document.getElementById("modal-close").addEventListener("click", () => document.getElementById("modal").classList.add("hidden"));
document.getElementById("modal").addEventListener("click", (e) => { if (e.target.id === "modal") document.getElementById("modal").classList.add("hidden"); });

function updateProgress() {
  const total = CONFIG.weeks.length;
  const currentWeek = getCurrentWeekIndex();
  const opened = getOpened().filter(i => i <= currentWeek).length;
  document.getElementById("progress-text").textContent = `Открыто ${opened} из ${total} сюрпризов`;
  document.getElementById("progress-fill").style.width = (total ? (opened / total) * 100 : 0) + "%";
}
function formatDate(date) { return date.toLocaleDateString("ru-RU", { day: "numeric", month: "long" }); }

if (checkAuth()) initApp();
