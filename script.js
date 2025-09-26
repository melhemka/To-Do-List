// script.js
const TASKS_KEY = "todo-tasks-v1";
const THEME_KEY = "todo-theme-v1";
const ANIM_MS = 280;

const taskList = document.getElementById("task-list");
const form = document.getElementById("task-form");
const input = document.getElementById("new-task");
const clearButton = document.getElementById("clear-completed");
const taskCounter = document.getElementById("task-counter");
const darkToggle = document.getElementById("dark-toggle");

// ---------- Load on start ----------
document.addEventListener("DOMContentLoaded", () => {
  loadTheme();
  loadTasks();
  updateCounter();
});

// ---------- Task persistence ----------
function saveTasks() {
  const arr = [];
  taskList.querySelectorAll("li.task-item").forEach((li) => {
    arr.push({
      text: li.querySelector(".task-text").textContent,
      completed: li.classList.contains("completed"),
    });
  });
  localStorage.setItem(TASKS_KEY, JSON.stringify(arr));
}

function loadTasks() {
  const data = JSON.parse(localStorage.getItem(TASKS_KEY)) || [];
  // clear existing (if any)
  taskList.innerHTML = "";
  data.forEach((item) => createTask(item.text, item.completed, false));
  updateCounter();
}

// ---------- Create single task ----------
function createTask(text, completed = false, save = true) {
  const li = document.createElement("li");
  li.className = "task-item fade-in";
  if (completed) li.classList.add("completed");

  const left = document.createElement("div");
  left.className = "task-left";

  const span = document.createElement("span");
  span.className = "task-text";
  span.textContent = text;

  left.appendChild(span);

  const btnGroup = document.createElement("div");
  btnGroup.className = "btn-group";

  // Complete button
  const completeBtn = document.createElement("button");
  completeBtn.type = "button";
  completeBtn.className = "btn complete";
  completeBtn.title = "Mark complete";
  completeBtn.setAttribute("aria-label", "Complete task");
  completeBtn.textContent = "✅";
  completeBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    li.classList.toggle("completed");
    updateCounter();
    saveTasks();
  });

  // Delete button
  const deleteBtn = document.createElement("button");
  deleteBtn.type = "button";
  deleteBtn.className = "btn delete";
  deleteBtn.title = "Delete task";
  deleteBtn.setAttribute("aria-label", "Delete task");
  deleteBtn.textContent = "❌";
  deleteBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    li.classList.add("fade-out");
    // remove after animation
    setTimeout(() => {
      li.remove();
      updateCounter();
      saveTasks();
    }, ANIM_MS);
  });

  btnGroup.appendChild(completeBtn);
  btnGroup.appendChild(deleteBtn);

  // Put pieces together
  li.appendChild(left);
  li.appendChild(btnGroup);
  taskList.appendChild(li);

  // optional save
  if (save) saveTasks();
  updateCounter();
  // remove fade-in class after animation to keep DOM clean
  setTimeout(() => li.classList.remove("fade-in"), ANIM_MS);
}

// ---------- Add / Clear handlers ----------
form.addEventListener("submit", (e) => {
  e.preventDefault();
  const text = input.value.trim();
  if (!text) return;
  createTask(text, false, true);
  input.value = "";
  input.focus();
});

clearButton.addEventListener("click", () => {
  // find completed inside task list
  const completed = taskList.querySelectorAll("li.task-item.completed");
  if (!completed.length) return;
  completed.forEach((li) => {
    // animate out
    li.classList.add("fade-out");
    setTimeout(() => {
      li.remove();
      updateCounter();
      saveTasks();
    }, ANIM_MS);
  });
});

// ---------- Counter ----------
function updateCounter() {
  const total = taskList.querySelectorAll("li.task-item").length;
  const completed = taskList.querySelectorAll("li.task-item.completed").length;
  const left = total - completed;
  taskCounter.textContent = `${left} task${left !== 1 ? "s" : ""} left`;
}

// ---------- Theme (dark mode) ----------
function saveTheme(isDark) {
  localStorage.setItem(THEME_KEY, isDark ? "dark" : "light");
  darkToggle.setAttribute("aria-pressed", !!isDark);
  darkToggle.textContent = isDark ? "☀️ Light Mode" : "🌙 Dark Mode";
}

function loadTheme() {
  const t = localStorage.getItem(THEME_KEY) || "light";
  const isDark = t === "dark";
  document.body.classList.toggle("dark", isDark);
  saveTheme(isDark); // ensure toggle text and aria are correct
}

// Toggle button
darkToggle.addEventListener("click", () => {
  const isDark = !document.body.classList.toggle("dark");
  // note: above toggle returns false/true? ensure correct by reading classList:
  const finalIsDark = document.body.classList.contains("dark");
  saveTheme(finalIsDark);
});
