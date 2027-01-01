// ===== BASIC EXPENSE TRACKER APP =====
class ExpenseTracker {
  constructor() {
    this.API_BASE = '/api';
    this.currentPage = 'dashboard';
    this.currentMonth = new Date().toISOString().slice(0, 7);
    this.expenses = [];
    this.budgets = [];
    this.summary = {};
    this.editingId = null;
    this.sortField = 'date';
    this.sortOrder = 'desc';
    
    this.init();
  }

  init() {
    this.setupEventListeners();
    this.setCurrentMonth();
    this.loadDashboard();
  }

  // ===== EVENT LISTENERS =====
  setupEventListeners() {
    // Navigation
    document.querySelectorAll('.nav-item').forEach(item => {
      item.addEventListener('click', (e) => this.switchPage(e.target.dataset.page));
    });

    // Mobile menu
    document.getElementById('hamburger').addEventListener('click', () => {
      document.getElementById('sidebar').classList.toggle('open');
      document.getElementById('sidebarOverlay').classList.toggle('open');
    });

    document.getElementById('sidebarOverlay').addEventListener('click', () => {
      document.getElementById('sidebar').classList.remove('open');
      document.getElementById('sidebarOverlay').classList.remove('open');
    });

    // Modal
    document.getElementById('addExpenseBtn').addEventListener('click', () => this.openModal());
    document.getElementById('closeModal').addEventListener('click', () => this.closeModal());
    document.getElementById('cancelModal').addEventListener('click', () => this.closeModal());
    document.getElementById('saveExpenseBtn').addEventListener('click', () => this.saveExpense());

    // Type toggle
    document.querySelectorAll('.type-toggle button').forEach(btn => {
      btn.addEventListener('click', (e) => this.setTransactionType(e.target.dataset.type));
    });

    // Month pickers
    document.getElementById('dashboardMonth').addEventListener('change', (e) => {
      this.currentMonth = e.target.value;
      this.loadDashboard();
    });

    document.getElementById('budgetMonth').addEventListener('change', (e) => {
      this.loadBudgets(e.target.value);
    });

    document.getElementById('analyticsMonth').addEventListener('change', (e) => {
      this.loadAnalytics(e.target.value);
    });

    // Budget form
    document.getElementById('saveBudgetBtn').addEventListener('click', () => this.saveBudget());

    // Filters
    document.getElementById('searchInput').addEventListener('input', () => this.applyFilters());
    document.getElementById('filterCategory').addEventListener('change', () => this.applyFilters());
    document.getElementById('filterType').addEventListener('change', () => this.applyFilters());
    document.getElementById('filterStart').addEventListener('change', () => this.applyFilters());
    document.getElementById('filterEnd').addEventListener('change', () => this.applyFilters());
    document.getElementById('clearFilters').addEventListener('click', () => this.clearFilters());

    // Confirm dialog
    document.getElementById('confirmCancel').addEventListener('click', () => this.closeConfirm());
    document.getElementById('confirmDelete').addEventListener('click', () => this.confirmDelete());

    // View all button
    document.getElementById('viewAllBtn').addEventListener('click', () => this.switchPage('transactions'));
  }

  // ===== API METHODS =====
  async apiCall(endpoint, options = {}) {
    try {
      const response = await fetch(`${this.API_BASE}${endpoint}`, {
        headers: { 'Content-Type': 'application/json' },
        ...options
      });
      const data = await response.json();
      
      if (!data.success) {
        throw new Error(data.message || 'API Error');
      }
      
      return data;
    } catch (error) {
      console.error('API Error:', error);
      this.showToast(error.message, 'error');
      throw error;
    }
  }

