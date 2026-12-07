import { deleteExpenses, loadExpenses, saveExpenses } from "./storage.js";
import { updateSummaryCard } from "./ui.js";

const expenseForm = document.getElementById("expense-form");
const expenseList = document.getElementById("expense-items");
const expenseNameInput = document.getElementById("expense-name");
const expenseAmountInput = document.getElementById("expense-amount");
const typeFilter = document.getElementById("filter-type");
const categoryFilter = document.getElementById("filter-category");
const categoryLabels = {
    food: "Food",
    transportation: "Transportation",
    entertainment: "Entertainment",
    utilities: "Utilities",
    others: "Other",
};
const categoryIcons = {
    food: "🍽",
    transportation: "🚆",
    entertainment: "🎟",
    utilities: "💡",
    others: "✦",
};

document.addEventListener("DOMContentLoaded", initializeApp);

function initializeApp() {
    expenseForm.addEventListener("submit", handleExpenseSubmit);
    typeFilter.addEventListener("change", refreshExpenses);
    categoryFilter.addEventListener("change", refreshExpenses);
    refreshExpenses();
}

function handleExpenseSubmit(event) {
    event.preventDefault();

    const title = expenseNameInput.value.trim();
    const amount = expenseAmountInput.valueAsNumber;
    expenseNameInput.setCustomValidity(
        title ? "" : "Please enter an expense name."
    );
    expenseAmountInput.setCustomValidity(
        Number.isFinite(amount) && amount > 0
            ? ""
            : "Enter an amount greater than zero."
    );

    if (
        !title ||
        !Number.isFinite(amount) ||
        amount <= 0 ||
        !expenseForm.checkValidity()
    ) {
        expenseForm.reportValidity();
        return;
    }

    const expenses = getExpenses();
    expenses.push({
        id: Date.now(),
        title,
        amount,
        type: document.getElementById("type").value,
        category: document.getElementById("expense-category").value,
        date: document.getElementById("expense-date").value,
        description: document.getElementById("description").value.trim(),
    });

    saveExpenses(expenses);
    expenseForm.reset();
    renderExpenses(expenses);
    updateSummaryCard(expenses);
}

function getExpenses() {
    return loadExpenses().map((expense) => ({
        ...expense,
        amount: Number(expense.amount),
    }));
}

function refreshExpenses() {
    const expenses = getExpenses();
    renderExpenses(expenses);
    updateSummaryCard(expenses);
}

function renderExpenses(expenses) {
    expenseList.replaceChildren();

    if (expenses.length === 0) {
        showExpenseListMessage("No transactions yet. Add one using the form above.");
        return;
    }

    const filteredExpenses = expenses
        .map((expense, index) => ({ expense, index }))
        .filter(({ expense }) => (
            (typeFilter.value === "all" || expense.type === typeFilter.value) &&
            (categoryFilter.value === "all" || expense.category === categoryFilter.value)
        ));

    if (filteredExpenses.length === 0) {
        showExpenseListMessage("No transactions match these filters.");
        return;
    }

    filteredExpenses.forEach(({ expense, index }) => {
        const item = document.createElement("li");
        item.className = "expense-item";

        const icon = document.createElement("span");
        icon.className = "expense-icon";
        icon.setAttribute("aria-hidden", "true");
        icon.textContent = categoryIcons[expense.category] || categoryIcons.others;

        const details = document.createElement("div");
        details.className = "expense-details";

        const title = document.createElement("strong");
        title.className = "expense-title";
        title.textContent = expense.title;

        const type = document.createElement("span");
        type.className = `expense-type ${expense.type}`;
        type.textContent = expense.type === "income" ? "Income" : "Expense";

        const meta = document.createElement("span");
        meta.className = "expense-meta";
        meta.textContent = `${categoryLabels[expense.category] || "Other"} · ${expense.date}`;

        details.append(title, type, meta);

        if (expense.description) {
            const description = document.createElement("span");
            description.className = "expense-description";
            description.textContent = expense.description;
            details.appendChild(description);
        }

        const actions = document.createElement("div");
        actions.className = "expense-actions";

        const amount = document.createElement("strong");
        amount.className = `expense-amount ${expense.type}`;
        amount.textContent = `${expense.type === "income" ? "+" : "-"}$${expense.amount.toFixed(2)}`;

        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.className = "delete-button";
        deleteButton.textContent = "Delete";
        deleteButton.setAttribute("aria-label", `Delete ${expense.title}`);
        deleteButton.addEventListener("click", () => handleExpenseDelete(index));

        actions.append(amount, deleteButton);
        item.append(icon, details, actions);
        expenseList.appendChild(item);
    });
}

function showExpenseListMessage(message) {
    const emptyState = document.createElement("li");
    emptyState.className = "empty-state";
    emptyState.textContent = message;
    expenseList.appendChild(emptyState);
}

function handleExpenseDelete(index) {
    deleteExpenses(index);
    refreshExpenses();
}
