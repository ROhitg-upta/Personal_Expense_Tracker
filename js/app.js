(function () {
  "use strict";

  const STORAGE_KEYS = {
    transactions: "pet_transactions_v1",
    budget: "pet_monthly_budget_v1"
  };

  const defaults = window.EXPENSE_TRACKER_DEFAULTS;

  const state = {
    transactions: [],
    monthlyBudget: defaults.monthlyBudget,
    monthFilter: "all",
    typeFilter: "all",
    categoryFilter: "all",
    searchQuery: ""
  };

  // DOM References
  const els = {
    monthFilter: document.getElementById("monthFilter"),
    importCsvBtn: document.getElementById("importCsvBtn"),
    importCsvInput: document.getElementById("importCsvInput"),
    exportCsvBtn: document.getElementById("exportCsvBtn"),
    resetSampleBtn: document.getElementById("resetSampleBtn"),
    clearAllBtn: document.getElementById("clearAllBtn"),

    statusToast: document.getElementById("statusToast"),
    statusToastMessage: document.getElementById("statusToastMessage"),
    statusToastAction: document.getElementById("statusToastAction"),

    budgetAlert: document.getElementById("budgetAlert"),
    budgetAlertBadge: document.getElementById("budgetAlertBadge"),
    budgetAlertMessage: document.getElementById("budgetAlertMessage"),
    budgetProgressBar: document.getElementById("budgetProgressBar"),
    budgetProgressText: document.getElementById("budgetProgressText"),

    totalIncomeValue: document.getElementById("totalIncomeValue"),
    totalIncomeMeta: document.getElementById("totalIncomeMeta"),
    totalExpensesValue: document.getElementById("totalExpensesValue"),
    totalExpensesMeta: document.getElementById("totalExpensesMeta"),
    totalSavingsValue: document.getElementById("totalSavingsValue"),
    savingsRateBadge: document.getElementById("savingsRateBadge"),
    totalSavingsMeta: document.getElementById("totalSavingsMeta"),
    monthlyBudgetValue: document.getElementById("monthlyBudgetValue"),
    budgetStatusTag: document.getElementById("budgetStatusTag"),
    monthlyBudgetMeta: document.getElementById("monthlyBudgetMeta"),
    budgetForm: document.getElementById("budgetForm"),
    budgetInput: document.getElementById("budgetInput"),

    transactionForm: document.getElementById("transactionForm"),
    txType: document.getElementById("txType"),
    txAmount: document.getElementById("txAmount"),
    txCategory: document.getElementById("txCategory"),
    txDate: document.getElementById("txDate"),
    txDescription: document.getElementById("txDescription"),
    formError: document.getElementById("formError"),

    monthlyChart: document.getElementById("monthlyChart"),
    monthlyChartTooltip: document.getElementById("monthlyChartTooltip"),
    categoryPieChart: document.getElementById("categoryPieChart"),
    pieChartTooltip: document.getElementById("pieChartTooltip"),
    categoryLegend: document.getElementById("categoryLegend"),
    pieChartSubtitle: document.getElementById("pieChartSubtitle"),

    searchInput: document.getElementById("searchInput"),
    typeFilter: document.getElementById("typeFilter"),
    categoryFilter: document.getElementById("categoryFilter"),
    historyCountText: document.getElementById("historyCountText"),
    transactionTableBody: document.getElementById("transactionTableBody"),
    emptyState: document.getElementById("emptyState")
  };

  function getLocalTodayIso() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");
    return year + "-" + month + "-" + day;
  }

  let toastTimer = null;

  function showToast(message, options) {
    const opts = options || {};
    if (toastTimer) {
      clearTimeout(toastTimer);
      toastTimer = null;
    }

    els.statusToastMessage.textContent = message;
    els.statusToast.classList.toggle("toast-error", Boolean(opts.isError));
    els.statusToast.classList.remove("hidden");

    if (opts.actionLabel && typeof opts.onAction === "function") {
      els.statusToastAction.textContent = opts.actionLabel;
      els.statusToastAction.classList.remove("hidden");
      els.statusToastAction.onclick = function () {
        opts.onAction();
        els.statusToast.classList.add("hidden");
      };
    } else {
      els.statusToastAction.classList.add("hidden");
      els.statusToastAction.onclick = null;
    }

    toastTimer = setTimeout(() => {
      els.statusToast.classList.add("hidden");
    }, opts.durationMs || 5000);
  }

  function formatCurrency(amount) {
    return "₹" + Number(amount).toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  }

  function formatMonthName(ym) {
    const parts = ym.split("-");
    if (parts.length !== 2) return ym;
    const monthNames = [
      "January", "February", "March", "April", "May", "June",
      "July", "August", "September", "October", "November", "December"
    ];
    const idx = parseInt(parts[1], 10) - 1;
    return (monthNames[idx] || parts[1]) + " " + parts[0];
  }

  function loadState() {
    try {
      const savedTx = localStorage.getItem(STORAGE_KEYS.transactions);
      const savedBudget = localStorage.getItem(STORAGE_KEYS.budget);

      if (savedTx !== null) {
        const parsed = JSON.parse(savedTx);
        state.transactions = Array.isArray(parsed) ? parsed : [...defaults.transactions];
      } else {
        state.transactions = defaults.transactions.map((t) => ({ ...t }));
        saveTransactions();
      }

      if (savedBudget !== null) {
        const parsedBudget = parseFloat(savedBudget);
        state.monthlyBudget = Number.isFinite(parsedBudget) && parsedBudget > 0
          ? parsedBudget
          : defaults.monthlyBudget;
      } else {
        state.monthlyBudget = defaults.monthlyBudget;
        saveBudget();
      }
    } catch (err) {
      state.transactions = defaults.transactions.map((t) => ({ ...t }));
      state.monthlyBudget = defaults.monthlyBudget;
    }
  }

  function saveTransactions() {
    localStorage.setItem(STORAGE_KEYS.transactions, JSON.stringify(state.transactions));
  }

  function saveBudget() {
    localStorage.setItem(STORAGE_KEYS.budget, String(state.monthlyBudget));
  }

  function populateFormCategories() {
    const type = els.txType.value;
    const list = defaults.categories[type] || [];
    els.txCategory.innerHTML = "";
    list.forEach((cat) => {
      const opt = document.createElement("option");
      opt.value = cat;
      opt.textContent = cat;
      els.txCategory.appendChild(opt);
    });
  }

  function populateFilterDropdowns() {
    const currentMonth = state.monthFilter;
    const months = Array.from(
      new Set(state.transactions.map((t) => t.date.slice(0, 7)))
    ).sort();

    els.monthFilter.innerHTML = '<option value="all">All Months</option>';
    months.forEach((ym) => {
      const opt = document.createElement("option");
      opt.value = ym;
      opt.textContent = formatMonthName(ym);
      els.monthFilter.appendChild(opt);
    });

    if (months.includes(currentMonth) || currentMonth === "all") {
      els.monthFilter.value = currentMonth;
    } else {
      state.monthFilter = "all";
      els.monthFilter.value = "all";
    }

    const currentCat = state.categoryFilter;
    const allCategories = Array.from(
      new Set([
        ...defaults.categories.Expense,
        ...defaults.categories.Income,
        ...state.transactions.map((t) => t.category)
      ])
    ).sort();

    els.categoryFilter.innerHTML = '<option value="all">All Categories</option>';
    allCategories.forEach((cat) => {
      const opt = document.createElement("option");
      opt.value = cat;
      opt.textContent = cat;
      els.categoryFilter.appendChild(opt);
    });

    if (allCategories.includes(currentCat) || currentCat === "all") {
      els.categoryFilter.value = currentCat;
    } else {
      state.categoryFilter = "all";
      els.categoryFilter.value = "all";
    }
  }

  function getPeriodTransactions() {
    if (state.monthFilter === "all") {
      return state.transactions;
    }
    return state.transactions.filter((t) => t.date.startsWith(state.monthFilter));
  }

  function getTableTransactions() {
    const query = state.searchQuery.trim().toLowerCase();
    return getPeriodTransactions()
      .filter((t) => {
        if (state.typeFilter !== "all" && t.type !== state.typeFilter) return false;
        if (state.categoryFilter !== "all" && t.category !== state.categoryFilter) return false;
        if (query && !t.description.toLowerCase().includes(query) && !t.category.toLowerCase().includes(query)) {
          return false;
        }
        return true;
      })
      .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : b.id.localeCompare(b.id)));
  }

  function getActiveBudgetMonth() {
    if (state.monthFilter !== "all") {
      return state.monthFilter;
    }
    const months = state.transactions.map((t) => t.date.slice(0, 7)).sort();
    if (months.length > 0) {
      return months[months.length - 1];
    }
    return new Date().toISOString().slice(0, 7);
  }

  function renderKPIsAndBudgetAlert() {
    const periodTx = getPeriodTransactions();
    let totalIncome = 0;
    let totalExpenses = 0;
    let incomeCount = 0;
    let expenseCount = 0;

    periodTx.forEach((t) => {
      if (t.type === "Income") {
        totalIncome += Number(t.amount);
        incomeCount += 1;
      } else {
        totalExpenses += Number(t.amount);
        expenseCount += 1;
      }
    });

    const totalSavings = totalIncome - totalExpenses;
    const savingsRate = totalIncome > 0 ? (totalSavings / totalIncome) * 100 : 0;

    els.totalIncomeValue.textContent = formatCurrency(totalIncome);
    els.totalIncomeMeta.textContent = incomeCount + (incomeCount === 1 ? " income entry" : " income entries");

    els.totalExpensesValue.textContent = formatCurrency(totalExpenses);
    els.totalExpensesMeta.textContent = expenseCount + (expenseCount === 1 ? " expense entry" : " expense entries");

    els.totalSavingsValue.textContent = formatCurrency(totalSavings);
    els.totalSavingsValue.classList.toggle("negative", totalSavings < 0);
    els.savingsRateBadge.textContent = savingsRate.toFixed(1) + "%";
    els.savingsRateBadge.className = "kpi-tag " + (totalSavings >= 0 ? "kpi-tag-green" : "kpi-tag-red");
    els.totalSavingsMeta.textContent = state.monthFilter === "all"
      ? "Cumulative net savings across all months"
      : "Net savings for " + formatMonthName(state.monthFilter);

    els.monthlyBudgetValue.textContent = formatCurrency(state.monthlyBudget);
    els.budgetInput.value = state.monthlyBudget;

    // Budget evaluation for active month
    const activeMonth = getActiveBudgetMonth();
    const activeMonthExpense = state.transactions
      .filter((t) => t.type === "Expense" && t.date.startsWith(activeMonth))
      .reduce((sum, t) => sum + Number(t.amount), 0);

    const utilizationPct = state.monthlyBudget > 0
      ? (activeMonthExpense / state.monthlyBudget) * 100
      : 0;

    els.monthlyBudgetMeta.textContent =
      formatMonthName(activeMonth) + ": " + formatCurrency(activeMonthExpense) + " spent";

    els.budgetAlert.classList.remove("hidden", "status-warning", "status-exceeded");
    els.budgetProgressBar.style.width = Math.min(utilizationPct, 100).toFixed(1) + "%";
    els.budgetProgressText.textContent = utilizationPct.toFixed(1) + "% used";

    if (state.transactions.length === 0) {
      els.budgetAlert.classList.add("hidden");
      els.budgetStatusTag.textContent = "No Data";
      els.budgetStatusTag.className = "kpi-tag kpi-tag-neutral";
      return;
    }

    if (activeMonthExpense > state.monthlyBudget) {
      const overBy = activeMonthExpense - state.monthlyBudget;
      els.budgetAlert.classList.add("status-exceeded");
      els.budgetAlertBadge.textContent = "BUDGET EXCEEDED";
      els.budgetAlertMessage.textContent =
        "Warning: " + formatMonthName(activeMonth) + " expenses (" + formatCurrency(activeMonthExpense) +
        ") exceeded your monthly budget of " + formatCurrency(state.monthlyBudget) +
        " by " + formatCurrency(overBy) + ".";
      els.budgetStatusTag.textContent = "Exceeded";
      els.budgetStatusTag.className = "kpi-tag kpi-tag-red";
    } else if (utilizationPct >= 80) {
      const remaining = state.monthlyBudget - activeMonthExpense;
      els.budgetAlert.classList.add("status-warning");
      els.budgetAlertBadge.textContent = "APPROACHING LIMIT";
      els.budgetAlertMessage.textContent =
        "Notice: " + formatMonthName(activeMonth) + " spending is at " + utilizationPct.toFixed(1) +
        "% of your budget. " + formatCurrency(remaining) + " remaining.";
      els.budgetStatusTag.textContent = "Near Limit";
      els.budgetStatusTag.className = "kpi-tag kpi-tag-navy";
    } else {
      const remaining = state.monthlyBudget - activeMonthExpense;
      els.budgetAlertBadge.textContent = "WITHIN BUDGET";
      els.budgetAlertMessage.textContent =
        formatMonthName(activeMonth) + " spending is on track (" + formatCurrency(activeMonthExpense) +
        " of " + formatCurrency(state.monthlyBudget) + "). " + formatCurrency(remaining) + " remaining.";
      els.budgetStatusTag.textContent = "On Track";
      els.budgetStatusTag.className = "kpi-tag kpi-tag-green";
    }
  }

  function renderCharts() {
    const monthlyMap = new Map();
    state.transactions.forEach((t) => {
      const ym = t.date.slice(0, 7);
      if (!monthlyMap.has(ym)) {
        monthlyMap.set(ym, { month: ym, income: 0, expense: 0 });
      }
      const entry = monthlyMap.get(ym);
      if (t.type === "Income") {
        entry.income += Number(t.amount);
      } else {
        entry.expense += Number(t.amount);
      }
    });

    const monthlyData = Array.from(monthlyMap.values()).sort((a, b) => a.month.localeCompare(b.month));
    window.DashboardCharts.renderMonthlySpendingChart(
      els.monthlyChart,
      els.monthlyChartTooltip,
      monthlyData,
      state.monthlyBudget
    );

    const periodExpenses = getPeriodTransactions().filter((t) => t.type === "Expense");
    const catMap = new Map();
    periodExpenses.forEach((t) => {
      catMap.set(t.category, (catMap.get(t.category) || 0) + Number(t.amount));
    });

    const categoryData = Array.from(catMap.entries())
      .map(([category, total]) => ({ category, total }))
      .sort((a, b) => b.total - a.total);

    els.pieChartSubtitle.textContent = state.monthFilter === "all"
      ? "Expense distribution across all months"
      : "Expense distribution for " + formatMonthName(state.monthFilter);

    window.DashboardCharts.renderCategoryPieChart(
      els.categoryPieChart,
      els.pieChartTooltip,
      els.categoryLegend,
      categoryData
    );
  }

  function renderTransactionTable() {
    const rows = getTableTransactions();
    els.transactionTableBody.innerHTML = "";
    els.historyCountText.textContent =
      "Showing " + rows.length + " of " + state.transactions.length + " total transactions";

    if (rows.length === 0) {
      els.emptyState.classList.remove("hidden");
      return;
    }

    els.emptyState.classList.add("hidden");

    rows.forEach((tx) => {
      const tr = document.createElement("tr");

      const tdDate = document.createElement("td");
      tdDate.textContent = tx.date;

      const tdDesc = document.createElement("td");
      tdDesc.textContent = tx.description;

      const tdCat = document.createElement("td");
      tdCat.textContent = tx.category;

      const tdType = document.createElement("td");
      const badge = document.createElement("span");
      badge.className = "type-badge " + (tx.type === "Income" ? "type-income" : "type-expense");
      badge.textContent = tx.type;
      tdType.appendChild(badge);

      const tdAmount = document.createElement("td");
      tdAmount.className = "text-right " + (tx.type === "Income" ? "amount-income" : "amount-expense");
      tdAmount.textContent = (tx.type === "Income" ? "+" : "-") + formatCurrency(tx.amount);

      const tdAction = document.createElement("td");
      tdAction.className = "text-center";
      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "btn-delete";
      delBtn.textContent = "Delete";
      delBtn.setAttribute("data-id", tx.id);
      delBtn.setAttribute("aria-label", "Delete transaction " + tx.description);
      tdAction.appendChild(delBtn);

      tr.appendChild(tdDate);
      tr.appendChild(tdDesc);
      tr.appendChild(tdCat);
      tr.appendChild(tdType);
      tr.appendChild(tdAmount);
      tr.appendChild(tdAction);
      els.transactionTableBody.appendChild(tr);
    });
  }

  function renderAll() {
    populateFilterDropdowns();
    renderKPIsAndBudgetAlert();
    renderCharts();
    renderTransactionTable();
  }

  function showFormError(msg) {
    if (!msg) {
      els.formError.textContent = "";
      els.formError.classList.add("hidden");
      return;
    }
    els.formError.textContent = msg;
    els.formError.classList.remove("hidden");
  }

  function handleAddTransaction(e) {
    e.preventDefault();
    showFormError("");

    const type = els.txType.value;
    const amount = parseFloat(els.txAmount.value);
    const category = els.txCategory.value;
    const date = els.txDate.value;
    const description = els.txDescription.value.trim();

    if (!Number.isFinite(amount) || amount <= 0) {
      showFormError("Please enter a valid positive amount.");
      return;
    }
    if (!category) {
      showFormError("Please select a category.");
      return;
    }
    if (!date) {
      showFormError("Please select a transaction date.");
      return;
    }
    if (!description) {
      showFormError("Please enter a short description.");
      return;
    }

    const newTx = {
      id: "TX-" + Date.now(),
      date,
      type,
      category,
      description,
      amount: Math.round(amount * 100) / 100
    };

    state.transactions.push(newTx);
    saveTransactions();

    els.txAmount.value = "";
    els.txDescription.value = "";
    renderAll();
    showToast("Added " + type.toLowerCase() + " (" + formatCurrency(newTx.amount) + ").");
  }

  function handleUpdateBudget(e) {
    e.preventDefault();
    const val = parseFloat(els.budgetInput.value);
    if (!Number.isFinite(val) || val <= 0) {
      els.budgetInput.value = state.monthlyBudget;
      showToast("Please enter a monthly budget greater than ₹0.", { isError: true });
      return;
    }
    state.monthlyBudget = Math.round(val * 100) / 100;
    saveBudget();
    renderKPIsAndBudgetAlert();
    renderCharts();
    showToast("Monthly budget updated to " + formatCurrency(state.monthlyBudget) + ".");
  }

  function handleDeleteTransaction(id) {
    const idx = state.transactions.findIndex((t) => t.id === id);
    if (idx === -1) return;
    const removed = state.transactions[idx];
    state.transactions = state.transactions.filter((t) => t.id !== id);
    saveTransactions();
    renderAll();
    showToast("Deleted \"" + removed.description + "\".", {
      actionLabel: "Undo",
      onAction: () => {
        state.transactions.splice(idx, 0, removed);
        saveTransactions();
        renderAll();
      }
    });
  }

  function escapeCsvField(val) {
    const str = String(val);
    if (str.includes(",") || str.includes('"') || str.includes("\n") || str.includes("\r")) {
      return '"' + str.replace(/"/g, '""') + '"';
    }
    return str;
  }

  const CANONICAL_CATEGORIES = {
    "housing & rent": "Housing & Rent",
    "food & dining": "Food & Dining",
    "transportation": "Transportation",
    "utilities & bills": "Utilities & Bills",
    "shopping": "Shopping",
    "entertainment": "Entertainment",
    "healthcare": "Healthcare",
    "education": "Education",
    "salary": "Salary",
    "freelance": "Freelance",
    "investment": "Investment",
    "other income": "Other Income"
  };

  const KEYWORD_RULES = [
    ["rent", "Housing & Rent"],
    ["apartment", "Housing & Rent"],
    ["grocer", "Food & Dining"],
    ["meal", "Food & Dining"],
    ["dinner", "Food & Dining"],
    ["lunch", "Food & Dining"],
    ["metro", "Transportation"],
    ["fuel", "Transportation"],
    ["cab", "Transportation"],
    ["train", "Transportation"],
    ["electricity", "Utilities & Bills"],
    ["internet", "Utilities & Bills"],
    ["water", "Utilities & Bills"],
    ["mobile", "Utilities & Bills"],
    ["pharmacy", "Healthcare"],
    ["dental", "Healthcare"],
    ["clinic", "Healthcare"],
    ["medicine", "Healthcare"],
    ["blood", "Healthcare"],
    ["course", "Education"],
    ["book", "Education"],
    ["workshop", "Education"],
    ["semester", "Education"],
    ["cinema", "Entertainment"],
    ["movie", "Entertainment"],
    ["concert", "Entertainment"],
    ["streaming", "Entertainment"],
    ["salary", "Salary"],
    ["freelance", "Freelance"],
    ["consulting", "Freelance"],
    ["dividend", "Investment"],
    ["refund", "Other Income"]
  ];

  function inferImportedCategory(description, txType) {
    const lower = String(description || "").toLowerCase();
    for (let i = 0; i < KEYWORD_RULES.length; i++) {
      if (lower.includes(KEYWORD_RULES[i][0])) {
        return KEYWORD_RULES[i][1];
      }
    }
    return txType === "Income" ? "Other Income" : "Shopping";
  }

  function normalizeImportedCategory(rawCat, description, txType) {
    const trimmed = String(rawCat || "").trim().replace(/\s+/g, " ");
    if (!trimmed) {
      return inferImportedCategory(description, txType);
    }
    const lower = trimmed.toLowerCase();
    if (CANONICAL_CATEGORIES[lower]) {
      return CANONICAL_CATEGORIES[lower];
    }
    return lower.replace(/\b\w/g, (ch) => ch.toUpperCase());
  }

  function parseCsvRows(text) {
    const rows = [];
    let currentRow = [];
    let currentCell = "";
    let inQuotes = false;

    const normalized = text.replace(/^\uFEFF/, "");
    for (let i = 0; i < normalized.length; i++) {
      const ch = normalized[i];
      const next = normalized[i + 1];

      if (inQuotes) {
        if (ch === '"' && next === '"') {
          currentCell += '"';
          i += 1;
        } else if (ch === '"') {
          inQuotes = false;
        } else {
          currentCell += ch;
        }
      } else if (ch === '"') {
        inQuotes = true;
      } else if (ch === ",") {
        currentRow.push(currentCell);
        currentCell = "";
      } else if (ch === "\r" && next === "\n") {
        currentRow.push(currentCell);
        rows.push(currentRow);
        currentRow = [];
        currentCell = "";
        i += 1;
      } else if (ch === "\n" || ch === "\r") {
        currentRow.push(currentCell);
        rows.push(currentRow);
        currentRow = [];
        currentCell = "";
      } else {
        currentCell += ch;
      }
    }

    if (currentCell.length > 0 || currentRow.length > 0) {
      currentRow.push(currentCell);
      rows.push(currentRow);
    }
    return rows.filter((r) => r.some((cell) => cell.trim() !== ""));
  }

  function handleImportCsvText(csvText) {
    const parsed = parseCsvRows(csvText);
    if (parsed.length < 2) {
      showToast("CSV file is empty or has no transaction rows.", { isError: true });
      return;
    }

    const headers = parsed[0].map((h) => h.trim().toLowerCase());
    const idxId = headers.indexOf("transaction_id");
    const idxDate = headers.indexOf("date");
    const idxType = headers.indexOf("type");
    const idxCategory = headers.indexOf("category");
    const idxDescription = headers.indexOf("description");
    const idxAmount = headers.indexOf("amount");

    if (idxDate === -1 || idxType === -1 || idxAmount === -1) {
      showToast("CSV must include date, type, and amount columns.", { isError: true });
      return;
    }

    const existingIds = new Set(state.transactions.map((t) => t.id));
    const existingKeys = new Set(
      state.transactions.map((t) => `${t.date}|${t.type}|${t.category}|${t.description}|${Number(t.amount).toFixed(2)}`)
    );

    let added = 0;
    let skippedInvalid = 0;
    let skippedDuplicates = 0;

    for (let r = 1; r < parsed.length; r++) {
      const cols = parsed[r];
      const rawDate = (cols[idxDate] || "").trim();
      const rawAmount = (cols[idxAmount] || "").replace(/[₹$,\s]/g, "");
      const amount = parseFloat(rawAmount);

      if (!/^\d{4}-\d{2}-\d{2}$/.test(rawDate) || !Number.isFinite(amount) || amount <= 0) {
        skippedInvalid += 1;
        continue;
      }

      const rawType = (cols[idxType] || "Expense").trim().toLowerCase();
      const type = rawType === "income" ? "Income" : "Expense";
      const description = idxDescription !== -1 && (cols[idxDescription] || "").trim()
        ? cols[idxDescription].trim()
        : "Miscellaneous Transaction";
      const category = normalizeImportedCategory(
        idxCategory !== -1 ? cols[idxCategory] : "",
        description,
        type
      );

      let txId = idxId !== -1 ? (cols[idxId] || "").trim() : "";
      if (!txId) {
        txId = "TX-IMP-" + Date.now() + "-" + r;
      }

      const roundedAmt = Math.round(amount * 100) / 100;
      const compositeKey = `${rawDate}|${type}|${category}|${description}|${roundedAmt.toFixed(2)}`;
      if (existingIds.has(txId) || existingKeys.has(compositeKey)) {
        skippedDuplicates += 1;
        continue;
      }

      existingIds.add(txId);
      existingKeys.add(compositeKey);
      state.transactions.push({
        id: txId,
        date: rawDate,
        type,
        category,
        description,
        amount: roundedAmt
      });
      added += 1;
    }

    saveTransactions();
    renderAll();
    showToast(
      `CSV Import: ${added} added, ${skippedDuplicates} duplicates skipped, ${skippedInvalid} invalid dropped.`,
      { isError: added === 0 && skippedInvalid > 0 }
    );
  }

  function exportCsv() {
    const header = ["transaction_id", "date", "type", "category", "description", "amount"];
    const sorted = [...state.transactions].sort((a, b) => a.date.localeCompare(b.date));
    const lines = [header.join(",")];

    sorted.forEach((tx) => {
      lines.push([
        escapeCsvField(tx.id),
        escapeCsvField(tx.date),
        escapeCsvField(tx.type),
        escapeCsvField(tx.category),
        escapeCsvField(tx.description),
        escapeCsvField(tx.amount)
      ].join(","));
    });

    const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "expense_transactions.csv";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  function bindEvents() {
    els.txType.addEventListener("change", populateFormCategories);
    els.transactionForm.addEventListener("submit", handleAddTransaction);
    els.budgetForm.addEventListener("submit", handleUpdateBudget);

    els.monthFilter.addEventListener("change", (e) => {
      state.monthFilter = e.target.value;
      renderAll();
    });

    els.typeFilter.addEventListener("change", (e) => {
      state.typeFilter = e.target.value;
      renderTransactionTable();
    });

    els.categoryFilter.addEventListener("change", (e) => {
      state.categoryFilter = e.target.value;
      renderTransactionTable();
    });

    els.searchInput.addEventListener("input", (e) => {
      state.searchQuery = e.target.value;
      renderTransactionTable();
    });

    els.transactionTableBody.addEventListener("click", (e) => {
      const btn = e.target.closest(".btn-delete");
      if (btn) {
        const id = btn.getAttribute("data-id");
        if (id) {
          handleDeleteTransaction(id);
        }
      }
    });

    els.importCsvBtn.addEventListener("click", () => {
      els.importCsvInput.value = "";
      els.importCsvInput.click();
    });

    els.importCsvInput.addEventListener("change", (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = function (evt) {
        handleImportCsvText(String(evt.target.result || ""));
      };
      reader.readAsText(file, "UTF-8");
    });

    els.exportCsvBtn.addEventListener("click", () => {
      exportCsv();
      showToast("Exported " + state.transactions.length + " transactions to CSV.");
    });

    els.resetSampleBtn.addEventListener("click", () => {
      state.transactions = defaults.transactions.map((t) => ({ ...t }));
      state.monthlyBudget = defaults.monthlyBudget;
      state.monthFilter = "all";
      state.typeFilter = "all";
      state.categoryFilter = "all";
      state.searchQuery = "";
      els.typeFilter.value = "all";
      els.searchInput.value = "";
      saveTransactions();
      saveBudget();
      renderAll();
      showToast("Restored 60 canonical sample transactions.");
    });

    els.clearAllBtn.addEventListener("click", () => {
      if (state.transactions.length === 0) {
        showToast("No transactions to clear.");
        return;
      }
      const backup = state.transactions.map((t) => ({ ...t }));
      state.transactions = [];
      state.monthFilter = "all";
      saveTransactions();
      renderAll();
      showToast("Cleared all " + backup.length + " transactions.", {
        actionLabel: "Undo",
        onAction: () => {
          state.transactions = backup;
          saveTransactions();
          renderAll();
        }
      });
    });

    window.addEventListener("resize", renderCharts);
  }

  function init() {
    loadState();
    populateFormCategories();
    els.txDate.value = getLocalTodayIso();
    bindEvents();
    renderAll();
  }

  document.addEventListener("DOMContentLoaded", init);
})();