  // ===== PAGE NAVIGATION =====
  switchPage(page) {
    if (!page) return;
    
    // Update nav
    document.querySelectorAll('.nav-item').forEach(item => {
      item.classList.toggle('active', item.dataset.page === page);
    });

    // Update pages
    document.querySelectorAll('.page').forEach(p => {
      p.classList.toggle('active', p.id === `page-${page}`);
    });

    // Update title
    const titles = {
      dashboard: { title: 'Dashboard', sub: 'Overview of your finances' },
      transactions: { title: 'Transactions', sub: 'Manage your income and expenses' },
      budget: { title: 'Budget', sub: 'Set and track spending limits' },
      analytics: { title: 'Analytics', sub: 'Detailed financial insights' }
    };

    const pageInfo = titles[page] || titles.dashboard;
    document.getElementById('pageTitle').textContent = pageInfo.title;
    document.getElementById('pageSubtitle').textContent = pageInfo.sub;

    this.currentPage = page;

    // Load page data
    switch (page) {
      case 'dashboard': this.loadDashboard(); break;
      case 'transactions': this.loadTransactions(); break;
      case 'budget': this.loadBudgets(); break;
      case 'analytics': this.loadAnalytics(); break;
    }
  }

  setCurrentMonth() {
    const monthInputs = ['dashboardMonth', 'budgetMonth', 'analyticsMonth'];
    monthInputs.forEach(id => {
      const element = document.getElementById(id);
      if (element) element.value = this.currentMonth;
    });
  }

  // ===== DASHBOARD =====
  async loadDashboard() {
    try {
      const [summaryData, expensesData] = await Promise.all([
        this.apiCall(`/summary?month=${this.currentMonth}`),
        this.apiCall('/expenses')
      ]);

      this.summary = summaryData.data;
      this.updateSummaryCards();
      this.updateTrendChart();
      this.updateCategoryBreakdown();
      this.updateRecentTransactions(expensesData.data);
    } catch (error) {
      console.error('Dashboard load error:', error);
    }
  }

  updateSummaryCards() {
    const { totalIncome, totalExpenses, netBalance } = this.summary;
    
    document.getElementById('totalIncome').textContent = this.formatCurrency(totalIncome);
    document.getElementById('totalExpenses').textContent = this.formatCurrency(totalExpenses);
    document.getElementById('netBalance').textContent = this.formatCurrency(netBalance);

    // Balance card styling
    const balanceCard = document.getElementById('balanceCard');
    const balanceIcon = document.getElementById('balanceIcon');
    
    balanceCard.className = 'summary-card card-balance';
    if (netBalance >= 0) {
      balanceCard.classList.add('positive');
      balanceIcon.textContent = '📈';
    } else {
      balanceCard.classList.add('negative');
      balanceIcon.textContent = '📉';
    }
  }

  updateTrendChart() {
    const chartEl = document.getElementById('trendChart');
    if (!this.summary.trend) return;

    const maxAmount = Math.max(...this.summary.trend.flatMap(m => [m.income, m.expenses]));
    
    chartEl.innerHTML = this.summary.trend.map(month => {
      const incomeHeight = maxAmount > 0 ? (month.income / maxAmount) * 100 : 0;
      const expenseHeight = maxAmount > 0 ? (month.expenses / maxAmount) * 100 : 0;
      
      return `
        <div class="bar-group">
          <div class="bar-cols">
            <div class="bar income-bar" style="height: ${incomeHeight}%" 
                 data-tip="Income: ${this.formatCurrency(month.income)}"></div>
            <div class="bar expense-bar" style="height: ${expenseHeight}%" 
                 data-tip="Expenses: ${this.formatCurrency(month.expenses)}"></div>
          </div>
          <div class="bar-label">${month.month.slice(-2)}</div>
        </div>
      `;
    }).join('');
  }

  updateCategoryBreakdown() {
    const listEl = document.getElementById('categoryBreakdown');
    const breakdown = this.summary.categoryBreakdown || {};
    
    if (Object.keys(breakdown).length === 0) {
      listEl.innerHTML = '<li class="empty-state"><div class="empty-icon">📂</div><p>No data</p></li>';
      return;
    }

    const total = Object.values(breakdown).reduce((sum, val) => sum + val, 0);
    const categories = Object.entries(breakdown)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 8);

