/* ===== CONFIG ===== */
const API = "http://localhost:3001/api";
let token = localStorage.getItem("fittrack_token");

/* ===== MOCK DATA ===== */
const mockWorkouts = [
  { id: "1", name: "Upper Body Power", type: "Strength", duration: 45 },
  { id: "2", name: "HIIT Cardio Blast", type: "Cardio", duration: 30 },
  { id: "3", name: "Leg Day", type: "Strength", duration: 50 },
  { id: "4", name: "Yoga Flow", type: "Flexibility", duration: 40 },
];
const mockExercises = [
  { name: "Bench Press", muscle: "Chest", sets: 4, reps: 10 },
  { name: "Deadlift", muscle: "Back", sets: 3, reps: 8 },
  { name: "Squats", muscle: "Legs", sets: 4, reps: 12 },
  { name: "Shoulder Press", muscle: "Shoulders", sets: 3, reps: 10 },
  { name: "Bicep Curls", muscle: "Arms", sets: 3, reps: 15 },
  { name: "Plank", muscle: "Core", sets: 3, reps: 60 },
];
const mockPlans = [
  { id: "1", name: "Basic Monthly", price: 29.99, duration: 30, active: true, expiresAt: "2026-04-15" },
  { id: "2", name: "Premium Quarterly", price: 79.99, duration: 90, active: true, expiresAt: "2026-06-01" },
  { id: "3", name: "Annual Pro", price: 249.99, duration: 365, active: false, expiresAt: "2025-12-31" },
];
const mockCheckins = [
  { id: "1", date: "2026-03-22", time: "08:30", status: "checked-in" },
  { id: "2", date: "2026-03-21", time: "09:15", status: "checked-in" },
  { id: "3", date: "2026-03-20", time: "—", status: "missed" },
  { id: "4", date: "2026-03-19", time: "07:45", status: "checked-in" },
];
const mockUser = { name: "Alex Johnson", email: "alex@fittrack.com", role: "Admin" };

let workouts = [...mockWorkouts];
let exercises = [...mockExercises];
let plans = [...mockPlans];
let checkins = [...mockCheckins];
let currentUser = { ...mockUser };
let sidebarCollapsed = false;

/* ===== AUTH ===== */
function showPage(page) {
  document.getElementById("page-login").classList.toggle("hidden", page !== "login");
  document.getElementById("page-register").classList.toggle("hidden", page !== "register");
  document.getElementById("app-layout").classList.toggle("hidden", page === "login" || page === "register");
}

document.getElementById("login-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const email = document.getElementById("login-email").value.trim();
  const pass = document.getElementById("login-password").value.trim();
  const errEl = document.getElementById("login-error");
  errEl.classList.add("hidden");
  if (!email || !pass) { errEl.textContent = "Please fill in all fields."; errEl.classList.remove("hidden"); return; }
  // Try API, fallback to mock
  try {
    const res = await fetch(`${API}/auth/login`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password: pass }) });
    if (!res.ok) throw new Error();
    const data = await res.json();
    token = data.token;
    localStorage.setItem("fittrack_token", token);
  } catch {
    // Mock login
    token = "mock-jwt-token-" + Date.now();
    localStorage.setItem("fittrack_token", token);
  }
  showPage("dashboard");
  initDashboard();
});

document.getElementById("register-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const name = document.getElementById("reg-name").value.trim();
  const email = document.getElementById("reg-email").value.trim();
  const pass = document.getElementById("reg-password").value.trim();
  const errEl = document.getElementById("register-error");
  errEl.classList.add("hidden");
  if (!name || !email || !pass) { errEl.textContent = "Please fill in all fields."; errEl.classList.remove("hidden"); return; }
  if (pass.length < 6) { errEl.textContent = "Password must be at least 6 characters."; errEl.classList.remove("hidden"); return; }
  try {
    const res = await fetch(`${API}/auth/register`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name, email, password: pass }) });
    if (!res.ok) throw new Error();
  } catch { /* mock ok */ }
  currentUser = { name, email, role: "User" };
  showPage("login");
});

function doLogout() {
  token = null;
  localStorage.removeItem("fittrack_token");
  showPage("login");
}

/* ===== NAV ===== */
document.querySelectorAll(".nav-link").forEach(link => {
  link.addEventListener("click", (e) => {
    e.preventDefault();
    const page = link.dataset.page;
    document.querySelectorAll(".nav-link").forEach(l => l.classList.remove("active"));
    link.classList.add("active");
    document.querySelectorAll(".page-section").forEach(s => s.classList.add("hidden"));
    document.getElementById("sec-" + page).classList.remove("hidden");
    // Close mobile sidebar
    document.getElementById("sidebar").classList.remove("open");
    document.getElementById("mobile-overlay").classList.add("hidden");
  });
});

/* ===== SIDEBAR TOGGLE ===== */
document.getElementById("sidebar-toggle").addEventListener("click", () => {
  sidebarCollapsed = !sidebarCollapsed;
  document.getElementById("sidebar").classList.toggle("collapsed", sidebarCollapsed);
});

