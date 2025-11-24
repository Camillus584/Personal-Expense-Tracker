// Expense Tracker Application

// Expense data structure
let expenses = [];
let editingId = null;

// DOM Elements
const expenseForm = document.getElementById('expenseForm');
const expensesList = document.getElementById('expensesList');
const themeToggle = document.getElementById('themeToggle');
const descriptionInput = document.getElementById('description');
const amountInput = document.getElementById('amount');
const categoryInput = document.getElementById('category');
const dateInput = document.getElementById('date');

// Initialize date input to today
dateInput.valueAsDate = new Date();

// Load expenses and theme from localStorage on page load
document.addEventListener('DOMContentLoaded', () => {
    loadExpenses();
    loadTheme();
    updateSummaries();
    renderExpenses();
});

// Load expenses from localStorage
function loadExpenses() {
    const storedExpenses = localStorage.getItem('expenses');
    if (storedExpenses) {
        expenses = JSON.parse(storedExpenses);
    }
}

// Save expenses to localStorage
function saveExpenses() {
    localStorage.setItem('expenses', JSON.stringify(expenses));
}

// Load theme from localStorage
function loadTheme() {
    const savedTheme = localStorage.getItem('theme') || 'light';
    document.documentElement.setAttribute('data-theme', savedTheme);
    updateThemeIcon(savedTheme);
}

// Save theme to localStorage
function saveTheme(theme) {
    localStorage.setItem('theme', theme);
}

// Update theme icon
function updateThemeIcon(theme) {
    const themeIcon = themeToggle.querySelector('.theme-icon');
    themeIcon.textContent = theme === 'dark' ? '☀️' : '🌙';
}

// Theme toggle functionality
themeToggle.addEventListener('click', () => {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', newTheme);
    saveTheme(newTheme);
    updateThemeIcon(newTheme);
});

// Format currency
function formatCurrency(amount) {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD'
    }).format(amount);
}

// Format date
function formatDate(dateString) {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    }).format(date);
}

// Add or update expense
expenseForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const description = descriptionInput.value.trim();
    const amount = parseFloat(amountInput.value);
    const category = categoryInput.value;
    const date = dateInput.value;

    if (!description || !amount || !category || !date) {
        return;
    }

    if (editingId !== null) {
        // Update existing expense
        const index = expenses.findIndex(exp => exp.id === editingId);
        if (index !== -1) {
            expenses[index] = {
                ...expenses[index],
                description,
                amount,
                category,
                date
            };
            saveExpenses();
            editingId = null;
            expenseForm.querySelector('button[type="submit"]').textContent = 'Add Expense';
        }
    } else {
        // Add new expense
        const newExpense = {
            id: Date.now().toString(),
            description,
            amount,
            category,
            date
        };
        expenses.push(newExpense);
        saveExpenses();
    }

    // Reset form
    expenseForm.reset();
    dateInput.valueAsDate = new Date();
    
    // Update UI
    renderExpenses();
    updateSummaries();
});