    listEl.innerHTML = categories.map(([cat, amount]) => {
      const percentage = total > 0 ? Math.round((amount / total) * 100) : 0;
      return `
        <li class="category-item">
          <div class="cat-dot" style="background: ${this.getCategoryColor(cat)}"></div>
          <span class="cat-name">${cat}</span>
          <span class="cat-amount">${this.formatCurrency(amount)}</span>
          <span class="cat-pct">(${percentage}%)</span>
        </li>
      `;
    }).join('');
  }

  updateRecentTransactions(transactions) {
    const listEl = document.getElementById('recentTransactions');
    
    if (!transactions || transactions.length === 0) {
      listEl.innerHTML = '<li class="empty-state"><div class="empty-icon">📭</div><p>No transactions yet</p></li>';
      return;
    }

    listEl.innerHTML = transactions.slice(0, 5).map(tx => `
      <li class="transaction-item">
        <div class="tx-icon" style="background: ${this.getCategoryColor(tx.category)}20; color: ${this.getCategoryColor(tx.category)}">
          ${this.getCategoryIcon(tx.category)}
        </div>
        <div class="tx-info">
          <div class="tx-title">${tx.title}</div>
          <div class="tx-meta">${tx.category} • ${this.formatDate(tx.date)}</div>
        </div>
        <div class="tx-amount ${tx.type}">${tx.type === 'income' ? '+' : '-'}${this.formatCurrency(tx.amount)}</div>
        <div class="tx-actions">
          <button class="btn-icon" onclick="app.editExpense('${tx._id}')" title="Edit">✏️</button>
          <button class="btn-icon" onclick="app.deleteExpense('${tx._id}')" title="Delete">🗑️</button>
        </div>
      </li>
    `).join('');
  }

  // ===== TRANSACTIONS PAGE =====
  async loadTransactions() {
    try {
      const data = await this.apiCall('/expenses');
      this.expenses = data.data;
      this.renderTransactionTable();
    } catch (error) {
      console.error('Transactions load error:', error);
    }
  }

  applyFilters() {
    // Basic filter implementation
    this.renderTransactionTable();
  }

  clearFilters() {
    document.getElementById('searchInput').value = '';
    document.getElementById('filterCategory').value = '';
    document.getElementById('filterType').value = '';
    document.getElementById('filterStart').value = '';
    document.getElementById('filterEnd').value = '';
    this.renderTransactionTable();
  }

  renderTransactionTable(transactions = this.expenses) {
    const tbody = document.getElementById('expenseTableBody');
    
    if (!transactions || transactions.length === 0) {
      tbody.innerHTML = '<tr><td colspan="7" class="empty-state"><div class="empty-icon">📭</div><p>No transactions found</p></td></tr>';
      return;
    }

    tbody.innerHTML = transactions.map(tx => `
      <tr>
        <td>${this.formatDate(tx.date)}</td>
        <td>${tx.title}</td>
        <td>
          <span class="cat-badge" style="background: ${this.getCategoryColor(tx.category)}20; color: ${this.getCategoryColor(tx.category)}">
            ${this.getCategoryIcon(tx.category)} ${tx.category}
          </span>
        </td>
        <td>
          <span class="type-badge ${tx.type}">
            ${tx.type === 'income' ? '💵' : '💸'} ${tx.type}
          </span>
        </td>
        <td class="tx-amount ${tx.type}">${this.formatCurrency(tx.amount)}</td>
        <td>${tx.notes || '-'}</td>
        <td>
          <button class="btn-icon" onclick="app.editExpense('${tx._id}')" title="Edit">✏️</button>
          <button class="btn-icon" onclick="app.deleteExpense('${tx._id}')" title="Delete">🗑️</button>
        </td>
      </tr>
    `).join('');
  }

  // ===== MODAL & FORMS =====
  openModal(expense = null) {
    this.editingId = expense ? expense._id : null;
    
    document.getElementById('modalTitle').textContent = expense ? 'Edit Transaction' : 'Add Transaction';
    
    if (expense) {
      document.getElementById('editId').value = expense._id;
      document.getElementById('fTitle').value = expense.title;
      document.getElementById('fAmount').value = expense.amount;
      document.getElementById('fCategory').value = expense.category;
      document.getElementById('fDate').value = expense.date.split('T')[0];
      document.getElementById('fNotes').value = expense.notes || '';
      this.setTransactionType(expense.type);
    } else {
      document.getElementById('editId').value = '';
      document.getElementById('fTitle').value = '';
      document.getElementById('fAmount').value = '';
      document.getElementById('fCategory').value = 'Other';
      document.getElementById('fDate').value = new Date().toISOString().split('T')[0];
      document.getElementById('fNotes').value = '';
      this.setTransactionType('expense');
    }

    document.getElementById('expenseModal').classList.add('open');
  }

  closeModal() {
    document.getElementById('expenseModal').classList.remove('open');
    this.clearFormErrors();
  }

  setTransactionType(type) {
    document.querySelectorAll('.type-toggle button').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.type === type);
    });
  }

  async saveExpense() {
    const formData = {
      title: document.getElementById('fTitle').value.trim(),
      amount: parseFloat(document.getElementById('fAmount').value),
      type: document.querySelector('.type-toggle button.active').dataset.type,
      category: document.getElementById('fCategory').value,
      date: document.getElementById('fDate').value,
      notes: document.getElementById('fNotes').value.trim()
    };

    // Basic validation
    if (!formData.title || !formData.amount || formData.amount <= 0 || !formData.date) {
      this.showToast('Please fill in all required fields', 'error');
      return;
    }

    try {
      const editId = document.getElementById('editId').value;
      
      if (editId) {
        await this.apiCall(`/expenses/${editId}`, {
          method: 'PUT',
          body: JSON.stringify(formData)
        });
        this.showToast('Transaction updated successfully!', 'success');
      } else {
        await this.apiCall('/expenses', {
          method: 'POST',
          body: JSON.stringify(formData)
        });
        this.showToast('Transaction added successfully!', 'success');
      }

      this.closeModal();
      this.refreshCurrentPage();
    } catch (error) {
      console.error('Save expense error:', error);
    }
  }

  async editExpense(id) {
    const expense = this.expenses.find(e => e._id === id);
    if (expense) {
      this.openModal(expense);
    }
  }

  deleteExpense(id) {
    this.deleteId = id;
    document.getElementById('confirmOverlay').classList.add('open');
  }

  closeConfirm() {
    document.getElementById('confirmOverlay').classList.remove('open');
    this.deleteId = null;
  }

  async confirmDelete() {
    if (!this.deleteId) return;

    try {
      await this.apiCall(`/expenses/${this.deleteId}`, { method: 'DELETE' });
      this.showToast('Transaction deleted successfully!', 'success');
      this.closeConfirm();
      this.refreshCurrentPage();
    } catch (error) {
      console.error('Delete expense error:', error);
    }
  }

  // ===== BUDGET & ANALYTICS =====
  async loadBudgets(month = this.currentMonth) {
    try {
      const [budgetData, summaryData] = await Promise.all([
        this.apiCall(`/budget?month=${month}`),
        this.apiCall(`/summary?month=${month}`)
      ]);

      this.budgets = budgetData.data;
      this.summary = summaryData.data;
      
      document.getElementById('budgetMonth').value = month;
      document.getElementById('budgetMonthLabel').textContent = this.formatMonthLabel(month);
      
      this.renderBudgetCards();
    } catch (error) {
      console.error('Budget load error:', error);
    }
  }

  async loadAnalytics(month = this.currentMonth) {
    try {
      const data = await this.apiCall(`/summary?month=${month}`);
      this.summary = data.data;
      
      document.getElementById('analyticsMonth').value = month;
      this.updateAnalyticsSummary();
      this.updateAnalyticsCategories();
      this.updateAnalyticsBudget();
      this.updateAnalyticsTrend();
    } catch (error) {
      console.error('Analytics load error:', error);
    }
  }

  renderBudgetCards() {
    const container = document.getElementById('budgetCards');
    const breakdown = this.summary.categoryBreakdown || {};
    
    if (this.budgets.length === 0) {
      container.innerHTML = '<div class="empty-state"><div class="empty-icon">🎯</div><p>No budgets set for this month</p></div>';
      return;
    }

    container.innerHTML = this.budgets.map(budget => {
      const spent = breakdown[budget.category] || 0;
      const percentage = budget.limit > 0 ? Math.round((spent / budget.limit) * 100) : 0;
      const status = percentage >= 100 ? 'exceeded' : percentage >= 80 ? 'warning' : 'ok';
      
      return `
        <div class="budget-card">
          <div class="budget-card-header">
            <div class="budget-card-cat">
              <div class="cat-dot" style="background: ${this.getCategoryColor(budget.category)}"></div>
              ${budget.category}
              ${status === 'warning' ? '<span class="budget-badge warning">80%+</span>' : ''}
              ${status === 'exceeded' ? '<span class="budget-badge exceeded">Over Budget</span>' : ''}
            </div>
            <span class="text-muted text-sm">${this.formatCurrency(spent)} / ${this.formatCurrency(budget.limit)}</span>
          </div>
          <div class="progress-bar">
            <div class="progress-fill ${status}" style="width: ${Math.min(percentage, 100)}%"></div>
          </div>
        </div>
      `;
    }).join('');
  }

  updateAnalyticsSummary() {
    const { totalIncome, totalExpenses, netBalance } = this.summary;
    
    document.getElementById('aTotalIncome').textContent = this.formatCurrency(totalIncome);
    document.getElementById('aTotalExpenses').textContent = this.formatCurrency(totalExpenses);
    document.getElementById('aNetBalance').textContent = this.formatCurrency(netBalance);

    const balanceCard = document.getElementById('aBalanceCard');
    balanceCard.className = 'summary-card card-balance';
    if (netBalance >= 0) {
      balanceCard.classList.add('positive');
    } else {
      balanceCard.classList.add('negative');
    }
  }

  updateAnalyticsCategories() {
    const container = document.getElementById('analyticsCategories');
    const breakdown = this.summary.categoryBreakdown || {};
    
    if (Object.keys(breakdown).length === 0) {
      container.innerHTML = '<div class="empty-state"><div class="empty-icon">📊</div><p>No data</p></div>';
      return;
    }

    const total = Object.values(breakdown).reduce((sum, val) => sum + val, 0);
    const categories = Object.entries(breakdown).sort(([,a], [,b]) => b - a);

    container.innerHTML = categories.map(([cat, amount]) => {
      const percentage = total > 0 ? Math.round((amount / total) * 100) : 0;
      return `
        <div class="category-item" style="margin-bottom: 12px;">
          <div class="cat-dot" style="background: ${this.getCategoryColor(cat)}"></div>
          <span class="cat-name">${cat}</span>
          <span class="cat-amount">${this.formatCurrency(amount)}</span>
          <span class="cat-pct">(${percentage}%)</span>
        </div>
      `;
    }).join('');
  }

  updateAnalyticsBudget() {
    const container = document.getElementById('analyticsBudget');
    const breakdown = this.summary.categoryBreakdown || {};
    
    if (this.budgets.length === 0) {
      container.innerHTML = '<div class="empty-state"><div class="empty-icon">🎯</div><p>No budgets set</p></div>';
      return;
    }

    container.innerHTML = this.budgets.map(budget => {
      const spent = breakdown[budget.category] || 0;
      const percentage = budget.limit > 0 ? Math.round((spent / budget.limit) * 100) : 0;
      const status = percentage >= 100 ? 'exceeded' : percentage >= 80 ? 'warning' : 'ok';
      
      return `
        <div class="budget-item">
          <div class="budget-header">
            <div class="budget-cat">
              <div class="cat-dot" style="background: ${this.getCategoryColor(budget.category)}"></div>
              ${budget.category}
              ${status === 'warning' ? '<span class="budget-badge warning">80%+</span>' : ''}
              ${status === 'exceeded' ? '<span class="budget-badge exceeded">Over Budget</span>' : ''}
            </div>
            <div class="budget-amounts">${this.formatCurrency(spent)} / ${this.formatCurrency(budget.limit)}</div>
          </div>
          <div class="progress-bar">
            <div class="progress-fill ${status}" style="width: ${Math.min(percentage, 100)}%"></div>
          </div>
        </div>
      `;
    }).join('');
  }

  updateAnalyticsTrend() {
    const chartEl = document.getElementById('analyticsTrendChart');
    if (!this.summary.trend) return;

    const maxAmount = Math.max(...this.summary.trend.flatMap(m => [m.income, m.expenses]));
    
    chartEl.innerHTML = this.summary.trend.map(month => {
      const incomeHeight = maxAmount > 0 ? (month.income / maxAmount) * 100 : 0;
      const expenseHeight = maxAmount > 0 ? (month.expenses / maxAmount) * 100 : 0;
      
      return `
        <div class="bar-group">
          <div class="bar-cols">
            <div class="bar income-bar" style="height: ${incomeHeight}%" 
                 data-tip="Income: ${this.formatCurrency(month.income)}"></div>
            <div class="bar expense-bar" style="height: ${expenseHeight}%" 
                 data-tip="Expenses: ${this.formatCurrency(month.expenses)}"></div>
          </div>
          <div class="bar-label">${month.month.slice(-2)}</div>
        </div>
      `;
    }).join('');
  }

  async saveBudget() {
    const category = document.getElementById('budgetCategory').value;
    const limit = parseFloat(document.getElementById('budgetLimit').value);
    const month = document.getElementById('budgetMonth').value;

    if (!category || !limit || limit <= 0) {
      this.showToast('Please select a category and enter a valid budget limit', 'error');
      return;
    }

    try {
      await this.apiCall('/budget', {
        method: 'POST',
        body: JSON.stringify({ category, limit, month })
      });

      this.showToast('Budget saved successfully!', 'success');
      document.getElementById('budgetCategory').value = '';
      document.getElementById('budgetLimit').value = '';
      
      this.loadBudgets(month);
    } catch (error) {
      console.error('Save budget error:', error);
    }
  }

  formatMonthLabel(monthStr) {
    return new Date(monthStr + '-01').toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long'
    });
  }

  // ===== UTILITY METHODS =====
  formatCurrency(amount) {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount || 0);
  }

  formatDate(dateStr) {
    return new Date(dateStr).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  }

  getCategoryColor(category) {
    const colors = {
      'Food': '#f59e0b',
      'Transport': '#10b981', 
      'Shopping': '#ec4899',
      'Bills': '#6366f1',
      'Entertainment': '#8b5cf6',
      'Health': '#ef4444',
      'Education': '#f59e0b',
      'Other': '#64748b',
      'Salary': '#10b981',
      'Freelance': '#6366f1',
      'Investment': '#0ea5e9'
    };
    return colors[category] || colors['Other'];
  }

  getCategoryIcon(category) {
    const icons = {
      'Food': '🍽️',
      'Transport': '🚗',
      'Shopping': '🛍️',
      'Bills': '📄',
      'Entertainment': '🎬',
      'Health': '🏥',
      'Education': '📚',
      'Other': '📦',
      'Salary': '💼',
      'Freelance': '💻',
      'Investment': '📈'
    };
    return icons[category] || icons['Other'];
  }

  showToast(message, type = 'info') {
    const container = document.getElementById('toastContainer');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    const icons = {
      success: '✅',
      error: '❌',
      warning: '⚠️',
      info: 'ℹ️'
    };

    toast.innerHTML = `
      <span class="toast-icon">${icons[type] || icons.info}</span>
      <span class="toast-msg">${message}</span>
      <button class="toast-close">✕</button>
    `;

    container.appendChild(toast);

    // Auto remove after 3 seconds
    setTimeout(() => {
      toast.style.animation = 'fadeOut 0.3s ease forwards';
      setTimeout(() => toast.remove(), 300);
    }, 3000);

    // Manual close
    toast.querySelector('.toast-close').addEventListener('click', () => {
      toast.style.animation = 'fadeOut 0.3s ease forwards';
      setTimeout(() => toast.remove(), 300);
    });
  }

  clearFormErrors() {
    // Basic implementation
  }

  refreshCurrentPage() {
    switch (this.currentPage) {
      case 'dashboard': this.loadDashboard(); break;
      case 'transactions': this.loadTransactions(); break;
      case 'budget': this.loadBudgets(); break;
      case 'analytics': this.loadAnalytics(); break;
    }
  }
}

// ===== INITIALIZE APP =====
let app;
document.addEventListener('DOMContentLoaded', () => {
  app = new ExpenseTracker();
});

// ===== GLOBAL FUNCTIONS FOR ONCLICK HANDLERS =====
window.app = {
  editExpense: (id) => app.editExpense(id),
  deleteExpense: (id) => app.deleteExpense(id)
};