document.getElementById("mobile-menu-btn").addEventListener("click", toggleSidebar);
function toggleSidebar() {
  const sb = document.getElementById("sidebar");
  const ov = document.getElementById("mobile-overlay");
  sb.classList.toggle("open");
  ov.classList.toggle("hidden");
}

/* ===== INIT DASHBOARD ===== */
function initDashboard() {
  // User info
  document.getElementById("user-display-name").textContent = currentUser.name;
  const initials = currentUser.name.split(" ").map(w => w[0]).join("").toUpperCase().slice(0, 2);
  document.getElementById("user-avatar").textContent = initials;
  // Stats
  document.getElementById("stat-workouts").textContent = workouts.length;
  document.getElementById("stat-members").textContent = "128";
  document.getElementById("stat-checkins").textContent = checkins.filter(c => c.status === "checked-in").length;
  document.getElementById("stat-plans").textContent = plans.filter(p => p.active).length;
  // Render
  renderWorkouts();
  renderExercises();
  renderPlans();
  renderCheckins();
  renderSettings();
  drawChart();
}

/* ===== RENDER WORKOUTS ===== */
function renderWorkouts() {
  const tbody = document.querySelector("#workouts-table tbody");
  tbody.innerHTML = workouts.map(w => `<tr>
    <td><strong>${w.name}</strong></td><td>${w.type}</td><td>${w.duration} min</td>
    <td><button class="btn btn-danger" onclick="deleteWorkout('${w.id}')">Delete</button></td>
  </tr>`).join("");
}
function addWorkout(e) {
  e.preventDefault();
  const name = document.getElementById("wo-name").value.trim();
  const type = document.getElementById("wo-type").value;
  const duration = parseInt(document.getElementById("wo-duration").value);
  if (!name || !duration) return;
  workouts.push({ id: Date.now().toString(), name, type, duration });
  renderWorkouts();
  document.getElementById("stat-workouts").textContent = workouts.length;
  closeModal("workout-modal");
  e.target.reset();
}
function deleteWorkout(id) {
  workouts = workouts.filter(w => w.id !== id);
  renderWorkouts();
  document.getElementById("stat-workouts").textContent = workouts.length;
}

/* ===== RENDER EXERCISES ===== */
function renderExercises() {
  const tbody = document.querySelector("#exercises-table tbody");
  tbody.innerHTML = exercises.map(ex => `<tr>
    <td><strong>${ex.name}</strong></td><td>${ex.muscle}</td><td>${ex.sets}</td><td>${ex.reps}</td>
  </tr>`).join("");
}
function addExercise(e) {
  e.preventDefault();
  const name = document.getElementById("ex-name").value.trim();
  const muscle = document.getElementById("ex-muscle").value;
  const sets = parseInt(document.getElementById("ex-sets").value);
  const reps = parseInt(document.getElementById("ex-reps").value);
  if (!name) return;
  exercises.push({ name, muscle, sets, reps });
  renderExercises();
  closeModal("exercise-modal");
  e.target.reset();
}

/* ===== RENDER PLANS ===== */
function renderPlans() {
  const grid = document.getElementById("plans-grid");
  grid.innerHTML = plans.map(p => {
    const daysLeft = Math.max(0, Math.ceil((new Date(p.expiresAt) - Date.now()) / 864e5));
    const pct = Math.min(100, ((p.duration - daysLeft) / p.duration) * 100);
    return `<div class="plan-card">
      <div class="plan-header"><h3>${p.name}</h3><span class="badge ${p.active ? 'badge-active' : 'badge-inactive'}">${p.active ? 'Active' : 'Inactive'}</span></div>
      <p class="plan-price">$${p.price.toFixed(2)} <span>/ ${p.duration}d</span></p>
      <div><div class="plan-progress"><span>${daysLeft} days left</span><span>${Math.round(pct)}%</span></div><div class="progress-bar"><div class="progress-fill" style="width:${pct}%"></div></div></div>
      <p class="plan-expires">Expires: ${p.expiresAt}</p>
      <button class="btn btn-success">${p.active ? 'Renew' : 'Activate'}</button>
    </div>`;
  }).join("");
}
function addPlan(e) {
  e.preventDefault();
  const name = document.getElementById("pl-name").value.trim();
  const price = parseFloat(document.getElementById("pl-price").value);
  const duration = parseInt(document.getElementById("pl-duration").value);
  if (!name) return;
  const exp = new Date(); exp.setDate(exp.getDate() + duration);
  plans.push({ id: Date.now().toString(), name, price, duration, active: true, expiresAt: exp.toISOString().split("T")[0] });
  renderPlans();
  document.getElementById("stat-plans").textContent = plans.filter(p => p.active).length;
  closeModal("plan-modal");
  e.target.reset();
}

