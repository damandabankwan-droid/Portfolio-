const KEY = "grading-students";
const $ = (id) => document.getElementById(id);
const SCALE = [[80, "A"], [75, "B+"], [70, "B"], [65, "C+"], [60, "C"], [55, "D+"], [50, "D"], [45, "E"], [0, "F"]];
const grade = (total) => SCALE.find(([min]) => total >= min)[1];
let students = JSON.parse(localStorage.getItem(KEY) || "[]");

const ranked = () => students
  .map((s) => ({ ...s, total: s.classScore + s.exam }))
  .sort((a, b) => b.total - a.total);

function render() {
  const list = ranked();
  $("rows").replaceChildren(...list.map((s) => {
    const tr = document.createElement("tr");
    const rank = list.findIndex((other) => other.total === s.total) + 1;
    for (const value of [rank, s.name, s.classScore, s.exam, s.total, grade(s.total)]) {
      tr.insertCell().textContent = value;
    }
    const remove = document.createElement("button");
    remove.textContent = "Remove";
    remove.onclick = () => { students = students.filter((x) => x.id !== s.id); save(); };
    tr.insertCell().append(remove);
    return tr;
  }));
  const n = list.length;
  $("count").textContent = n;
  $("average").textContent = n ? (list.reduce((sum, s) => sum + s.total, 0) / n).toFixed(1) : "–";
  $("pass").textContent = n ? Math.round(list.filter((s) => s.total >= 50).length / n * 100) + "%" : "–";
  $("empty").hidden = n > 0;
  $("export").disabled = n === 0;
}

function save() {
  localStorage.setItem(KEY, JSON.stringify(students));
  render();
}

$("form").addEventListener("submit", (event) => {
  event.preventDefault();
  const name = $("name").value.trim();
  const inRange = (id, max) => $(id).value !== "" && Number($(id).value) >= 0 && Number($(id).value) <= max;
  if (!name || !inRange("class", 30) || !inRange("exam", 70)) {
    $("error").textContent = "Enter a name, a class score from 0 to 30 and an exam score from 0 to 70.";
    return;
  }
  $("error").textContent = "";
  students.push({ id: Date.now(), name, classScore: Number($("class").value), exam: Number($("exam").value) });
  save();
  event.target.reset();
  $("name").focus();
});

$("export").addEventListener("click", () => {
  // Quote every field and defuse names that a spreadsheet would read as a formula.
  const cell = (v) => `"${String(v).replace(/^[=+\-@]/, "'$&").replaceAll('"', '""')}"`;
  const lines = [["Name", "Class", "Exam", "Total", "Grade"],
    ...ranked().map((s) => [s.name, s.classScore, s.exam, s.total, grade(s.total)])];
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([lines.map((l) => l.map(cell).join(",")).join("\n")], { type: "text/csv" }));
  link.download = "grades.csv";
  link.click();
  URL.revokeObjectURL(link.href);
});

render();
