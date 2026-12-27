// FocusFlow interactions (loaded with "defer", so the HTML is already parsed)

// Tells the CSS that JavaScript is available
document.documentElement.classList.add("js");

/* ---------- 1. Mobile navigation ---------- */
const navToggle = document.getElementById("navToggle");
const navMenu = document.getElementById("navMenu");

function setMenu(open) {
  navMenu.classList.toggle("open", open);
  navToggle.setAttribute("aria-expanded", String(open));
  navToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
}

const isMenuOpen = () => navMenu.classList.contains("open");

navToggle.addEventListener("click", () => setMenu(!isMenuOpen()));

// Close after choosing a link or button, or clicking outside the menu
document.addEventListener("click", (event) => {
  if (!isMenuOpen() || navToggle.contains(event.target)) return;
  const choseItem = event.target.closest("#navMenu a, #navMenu button");
  if (choseItem || !navMenu.contains(event.target)) setMenu(false);
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && isMenuOpen()) {
    setMenu(false);
    navToggle.focus();
  }
});

// Reset the menu when the screen grows to desktop size
window.matchMedia("(min-width: 861px)").addEventListener("change", () => setMenu(false));

/* ---------- 2. Header shadow and active nav link ---------- */
const header = document.getElementById("header");
const navLinks = document.querySelectorAll(".nav-links a");
const sections = [...navLinks].map((link) => document.querySelector(link.getAttribute("href")));

function updateOnScroll() {
  header.classList.toggle("scrolled", window.scrollY > 10);

  // The current section is the last one that has passed the upper third of the screen
  let currentId = "home";
  sections.forEach((section) => {
    if (section.getBoundingClientRect().top <= window.innerHeight / 3) currentId = section.id;
  });

  // The footer may never reach the upper third, so check for the page bottom
  const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
  if (atBottom) currentId = "contact";

  navLinks.forEach((link) => {
    const active = link.getAttribute("href") === "#" + currentId;
    link.classList.toggle("active", active);
    if (active) link.setAttribute("aria-current", "true");
    else link.removeAttribute("aria-current");
  });
}

window.addEventListener("scroll", updateOnScroll, { passive: true });
updateOnScroll();

/* ---------- 3. Reveal elements on scroll ---------- */
const revealItems = document.querySelectorAll(".reveal");

if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });

  revealItems.forEach((item) => observer.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add("visible"));
}

/* ---------- 4. Dashboard task list ---------- */
const checkboxes = document.querySelectorAll(".task-list input");

function updateProgress() {
  const total = checkboxes.length;
  const done = [...checkboxes].filter((box) => box.checked).length;
  const percent = Math.round((done / total) * 100);

  document.getElementById("taskSummary").textContent = `${done} of ${total} tasks done`;
  document.getElementById("goalPercent").textContent = `${percent}%`;
  document.getElementById("progressFill").style.width = `${percent}%`;
}

checkboxes.forEach((box) => box.addEventListener("change", updateProgress));
updateProgress(); // browsers can restore checkbox states after a reload

/* ---------- 5. Focus timer ---------- */
const SESSION_SECONDS = 25 * 60;
const timerDisplay = document.getElementById("timerDisplay");
const timerToggle = document.getElementById("timerToggle");
const timerReset = document.getElementById("timerReset");
const ringValue = document.getElementById("ringValue");
const ringLength = 2 * Math.PI * 52; // circumference (radius = 52)

let secondsLeft = SESSION_SECONDS;
let endTime = 0;
let timerId = null;

ringValue.style.strokeDasharray = ringLength;

function renderTimer() {
  const minutes = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const seconds = String(secondsLeft % 60).padStart(2, "0");
  timerDisplay.textContent = `${minutes}:${seconds}`;
  ringValue.style.strokeDashoffset = ringLength * (1 - secondsLeft / SESSION_SECONDS);
}

function stopTimer(label) {
  clearInterval(timerId);
  timerId = null;
  timerToggle.textContent = label;
}

// Uses the clock, so the timer stays accurate in background tabs
function tick() {
  secondsLeft = Math.max(0, Math.round((endTime - Date.now()) / 1000));
  renderTimer();
  if (secondsLeft === 0) stopTimer("Restart");
}

timerToggle.addEventListener("click", () => {
  if (timerId) {
    tick();
    stopTimer("Resume");
    return;
  }
  if (secondsLeft === 0) secondsLeft = SESSION_SECONDS;
  endTime = Date.now() + secondsLeft * 1000;
  timerId = setInterval(tick, 250);
  timerToggle.textContent = "Pause";
  renderTimer();
});

timerReset.addEventListener("click", () => {
  stopTimer("Start");
  secondsLeft = SESSION_SECONDS;
  renderTimer();
});

renderTimer();

/* ---------- 6. Sign-up dialog ---------- */
const modal = document.getElementById("signupModal");
const form = document.getElementById("signupForm");
const success = document.getElementById("signupSuccess");
const nameInput = document.getElementById("name");
const emailInput = document.getElementById("email");

function showError(input, message) {
  document.getElementById(input.id + "Error").textContent = message;
  input.setAttribute("aria-invalid", String(message !== ""));
}

function openModal() {
  // Start with a clean form every time
  form.reset();
  form.hidden = false;
  success.hidden = true;
  showError(nameInput, "");
  showError(emailInput, "");
  modal.showModal();
  document.body.classList.add("modal-open");
  nameInput.focus();
}

document.querySelectorAll("[data-signup]").forEach((button) => {
  button.addEventListener("click", openModal);
});

document.getElementById("modalClose").addEventListener("click", () => modal.close());
document.getElementById("successClose").addEventListener("click", () => modal.close());

// A click on the dark backdrop (outside the dialog box) closes it
modal.addEventListener("mousedown", (event) => {
  const box = modal.getBoundingClientRect();
  const outside = event.clientX < box.left || event.clientX > box.right ||
                  event.clientY < box.top || event.clientY > box.bottom;
  if (outside) modal.close();
});

// Runs for every way of closing, including the Escape key
modal.addEventListener("close", () => document.body.classList.remove("modal-open"));

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const name = nameInput.value.trim();
  const emailValid = emailInput.value.trim() !== "" && emailInput.checkValidity();

  showError(nameInput, name ? "" : "Please enter your name.");
  showError(emailInput, emailValid ? "" : "Please enter a valid email address.");

  if (!name) return nameInput.focus();
  if (!emailValid) return emailInput.focus();

  // textContent keeps user input from being treated as HTML
  const message = document.getElementById("successMessage");
  message.textContent = `Thanks, ${name}! Your demo sign-up is complete. No data was sent.`;
  form.hidden = true;
  success.hidden = false;
  message.focus();
});

/* ---------- 7. Footer year ---------- */
document.getElementById("year").textContent = new Date().getFullYear();
