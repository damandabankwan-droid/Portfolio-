const $ = (id) => document.getElementById(id);
const courses = [
  ["IT 301", "Web Technologies", 3],
  ["IT 303", "Software Engineering", 3],
  ["IT 305", "Mobile Application Development", 3],
  ["IT 307", "Information Security", 3],
];
const registered = new Set();
let owing = 1500;

function render() {
  const credits = courses.filter(([code]) => registered.has(code)).reduce((sum, c) => sum + c[2], 0);
  $("credits").textContent = credits;
  $("owing").textContent = `GH₵${owing.toLocaleString()}`;
  $("next").textContent = credits < 9 ? "Finish registering your courses."
    : owing > 0 ? "Clear your outstanding fees." : "You are all set for the semester.";
  $("course-rows").replaceChildren(...courses.map(([code, title, units]) => {
    const tr = document.createElement("tr");
    for (const value of [code, title, units]) tr.insertCell().textContent = value;
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = registered.has(code) ? "Drop" : "Register";
    button.onclick = () => {
      $("limit").textContent = "";
      if (registered.has(code)) registered.delete(code);
      else if (credits + units > 9) $("limit").textContent = "Drop a course before adding another.";
      else registered.add(code);
      if (!$("limit").textContent) render();
    };
    tr.insertCell().append(button);
    return tr;
  }));
}

$("tabs").addEventListener("click", (event) => {
  const tab = event.target.dataset.tab;
  if (!tab) return;
  for (const button of $("tabs").children) {
    button.setAttribute("aria-pressed", String(button === event.target));
    $(button.dataset.tab).hidden = button !== event.target;
  }
});

$("pay").addEventListener("submit", (event) => {
  event.preventDefault();
  const amount = Number($("amount").value);
  if (!(amount > 0 && amount <= owing)) {
    $("pay-error").textContent = owing ? `Enter an amount from 1 to ${owing}.` : "Nothing left to pay.";
    return;
  }
  $("pay-error").textContent = "";
  owing = Math.round((owing - amount) * 100) / 100;
  event.target.reset();
  render();
});

render();