/* ===== RENDER CHECKINS ===== */
function renderCheckins() {
  const tbody = document.querySelector("#checkins-table tbody");
  tbody.innerHTML = checkins.map(c => `<tr>
    <td><strong>${c.date}</strong></td><td>${c.time}</td>
    <td><span class="badge-status ${c.status === 'checked-in' ? 'badge-checkedin' : 'badge-missed'}">${c.status === 'checked-in' ? 'Checked In' : 'Missed'}</span></td>
  </tr>`).join("");
  // Update button state
  const today = new Date().toISOString().split("T")[0];
  const btn = document.getElementById("checkin-btn");
  const done = checkins.some(c => c.date === today && c.status === "checked-in");
  btn.disabled = done;
  btn.textContent = done ? "✅ Already Checked In" : "📅 Check In Now";
}
function doCheckin() {
  const today = new Date().toISOString().split("T")[0];
  if (checkins.some(c => c.date === today && c.status === "checked-in")) {
    showCheckinMsg("error", "You have already checked in today!");
    return;
  }
  const now = new Date();
  checkins.unshift({ id: Date.now().toString(), date: today, time: now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }), status: "checked-in" });
  renderCheckins();
  document.getElementById("stat-checkins").textContent = checkins.filter(c => c.status === "checked-in").length;
  showCheckinMsg("success", "Check-in successful! 💪");
}
function showCheckinMsg(type, text) {
  const el = document.getElementById("checkin-msg");
  el.className = `alert alert-${type}`;
  el.textContent = text;
  setTimeout(() => el.classList.add("hidden"), 3000);
}

/* ===== SETTINGS ===== */
function renderSettings() {
  document.getElementById("set-name").value = currentUser.name;
  document.getElementById("set-email").value = currentUser.email;
  document.getElementById("set-role").value = currentUser.role;
}
function saveSettings(e) {
  e.preventDefault();
  currentUser.name = document.getElementById("set-name").value;
  currentUser.email = document.getElementById("set-email").value;
  document.getElementById("user-display-name").textContent = currentUser.name;
  const msg = document.getElementById("settings-saved");
  msg.classList.remove("hidden");
  setTimeout(() => msg.classList.add("hidden"), 2000);
}

/* ===== CHART ===== */
function drawChart() {
  const canvas = document.getElementById("chart-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const w = canvas.width = canvas.parentElement.clientWidth - 48;
  const h = 200;
  canvas.height = h;
  const data = [3, 5, 4, 7, 6, 8, 5, 9, 7, 10, 8, 12];
  const labels = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  const maxV = Math.max(...data);
  const padL = 40, padB = 30, padT = 10;
  const chartW = w - padL - 20;
  const chartH = h - padB - padT;
  ctx.clearRect(0, 0, w, h);
  // Grid
  ctx.strokeStyle = "#e2e8f0"; ctx.lineWidth = 1;
  for (let i = 0; i <= 4; i++) {
    const y = padT + (chartH / 4) * i;
    ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(w - 20, y); ctx.stroke();
    ctx.fillStyle = "#94a3b8"; ctx.font = "11px Inter, sans-serif"; ctx.textAlign = "right";
    ctx.fillText(Math.round(maxV - (maxV / 4) * i), padL - 8, y + 4);
  }
  // Line
  ctx.beginPath(); ctx.strokeStyle = "#3b82f6"; ctx.lineWidth = 2.5; ctx.lineJoin = "round";
  const points = [];
  data.forEach((v, i) => {
    const x = padL + (chartW / (data.length - 1)) * i;
    const y = padT + chartH - (v / maxV) * chartH;
    points.push({ x, y });
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  });
  ctx.stroke();
  // Fill
  ctx.lineTo(points[points.length - 1].x, padT + chartH);
  ctx.lineTo(points[0].x, padT + chartH);
  ctx.closePath();
  const grad = ctx.createLinearGradient(0, padT, 0, padT + chartH);
  grad.addColorStop(0, "rgba(59,130,246,.15)"); grad.addColorStop(1, "rgba(59,130,246,0)");
  ctx.fillStyle = grad; ctx.fill();
  // Dots
  points.forEach(p => { ctx.beginPath(); ctx.arc(p.x, p.y, 4, 0, Math.PI * 2); ctx.fillStyle = "#3b82f6"; ctx.fill(); ctx.strokeStyle = "#fff"; ctx.lineWidth = 2; ctx.stroke(); });
  // Labels
  ctx.fillStyle = "#94a3b8"; ctx.font = "11px Inter, sans-serif"; ctx.textAlign = "center";
  labels.forEach((l, i) => { const x = padL + (chartW / (data.length - 1)) * i; ctx.fillText(l, x, h - 8); });
}

/* ===== MODALS ===== */
function openModal(id) { document.getElementById(id).classList.remove("hidden"); }
function closeModal(id) { document.getElementById(id).classList.add("hidden"); }

/* ===== INIT ===== */
if (token) { showPage("dashboard"); initDashboard(); } else { showPage("login"); }
window.addEventListener("resize", () => { if (document.getElementById("sec-dashboard") && !document.getElementById("sec-dashboard").classList.contains("hidden")) drawChart(); });
