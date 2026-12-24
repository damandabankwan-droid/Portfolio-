const KEY = "planner-tasks";
const $ = (id) => document.getElementById(id);
let tasks = JSON.parse(localStorage.getItem(KEY) || "[]");
let filter = "all";

function render() {
  const now = new Date();
  const today = new Date(now - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  const shown = tasks
    .filter((t) => filter === "all" || t.done === (filter === "done"))
    .sort((a, b) => a.due.localeCompare(b.due));
  $("rows").replaceChildren(...shown.map((task) => {
    const tr = document.createElement("tr");
    const box = document.createElement("input");
    box.type = "checkbox";
    box.checked = task.done;
    box.style.width = "18px";
    box.setAttribute("aria-label", `Mark ${task.title} done`);
    box.onchange = () => { task.done = box.checked; save(); };
    tr.insertCell().append(box);
    tr.insertCell().textContent = task.title;
    tr.insertCell().textContent = task.course || "–";
    const due = tr.insertCell();
    due.textContent = task.due;
    if (!task.done && task.due < today) {
      due.textContent += " · overdue";
      due.style.color = "var(--danger)";
    }
    const remove = document.createElement("button");
    remove.textContent = "Remove";
    remove.onclick = () => { tasks = tasks.filter((t) => t.id !== task.id); save(); };
    tr.insertCell().append(remove);
    return tr;
  }));
  $("empty").hidden = shown.length > 0;
  $("summary").textContent = `${tasks.filter((t) => !t.done).length} left to do`;
}

function save() {
  localStorage.setItem(KEY, JSON.stringify(tasks));
  render();
}

$("form").addEventListener("submit", (event) => {
  event.preventDefault();
  const title = $("title").value.trim();
  const due = $("due").value;
  if (!title || !due) {
    $("error").textContent = "Enter a task and a due date.";
    return;
  }
  $("error").textContent = "";
  tasks.push({ id: Date.now(), title, course: $("course").value.trim(), due, done: false });
  save();
  event.target.reset();
});

$("filters").addEventListener("click", (event) => {
  if (!event.target.dataset.filter) return;
  filter = event.target.dataset.filter;
  for (const button of $("filters").querySelectorAll("button")) {
    button.setAttribute("aria-pressed", String(button === event.target));
  }
  render();
});

render();
