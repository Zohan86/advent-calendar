const AUTH_KEY = "advent_admin_auth";
const ADMIN_PASSWORD = "admin123"; // ← поменяй на свой

function checkAuth() { return localStorage.getItem(AUTH_KEY) === "true"; }

document.getElementById("login-btn").addEventListener("click", tryLogin);
document.getElementById("password-input").addEventListener("keypress", (e) => { if (e.key === "Enter") tryLogin(); });

function tryLogin() {
  const input = document.getElementById("password-input").value;
  if (input === ADMIN_PASSWORD) {
    localStorage.setItem(AUTH_KEY, "true");
    initAdmin();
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

function initAdmin() {
  document.getElementById("login-screen").classList.add("hidden");
  document.getElementById("app").classList.remove("hidden");
  document.getElementById("title").textContent = CONFIG.title;
  document.getElementById("subtitle").textContent = CONFIG.subtitle;
  renderGrid();
}

function renderGrid() {
  const grid = document.getElementById("grid");
  grid.innerHTML = "";
  const currentWeek = getCurrentWeekIndex();

  CONFIG.weeks.forEach((week, index) => {
    const cell = document.createElement("div");
    cell.className = "cell";
    const status = index < currentWeek ? "past" : index === currentWeek ? "current" : "future";
    cell.classList.add(status);

    cell.innerHTML = `
      <span class="week-num">${index + 1}</span>
      <span class="icon">${getIcon(week.type)}</span>
      <span class="badge">${status === "past" ? "прошла" : status === "current" ? "сейчас" : "будет"}</span>
      <span class="date-label">${formatDateShort(getWeekUnlockDate(index))}</span>
    `;
    cell.addEventListener("click", () => openWeek(index));
    grid.appendChild(cell);
  });
}

function getIcon(type) { return type === "image" ? "📷" : type === "coupon" ? "🎟️" : "💌"; }

function openWeek(index) {
  const week = CONFIG.weeks[index];
  if (!week) return;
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

  const link = document.createElement("a");
  link.className = "admin-edit-btn";
  link.href = `https://github.com/Zohan86/advent-calendar/edit/main/config.js`;
  link.target = "_blank";
  link.textContent = `✏️ Редактировать config.js (неделя ${index + 1})`;
  modalBody.appendChild(link);

  document.getElementById("modal").classList.remove("hidden");
}

document.getElementById("modal-close").addEventListener("click", () => document.getElementById("modal").classList.add("hidden"));
document.getElementById("modal").addEventListener("click", (e) => { if (e.target.id === "modal") document.getElementById("modal").classList.add("hidden"); });

function formatDateShort(date) { return date.toLocaleDateString("ru-RU", { day: "2-digit", month: "2-digit" }); }

if (checkAuth()) initAdmin();