// Render expenses list
function renderExpenses() {
    if (expenses.length === 0) {
        expensesList.innerHTML = '<p class="empty-message">No expenses added yet. Add your first expense above!</p>';
        return;
    }

    // Sort expenses by date (newest first)
    const sortedExpenses = [...expenses].sort((a, b) => new Date(b.date) - new Date(a.date));

    expensesList.innerHTML = sortedExpenses.map(expense => `
        <div class="expense-item" data-id="${expense.id}">
            <div class="expense-description">${escapeHtml(expense.description)}</div>
            <div class="expense-amount">${formatCurrency(expense.amount)}</div>
            <div class="expense-category ${expense.category}">${expense.category}</div>
            <div class="expense-date">${formatDate(expense.date)}</div>
            <div class="expense-actions">
                <button class="btn btn-edit" onclick="editExpense('${expense.id}')">Edit</button>
                <button class="btn btn-delete" onclick="deleteExpense('${expense.id}')">Delete</button>
            </div>
        </div>
    `).join('');
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Edit expense
function editExpense(id) {
    const expense = expenses.find(exp => exp.id === id);
    if (!expense) return;

    editingId = id;
    descriptionInput.value = expense.description;
    amountInput.value = expense.amount;
    categoryInput.value = expense.category;
    dateInput.value = expense.date;

    expenseForm.querySelector('button[type="submit"]').textContent = 'Update Expense';

    // Highlight the expense being edited
    const expenseItem = document.querySelector(`[data-id="${id}"]`);
    if (expenseItem) {
        expenseItem.classList.add('editing');
        expenseItem.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }

    // Scroll to form
    expenseForm.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

// Delete expense
function deleteExpense(id) {
    if (confirm('Are you sure you want to delete this expense?')) {
        expenses = expenses.filter(exp => exp.id !== id);
        saveExpenses();
        renderExpenses();
        updateSummaries();

        // Reset form if editing
        if (editingId === id) {
            editingId = null;
            expenseForm.reset();
            dateInput.valueAsDate = new Date();
            expenseForm.querySelector('button[type="submit"]').textContent = 'Add Expense';
        }
    }
}

// Calculate date ranges
function getWeekRange() {
    const now = new Date();
    const dayOfWeek = now.getDay();
    const startOfWeek = new Date(now);
    startOfWeek.setDate(now.getDate() - dayOfWeek);
    startOfWeek.setHours(0, 0, 0, 0);
    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(startOfWeek.getDate() + 6);
    endOfWeek.setHours(23, 59, 59, 999);
    return { start: startOfWeek, end: endOfWeek };
}

function getMonthRange() {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    startOfMonth.setHours(0, 0, 0, 0);
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    endOfMonth.setHours(23, 59, 59, 999);
    return { start: startOfMonth, end: endOfMonth };
}

function getYearRange() {
    const now = new Date();
    const startOfYear = new Date(now.getFullYear(), 0, 1);
    startOfYear.setHours(0, 0, 0, 0);
    const endOfYear = new Date(now.getFullYear(), 11, 31);
    endOfYear.setHours(23, 59, 59, 999);
    return { start: startOfYear, end: endOfYear };
}

// Filter expenses by date range
function filterExpensesByDateRange(start, end) {
    return expenses.filter(expense => {
        const expenseDate = new Date(expense.date);
        return expenseDate >= start && expenseDate <= end;
    });
}

// Calculate category breakdown
function calculateCategoryBreakdown(filteredExpenses) {
    const breakdown = {
        travel: 0,
        food: 0,
        rent: 0,
        other: 0
    };

    filteredExpenses.forEach(expense => {
        if (breakdown.hasOwnProperty(expense.category)) {
            breakdown[expense.category] += expense.amount;
        }
    });

    return breakdown;
}

// Render category breakdown
function renderCategoryBreakdown(breakdown, containerId) {
    const container = document.getElementById(containerId);
    const categories = ['travel', 'food', 'rent', 'other'];
    
    const breakdownHtml = categories.map(category => {
        const amount = breakdown[category];
        if (amount === 0) return '';
        return `
            <div class="category-item ${category}">
                <span class="category-label">${category}</span>
                <span class="category-amount">${formatCurrency(amount)}</span>
            </div>
        `;
    }).filter(html => html !== '').join('');

    container.innerHTML = breakdownHtml || '<div style="color: var(--text-tertiary); font-size: 0.85rem;">No expenses in this period</div>';
}

// Update summaries
function updateSummaries() {
    // Weekly summary
    const weekRange = getWeekRange();
    const weeklyExpenses = filterExpensesByDateRange(weekRange.start, weekRange.end);
    const weeklyTotal = weeklyExpenses.reduce((sum, exp) => sum + exp.amount, 0);
    const weeklyBreakdown = calculateCategoryBreakdown(weeklyExpenses);
    
    document.getElementById('weeklyTotal').textContent = formatCurrency(weeklyTotal);
    renderCategoryBreakdown(weeklyBreakdown, 'weeklyBreakdown');

    // Monthly summary
    const monthRange = getMonthRange();
    const monthlyExpenses = filterExpensesByDateRange(monthRange.start, monthRange.end);
    const monthlyTotal = monthlyExpenses.reduce((sum, exp) => sum + exp.amount, 0);
    const monthlyBreakdown = calculateCategoryBreakdown(monthlyExpenses);
    
    document.getElementById('monthlyTotal').textContent = formatCurrency(monthlyTotal);
    renderCategoryBreakdown(monthlyBreakdown, 'monthlyBreakdown');

    // Yearly summary
    const yearRange = getYearRange();
    const yearlyExpenses = filterExpensesByDateRange(yearRange.start, yearRange.end);
    const yearlyTotal = yearlyExpenses.reduce((sum, exp) => sum + exp.amount, 0);
    const yearlyBreakdown = calculateCategoryBreakdown(yearlyExpenses);
    
    document.getElementById('yearlyTotal').textContent = formatCurrency(yearlyTotal);
    renderCategoryBreakdown(yearlyBreakdown, 'yearlyBreakdown');
}

// Make functions available globally for onclick handlers
window.editExpense = editExpense;
window.deleteExpense = deleteExpense;

