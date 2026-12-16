const API = "/api";
const modal = document.getElementById("authModal");
const form = document.getElementById("authForm");
const message = document.getElementById("formMessage");
const nameField = document.getElementById("nameField");
const roleField = document.getElementById("roleField");
const modalTitle = document.getElementById("modalTitle");
const modalIntro = document.getElementById("modalIntro");
const authSubmit = document.getElementById("authSubmit");
const switchText = document.getElementById("switchText");
const switchMode = document.getElementById("switchMode");
let authMode = "register";

document.getElementById("year").textContent = new Date().getFullYear();

function openAuth(mode) {
  authMode = mode;
  message.textContent = "";
  const registering = mode === "register";
  nameField.hidden = !registering;
  roleField.hidden = !registering;
  document.getElementById("fullName").required = registering;
  modalTitle.textContent = registering ? "Create your account" : "Welcome back";
  modalIntro.textContent = registering ? "Start building your next possibility." : "Sign in to continue your learning journey.";
  authSubmit.innerHTML = registering ? 'Create account <span>→</span>' : 'Log in <span>→</span>';
  switchText.textContent = registering ? "Already have an account?" : "New to NeoLearn?";
  switchMode.textContent = registering ? "Log in" : "Create account";
  document.getElementById("password").autocomplete = registering ? "new-password" : "current-password";
  modal.hidden = false;
  document.getElementById("email").focus();
}
document.querySelectorAll("[data-open]").forEach(button => button.addEventListener("click", () => openAuth(button.dataset.open)));
document.getElementById("modalClose").addEventListener("click", () => modal.hidden = true);
modal.addEventListener("click", event => { if (event.target === modal) modal.hidden = true; });
switchMode.addEventListener("click", () => openAuth(authMode === "register" ? "login" : "register"));

form.addEventListener("submit", async event => {
  event.preventDefault();
  message.textContent = "Please wait…";
  authSubmit.disabled = true;
  const data = Object.fromEntries(new FormData(form).entries());
  const endpoint = authMode === "register" ? "/auth/register" : "/auth/login";
  try {
    const response = await fetch(API + endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data)
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.message || "Unable to continue.");
    // The token is held only for this browser session. A hardened production app
    // should move authentication to secure, HttpOnly cookies.
    sessionStorage.setItem("neolearn_token", result.token);
    sessionStorage.setItem("neolearn_user", JSON.stringify(result.user));
    modal.hidden = true;
    showToast(`Welcome to NeoLearn, ${result.user.fullName || result.user.full_name}!`);
    renderSignedInState(result.user);
    form.reset();
  } catch (error) {
    message.textContent = error.message;
  } finally {
    authSubmit.disabled = false;
  }
});

function renderSignedInState(user) {
  const actions = document.querySelector(".header-actions");
  actions.innerHTML = `<span class="signed-in-label">Hi, ${escapeHtml(user.fullName || user.full_name || "Learner")}</span><button class="btn btn-primary" id="dashboardButton">My learning</button><button class="btn btn-quiet" id="logoutButton">Log out</button>`;
  document.getElementById("logoutButton").addEventListener("click", () => {
    sessionStorage.removeItem("neolearn_token");
    sessionStorage.removeItem("neolearn_user");
    location.reload();
  });
  document.getElementById("dashboardButton").addEventListener("click", () => showToast("Your full learning dashboard is coming in the next build milestone."));
}
function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, char => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[char]));
}
let toastTimer;
function showToast(text) {
  const toast = document.getElementById("toast");
  toast.textContent = text;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 3000);
}

async function loadCourses() {
  const grid = document.getElementById("courseGrid");
  try {
    const response = await fetch(API + "/courses");
    if (!response.ok) throw new Error("Could not load courses");
    const { courses } = await response.json();
    if (!courses.length) return;
    grid.innerHTML = courses.map(course => `<article class="course-card"><div class="course-meta">${escapeHtml(course.category)} · ${escapeHtml(course.level)}</div><h3>${escapeHtml(course.title)}</h3><p>${escapeHtml(course.description || "Explore this learning opportunity.")}</p><small>Teacher: ${escapeHtml(course.teacherName)}</small></article>`).join("");
  } catch {
    grid.innerHTML = '<div class="empty-state"><h3>Courses are temporarily unavailable.</h3><p>Please try again later.</p></div>';
  }
}
document.getElementById("menuToggle").addEventListener("click", () => {
  const nav = document.getElementById("navLinks");
  const open = nav.classList.toggle("open");
  document.getElementById("menuToggle").setAttribute("aria-expanded", String(open));
});
document.querySelectorAll("#navLinks a").forEach(link => link.addEventListener("click", () => {
  document.getElementById("navLinks").classList.remove("open");
  document.getElementById("menuToggle").setAttribute("aria-expanded", "false");
}));
const savedUser = sessionStorage.getItem("neolearn_user");
if (savedUser) {
  try { renderSignedInState(JSON.parse(savedUser)); } catch { sessionStorage.clear(); }
}
loadCourses();
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => navigator.serviceWorker.register("/service-worker.js").catch(() => {}));
}
