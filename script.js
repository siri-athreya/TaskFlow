// TaskFlow app logic. Tasks are stored in localStorage so they remain after refresh.
const STORAGE_KEY = "taskflow.tasks.v1";

// Read saved tasks safely; use an empty list if this is the first visit.
function loadTasks() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch (error) {
    console.warn("Could not read saved tasks:", error);
    return [];
  }
}

let tasks = loadTasks();
let currentFilter = "all";

const $ = (selector) => document.querySelector(selector);
const taskList = $("#taskList");
const emptyState = $("#emptyState");
const taskForm = $("#taskForm");

// Format dates for a friendlier display in the task rows.
function formatDate(dateString) {
  if (!dateString) return "No due date";
  const date = new Date(`${dateString}T00:00:00`);
  return date.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

function todayString() {
  const now = new Date();
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
}

// Persist after every change so a refresh does not lose the task list.
function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function getVisibleTasks() {
  const query = $("#searchInput").value.trim().toLowerCase();
  const sort = $("#sortSelect").value;
  let visible = tasks.filter((task) => {
    if (currentFilter === "today" && task.date !== todayString()) return false;
    if (currentFilter === "upcoming" && (!task.date || task.date <= todayString() || task.done)) return false;
    if (currentFilter === "completed" && !task.done) return false;
    if (currentFilter !== "completed" && currentFilter !== "all" && task.done) return false;
    return task.title.toLowerCase().includes(query) || task.category.toLowerCase().includes(query);
  });

  // Sorting is applied to a copy so the original task order remains intact.
  visible = [...visible].sort((a, b) => {
    if (sort === "created") return b.createdAt - a.createdAt;
    if (sort === "priority") {
      const rank = { High: 0, Medium: 1, Low: 2 };
      return rank[a.priority] - rank[b.priority];
    }
    return (a.date || "9999-12-31").localeCompare(b.date || "9999-12-31");
  });
  return visible;
}

// Create task markup using DOM methods and textContent (not HTML strings) for safe user input.
function renderTasks() {
  const visible = getVisibleTasks();
  taskList.replaceChildren();
  emptyState.hidden = visible.length > 0;

  visible.forEach((task) => {
    const row = document.createElement("article");
    row.className = `task-row${task.done ? " done" : ""}`;

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "task-check";
    checkbox.checked = task.done;
    checkbox.setAttribute("aria-label", `Mark ${task.title} as ${task.done ? "not completed" : "completed"}`);
    checkbox.addEventListener("change", () => toggleTask(task.id));

    const main = document.createElement("div");
    main.className = "task-main";
    const title = document.createElement("span");
    title.className = "task-title";
    title.textContent = task.title;
    const meta = document.createElement("div");
    meta.className = "task-meta";
    const category = document.createElement("span");
    category.className = "category-pill";
    category.textContent = task.category;
    const priority = document.createElement("span");
    priority.className = `priority ${task.priority}`;
    priority.textContent = `${task.priority} priority`;
    meta.append(category, priority);
    main.append(title, meta);

    const due = document.createElement("span");
    due.className = "task-date";
    due.textContent = formatDate(task.date);
    if (task.date && task.date < todayString() && !task.done) due.classList.add("overdue");

    const remove = document.createElement("button");
    remove.className = "delete-task";
    remove.type = "button";
    remove.textContent = "×";
    remove.setAttribute("aria-label", `Delete ${task.title}`);
    remove.addEventListener("click", () => deleteTask(task.id));

    row.append(checkbox, main, due, remove);
    taskList.append(row);
  });

  updateDashboard();
}

function updateDashboard() {
  const total = tasks.length;
  const completed = tasks.filter((task) => task.done).length;
  const dueToday = tasks.filter((task) => task.date === todayString() && !task.done).length;
  const percent = total ? Math.round((completed / total) * 100) : 0;

  $("#allCount").textContent = total;
  $("#todayCount").textContent = dueToday;
  $("#totalStat").textContent = total;
  $("#dueStat").textContent = dueToday;
  $("#completedStat").textContent = completed;
  $("#progressPercent").textContent = `${percent}%`;
  $("#progressFill").style.width = `${percent}%`;
  $("#progressText").textContent = `${completed} of ${total} tasks completed`;
  $("#listCount").textContent = getVisibleTasks().length;
  $("#clearCompleted").disabled = completed === 0;
  $("#clearCompleted").style.opacity = completed === 0 ? ".45" : "1";
}

function addTask(title, category, date, priority) {
  tasks.push({
    id: (crypto.randomUUID ? crypto.randomUUID() : String(Date.now() + Math.random())),
    title, category, date, priority, done: false, createdAt: Date.now()
  });
  saveTasks();
  renderTasks();
}

function toggleTask(id) {
  tasks = tasks.map((task) => task.id === id ? { ...task, done: !task.done } : task);
  saveTasks();
  renderTasks();
}

function deleteTask(id) {
  tasks = tasks.filter((task) => task.id !== id);
  saveTasks();
  renderTasks();
}

// Add a task from the form and reset its fields for the next entry.
taskForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const title = $("#taskInput").value.trim();
  if (!title) return;
  addTask(title, $("#categoryInput").value, $("#dateInput").value, $("#priorityInput").value);
  taskForm.reset();
  $("#taskInput").focus();
});

// Navigation buttons switch the current task filter.
document.querySelectorAll(".nav-item").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".nav-item").forEach((item) => item.classList.remove("active"));
    button.classList.add("active");
    currentFilter = button.dataset.filter;
    const labels = { all: "All tasks", today: "Today", upcoming: "Upcoming", completed: "Completed" };
    $("#breadcrumbTitle").textContent = labels[currentFilter];
    $("#listTitle").childNodes[0].textContent = `${labels[currentFilter]} `;
    $("#pageTitle").innerHTML = currentFilter === "today" ? 'Make today<br><em>count.</em>' :
      currentFilter === "completed" ? 'Look how far<br><em>you’ve come.</em>' :
      currentFilter === "upcoming" ? 'A little planning<br><em>goes a long way.</em>' : 'A clear mind starts<br>with a <em>clear plan.</em>';
    renderTasks();
  });
});

$("#searchInput").addEventListener("input", renderTasks);
$("#sortSelect").addEventListener("change", renderTasks);
$("#clearCompleted").addEventListener("click", () => {
  tasks = tasks.filter((task) => !task.done);
  saveTasks();
  renderTasks();
});

// Set the date label using the visitor's local date.
$("#dateLabel").textContent = new Date().toLocaleDateString(undefined, {
  weekday: "short", month: "short", day: "numeric"
});

// Seed a few sample tasks on the first visit so the website does not look empty.
// Users can delete these examples or clear them and add their own tasks.
if (tasks.length === 0 && !localStorage.getItem(`${STORAGE_KEY}.initialized`)) {
  const today = todayString();
  tasks = [
    { id: "sample-1", title: "Plan the week ahead", category: "Personal", date: today, priority: "High", done: false, createdAt: Date.now() - 3000 },
    { id: "sample-2", title: "Read 10 pages of a book", category: "Personal", date: today, priority: "Low", done: true, createdAt: Date.now() - 2000 },
    { id: "sample-3", title: "Revise JavaScript fundamentals", category: "Study", date: "", priority: "Medium", done: false, createdAt: Date.now() - 1000 }
  ];
  localStorage.setItem(`${STORAGE_KEY}.initialized`, "yes");
  saveTasks();
}

renderTasks();
