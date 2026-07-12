// ═══════════════════════════════════════════════════════════
//  TransitOps — login.js
// ═══════════════════════════════════════════════════════════

// ── DEMO ACCOUNTS ────────────────────────────────────────────
const DEMO_ACCOUNTS = {
  "fleet@transitops.com":   { pass: "fleet123",   name: "Anita Shah",  role: "Fleet Manager",
    extra: {} },
  "driver@transitops.com":  { pass: "driver123",  name: "Ravi Desai",  role: "Driver",
    extra: { "license-no": "GJ01 20230004521", "vehicle-id": "TO-VH-014" } },
  "safety@transitops.com":  { pass: "safety123",  name: "Meera Nair",  role: "Safety Officer",
    extra: { "badge-id": "SO-2291" } },
  "finance@transitops.com": { pass: "finance123", name: "Karan Mehta", role: "Financial Analyst",
    extra: { "finance-id": "FIN-0087" } },
};

// ── ROLE CONFIG ───────────────────────────────────────────────
const ROLE_HINTS = {
  "Fleet Manager":     "Standard sign-in — email and password only.",
  "Driver":            "Extra verification required — license & vehicle ID, for safety.",
  "Safety Officer":    "Verified sign-in — safety badge ID required.",
  "Financial Analyst": "Verified sign-in — finance employee ID required.",
};

const ROLE_EXTRA_FIELDS = {
  "Fleet Manager":     [],
  "Driver":            ["driver-fields"],
  "Safety Officer":    ["safety-fields"],
  "Financial Analyst": ["finance-fields"],
};

const ROLE_DASHBOARD = {
  "Fleet Manager":     "fleet-dashboard.html",
  "Driver":            "driver-dashboard.html",
  "Safety Officer":    "safety-dashboard.html",
  "Financial Analyst": "finance-dashboard.html",
};

// ── STATE ─────────────────────────────────────────────────────
let mode = "login";           // 'login' | 'register'
let selectedRole = "Fleet Manager";
let pwVisible = false;
let pendingRedirectUser = null;

// ── ELEMENTS ──────────────────────────────────────────────────
const $ = id => document.getElementById(id);

// ── INIT ──────────────────────────────────────────────────────
document.addEventListener("DOMContentLoaded", () => {
  buildBars();
  updateBadge();
  setRole("Fleet Manager");

  // Nav login buttons open the "select user type" modal
  $("open-type-modal").addEventListener("click", () => openModal("type-modal"));
  $("open-type-modal-2").addEventListener("click", () => openModal("type-modal"));

  // Type modal — role buttons
  document.querySelectorAll(".type-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      setRole(btn.dataset.role);
      closeModal("type-modal");
      openModal("auth-modal");
    });
  });
  $("cancel-type-modal").addEventListener("click", () => closeModal("type-modal"));

  // Auth modal — role pills
  document.querySelectorAll(".role-pill").forEach(pill => {
    pill.addEventListener("click", () => setRole(pill.dataset.role));
  });

  $("close-auth-modal").addEventListener("click", () => closeModal("auth-modal"));

  // Success modal
  $("close-success-modal").addEventListener("click", () => {
    closeModal("success-modal");
    if (pendingRedirectUser) window.location.href = ROLE_DASHBOARD[pendingRedirectUser.role] || "fleet-dashboard.html";
  });

  // Close modals when clicking the dark overlay itself
  document.querySelectorAll(".modal-overlay").forEach(ov => {
    ov.addEventListener("click", e => { if (e.target === ov) closeModal(ov.id); });
  });

  // Redirect if already logged in
  const stored = sessionStorage.getItem("to_user");
  if (stored) window.location.href = ROLE_DASHBOARD[JSON.parse(stored).role] || "fleet-dashboard.html";
});

// ── MODAL HELPERS ───────────────────────────────────────────────
function openModal(id)  { $(id).classList.add("show"); }
function closeModal(id) { $(id).classList.remove("show"); }

// ── ANIMATED BARS ─────────────────────────────────────────────
function buildBars() {
  const container = document.querySelector(".bars-bg");
  if (!container) return;
  const heights = [55, 72, 45, 80, 60, 90, 40, 70, 50, 85, 65, 48, 78, 55, 88, 42, 68, 58, 75, 52];
  container.innerHTML = heights.map((h, i) => `
    <div class="bar" style="height:${h}%;--dur:${2.5 + (i % 5) * 0.4}s;--delay:${(i * 0.15) % 1.8}s"></div>
  `).join("");
}

// ── LIVE STATS COUNTER ─────────────────────────────────────────
let tripCount = 8;
let utilPct   = 98.4;

function updateBadge() {
  setInterval(() => {
    tripCount = Math.max(5, tripCount + (Math.random() > 0.5 ? 1 : -1));
    utilPct   = Math.min(99.9, Math.max(94, utilPct + (Math.random() - 0.5) * 0.3));
    const tripEl = $("live-trips");
    const utilEl = $("fleet-util");
    if (tripEl) tripEl.textContent = tripCount;
    if (utilEl) utilEl.textContent = utilPct.toFixed(1) + "%";
  }, 3000);
}

