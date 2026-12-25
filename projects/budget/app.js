const KEY = "budget-entries";
const $ = (id) => document.getElementById(id);
let entries = JSON.parse(localStorage.getItem(KEY) || "[]");

// Amounts are stored in pesewas (whole numbers) so totals never drift.
const money = (pesewas) => `${pesewas < 0 ? "−" : ""}GH₵${(Math.abs(pesewas) / 100).toLocaleString("en-GH", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const total = (list) => list.reduce((sum, e) => sum + e.amount, 0);

function render() {
  const income = entries.filter((e) => e.type === "income");
  const expenses = entries.filter((e) => e.type === "expense");
  const spent = total(expenses);
  $("income").textContent = money(total(income));
  $("spent").textContent = money(spent);
  $("balance").textContent = money(total(income) - spent);

  const groups = Object.entries(Object.groupBy(expenses, (e) => e.category))
    .map(([name, list]) => [name, total(list)])
    .sort((a, b) => b[1] - a[1]);
  $("breakdown").replaceChildren(...groups.map(([name, value]) => {
    const item = document.createElement("div");
    item.className = "meter";
    const label = document.createElement("span");
    label.textContent = `${name} · ${money(value)} (${Math.round(value / spent * 100)}%)`;
    const bar = document.createElement("progress");
    bar.max = spent;
    bar.value = value;
    bar.setAttribute("aria-label", name);
    item.append(label, bar);
    return item;
  }));
  if (!groups.length) $("breakdown").textContent = "Add an expense to see the breakdown.";

  $("rows").replaceChildren(...entries.toReversed().map((entry) => {
    const tr = document.createElement("tr");
    const signed = (entry.type === "income" ? "+" : "−") + money(entry.amount);
    for (const value of [entry.description, entry.type === "income" ? "Income" : entry.category, signed]) {
      tr.insertCell().textContent = value;
    }
    const remove = document.createElement("button");
    remove.textContent = "Remove";
    remove.onclick = () => { entries = entries.filter((e) => e.id !== entry.id); save(); };
    tr.insertCell().append(remove);
    return tr;
  }));
  $("empty").hidden = entries.length > 0;
}

function save() {
  localStorage.setItem(KEY, JSON.stringify(entries));
  render();
}

$("type").addEventListener("change", () => { $("category").disabled = $("type").value === "income"; });

$("form").addEventListener("submit", (event) => {
  event.preventDefault();
  const description = $("description").value.trim();
  const amount = Math.round(Number($("amount").value) * 100);
  if (!description || !(amount > 0)) {
    $("error").textContent = "Enter a description and an amount above zero.";
    return;
  }
  $("error").textContent = "";
  entries.push({ id: Date.now(), type: $("type").value, category: $("category").value, description, amount });
  save();
  $("description").value = "";
  $("amount").value = "";
});

render();
