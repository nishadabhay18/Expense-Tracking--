const addBtn = document.querySelector(".add-btn");
const page2 = document.querySelector(".page2");
const icon = document.querySelector(".top i");
const form = document.querySelector(".transaction-form");
const submitBtn = document.querySelector(".add-transaction");

const currentUser = localStorage.getItem("currentUser") || "default";

// form page
addBtn.addEventListener("click", () => {
    page2.style.display = "flex";
});

icon.addEventListener("click", () => {
    page2.style.display = "none";
    resetForm();
});

let transactions = JSON.parse(localStorage.getItem("transactions_" + currentUser)) || [];

let chart;
let editId = null;

// submit form 
form.addEventListener("submit", (e) => {
    e.preventDefault();

    const type = document.querySelector(".type").value;
    const desc = document.querySelector("input[type='text']").value;
    const amount = +document.querySelector("input[type='number']").value;
    const date = document.querySelector("input[type='date']").value;

    if (!desc || !amount || !date) {
        alert("Please fill all fields");
        return;
    }

    if (editId !== null) {
        transactions = transactions.map(t => t.id === editId ? { ...t, type, desc, amount, date } : t);
        editId = null;
    } else {
        transactions.push({
            id: Date.now(),
            type,
            desc,
            amount,
            date
        });
    }

    saveAndRender();
    resetForm();
});

// reset form
function resetForm() {
    form.reset();
    editId = null;
    submitBtn.textContent = "Add Transaction";
}

// save
function saveAndRender() {
    localStorage.setItem("transactions_" + currentUser, JSON.stringify(transactions));
    page2.style.display = "none";
    renderAll();
}

// render transactions 
function renderTransactions() {
    const tbody = document.getElementById("transaction-list");
    const search = document.getElementById("search").value.toLowerCase();
    const filter = document.getElementById("filter").value;

    tbody.innerHTML = "";

    const filtered = transactions.filter(t => {
        return ((filter === "all" || t.type.toLowerCase() === filter) && t.desc.toLowerCase().includes(search));
    });

    if (filtered.length === 0) {
        tbody.innerHTML = `<tr><td colspan="5">No transactions found</td></tr>`;
        return;
    }

    filtered.forEach(t => {
        const row = document.createElement("tr");

        row.innerHTML = `
            <td>${t.date}</td>
            <td>${t.desc}</td>
            <td>${t.type}</td>
            <td class="${t.type === "Income" ? "amount-income" : "amount-expense"}">₹${t.amount}</td>
            <td class="actions">
                <button onclick="editTransaction(${t.id})">Edit</button>
                <button onclick="deleteTransaction(${t.id})">Delete</button>
            </td>
        `;

        tbody.appendChild(row);
    });
}

// edit
function editTransaction(id) {
    const t = transactions.find(t => t.id === id);
    if (!t) return;

    page2.style.display = "flex";

    document.querySelector(".type").value = t.type;
    document.querySelector("input[type='text']").value = t.desc;
    document.querySelector("input[type='number']").value = t.amount;
    document.querySelector("input[type='date']").value = t.date;

    editId = id;
    submitBtn.textContent = "Update Transaction";
}

// delete
function deleteTransaction(id) {
    transactions = transactions.filter(t => t.id !== id);
    saveAndRender();
}

// summary
function updateSummary() {
    let income = 0, expense = 0;

    transactions.forEach(t => {
        if (t.type === "Income") income += t.amount;
        else if (t.type === "Expense") expense += t.amount;
    });

    document.getElementById("income").innerText = "₹" + income;
    document.getElementById("expense").innerText = "₹" + expense;
    document.getElementById("balance").innerText = "₹" + (income - expense);
    document.getElementById("total-transactions").innerText = transactions.length;

    return { income, expense };
}

// CHART WITH HELP OF AI
function renderChart(income, expense) {
    const ctx = document.getElementById("chart").getContext("2d");
    if (chart) chart.destroy();

    const isDark = document.body.classList.contains("dark");

    chart = new Chart(ctx, {
        type: "bar",
        data: {
            labels: ["Income", "Expense"],
            datasets: [{
                label: "Cash Flow",
                data: [income, expense],
                backgroundColor: isDark
                    ? ["#4caf50", "#f44336"]
                    : ["green", "red"]
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    labels: {
                        color: isDark ? "#fff" : "#000"
                    }
                }
            },
            scales: {
                x: { ticks: { color: isDark ? "#fff" : "#000" } },
                y: { ticks: { color: isDark ? "#fff" : "#000" } }
            }
        }
    });
}

// render all
function renderAll() {
    renderTransactions();
    const { income, expense } = updateSummary();
    renderChart(income, expense);
}

// search & filter
document.getElementById("search").addEventListener("input", renderTransactions);
document.getElementById("filter").addEventListener("change", renderTransactions);

// RESET BUTTON 
function resetData() {
    const confirmReset = confirm("Are you sure you want to delete all transactions?");
    if (!confirmReset) return;

    transactions = [];

    localStorage.removeItem("transactions_" + currentUser);

    resetForm();
    renderAll();
}

// auth
if (localStorage.getItem("isLoggedIn") !== "true") {
    window.location.href = "index.html";
}

// logout
document.getElementById("logout").addEventListener("click", () => {
    localStorage.removeItem("isLoggedIn");
    window.location.href = "index.html";
});

// dark mode
const toggle = document.getElementById("darkToggle");

if (localStorage.getItem("theme") === "dark") {
    document.body.classList.add("dark");
    toggle.checked = true;
}

toggle.addEventListener("change", () => {
    document.body.classList.toggle("dark");

    localStorage.setItem("theme", document.body.classList.contains("dark") ? "dark" : "light");

    const { income, expense } = updateSummary();
    renderChart(income, expense);
});

renderAll();

const resetBtn = document.getElementById("reset-data");

if (resetBtn) {
    resetBtn.addEventListener("click", () => {
        const confirmReset = confirm("Are you sure you want to delete all data?");
        
        if (!confirmReset) return;

        transactions = [];

        localStorage.removeItem("transactions");

        renderAll();

        alert("All data reset successfully!");
    });
}