// ── ROLE SELECTION ───────────────────────────────────────────────
function setRole(role) {
  selectedRole = role;

  document.querySelectorAll(".role-pill").forEach(pill => {
    pill.classList.toggle("active", pill.dataset.role === role);
  });

  $("role-hint").textContent = ROLE_HINTS[role] || "";

  const activeIds = ROLE_EXTRA_FIELDS[role] || [];
  document.querySelectorAll(".role-fields").forEach(el => {
    el.classList.toggle("active", mode === "login" && activeIds.includes(el.id));
  });
}

// ── LOGIN / SIGN UP TABS ─────────────────────────────────────────
function switchMode(m) {
  mode = m;
  $("tab-login").classList.toggle("active",    m === "login");
  $("tab-register").classList.toggle("active", m === "register");

  document.querySelectorAll(".register-only").forEach(el => {
    el.style.display = m === "register" ? "block" : "none";
  });

  $("submit-text").textContent = m === "login" ? "Login" : "Sign Up";

  setRole(selectedRole); // re-evaluate which role-fields should show
  clearAlert();
}

// ── PASSWORD TOGGLE ───────────────────────────────────────────
function togglePw() {
  pwVisible = !pwVisible;
  const input = $("password");
  const icon  = $("pw-icon");
  input.type  = pwVisible ? "text" : "password";
  icon.className = pwVisible ? "ti ti-eye-off" : "ti ti-eye";
}

// ── ALERTS ────────────────────────────────────────────────────
function showErr(msg) {
  const el = $("alert");
  el.className = "alert alert-err show";
  el.innerHTML = `<i class="ti ti-alert-circle"></i> ${msg}`;
}

function showOk(msg) {
  const el = $("alert");
  el.className = "alert alert-ok show";
  el.innerHTML = `<i class="ti ti-circle-check"></i> ${msg}`;
}

function clearAlert() { $("alert").className = "alert"; }

// ── LOADING STATE ─────────────────────────────────────────────
function setLoading(on) {
  const btn = $("submit-btn");
  btn.classList.toggle("loading", on);
  btn.disabled = on;
}

// ── SUCCESS POPUP + REDIRECT ───────────────────────────────────
function showSuccessAndRedirect(user, titleText, subText) {
  pendingRedirectUser = user;
  closeModal("auth-modal");
  $("success-title").textContent = titleText;
  $("success-sub").textContent   = subText;
  openModal("success-modal");

  setTimeout(() => {
    closeModal("success-modal");
    window.location.href = ROLE_DASHBOARD[user.role] || "fleet-dashboard.html";
  }, 1800);
}

// ── SUBMIT ────────────────────────────────────────────────────
async function handleSubmit(e) {
  e.preventDefault();
  clearAlert();

  if (mode === "register") {
    await handleRegister();
    return;
  }

  const email = $("email").value.trim().toLowerCase();
  const pass  = $("password").value;
  const role  = selectedRole;

  if (!email || !pass) { showErr("Please fill in all fields."); return; }

  // Role-specific verification fields
  const requiredExtra = ROLE_EXTRA_FIELDS[role].flatMap(groupId =>
    Array.from(document.querySelectorAll(`#${groupId} input`)).map(i => i.id)
  );
  for (const fieldId of requiredExtra) {
    if (!$(fieldId).value.trim()) {
      showErr("Please complete the additional verification fields for this role.");
      return;
    }
  }

  setLoading(true);
  await delay(900);

  const account = DEMO_ACCOUNTS[email];

  if (!account || account.pass !== pass) {
    setLoading(false);
    showErr("Invalid email or password. Try fleet@transitops.com / fleet123.");
    return;
  }

  if (account.role !== role) {
    setLoading(false);
    showErr(`This account is registered as ${account.role}. Select that role above to continue.`);
    return;
  }

  const user = { name: account.name, email, role: account.role };
  sessionStorage.setItem("to_user", JSON.stringify(user));
  setLoading(false);
  showSuccessAndRedirect(user, "Logged in!", `Redirecting to your ${user.role} dashboard…`);
}

// ── REGISTER ──────────────────────────────────────────────────
async function handleRegister() {
  const name  = $("full-name").value.trim();
  const email = $("email").value.trim();
  const pass  = $("password").value;
  const confirm = $("confirm-password").value;
  const role  = selectedRole;

  if (!name || !email || !pass || !confirm) { showErr("Please fill in all fields."); return; }
  if (pass.length < 6) { showErr("Password must be at least 6 characters."); return; }
  if (!email.includes("@")) { showErr("Please enter a valid email address."); return; }
  if (pass !== confirm) { showErr("Passwords do not match."); return; }

  setLoading(true);
  await delay(1100);
  setLoading(false);

  const user = { name, email, role };
  sessionStorage.setItem("to_user", JSON.stringify(user));
  showSuccessAndRedirect(user, `${role} Account Created!`, `Redirecting to your ${role} dashboard…`);
}

// ── HELPERS ───────────────────────────────────────────────────
function delay(ms) { return new Promise(r => setTimeout(r, ms)); }
