const express = require('express');
const path = require('path');
const app = express();

// Middleware
app.use(express.json());
app.use(express.static(path.join(__dirname, 'frontend')));

// Simple data storage with your realistic data
let expenses = [
  { _id: '1',  title: 'Monthly Salary',     amount: 5200, type: 'income',  category: 'Salary',        date: '2026-04-22', notes: 'Regular monthly salary' },
  { _id: '2',  title: 'Rent Payment',       amount: 1200, type: 'expense', category: 'Bills',         date: '2026-04-21', notes: 'Monthly rent payment' },
  { _id: '3',  title: 'Grocery Store',      amount: 142,  type: 'expense', category: 'Food',          date: '2026-04-20', notes: 'Weekly groceries' },
  { _id: '4',  title: 'Uber Rides',         amount: 58,   type: 'expense', category: 'Transport',     date: '2026-04-19', notes: 'Transportation' },
  { _id: '5',  title: 'Netflix + Spotify',  amount: 28,   type: 'expense', category: 'Entertainment', date: '2026-04-18', notes: 'Streaming services' },
  { _id: '6',  title: 'Electricity Bill',   amount: 94,   type: 'expense', category: 'Bills',         date: '2026-04-17', notes: 'Monthly electricity' },
  { _id: '7',  title: 'Amazon Shopping',    amount: 215,  type: 'expense', category: 'Shopping',      date: '2026-04-16', notes: 'Online shopping' },
  { _id: '8',  title: 'Doctor Visit',       amount: 120,  type: 'expense', category: 'Health',        date: '2026-04-15', notes: 'Medical checkup' },
  { _id: '9',  title: 'Restaurant Dinner',  amount: 87,   type: 'expense', category: 'Food',          date: '2026-04-14', notes: 'Dinner out' },
  { _id: '10', title: 'Freelance Project',  amount: 800,  type: 'income',  category: 'Freelance',     date: '2026-04-12', notes: 'Web development' }
];

let budgets = [
  { _id: '1', category: 'Food', limit: 300, month: '2026-04' },
  { _id: '2', category: 'Transport', limit: 150, month: '2026-04' },
  { _id: '3', category: 'Shopping', limit: 400, month: '2026-04' },
  { _id: '4', category: 'Bills', limit: 1400, month: '2026-04' },
  { _id: '5', category: 'Entertainment', limit: 100, month: '2026-04' },
  { _id: '6', category: 'Health', limit: 200, month: '2026-04' }
];

// API Routes
app.get('/api/expenses', (req, res) => {
  res.json({ success: true, data: expenses });
});

app.post('/api/expenses', (req, res) => {
  const expense = {
    _id: Date.now().toString(),
    title: req.body.title,
    amount: Number(req.body.amount),
    type: req.body.type,
    category: req.body.category,
    date: req.body.date,
    notes: req.body.notes || ''
  };
  expenses.unshift(expense);
  console.log('✅ Added:', expense.title, '$' + expense.amount);
  res.json({ success: true, data: expense });
});

app.put('/api/expenses/:id', (req, res) => {
  const id = req.params.id;
  const index = expenses.findIndex(e => e._id === id);
  if (index >= 0) {
    expenses[index] = { ...expenses[index], ...req.body };
    res.json({ success: true, data: expenses[index] });
  } else {
    res.status(404).json({ success: false, message: 'Not found' });
  }
});

app.delete('/api/expenses/:id', (req, res) => {
  const id = req.params.id;
  const index = expenses.findIndex(e => e._id === id);
  if (index >= 0) {
    expenses.splice(index, 1);
    res.json({ success: true });
  } else {
    res.status(404).json({ success: false, message: 'Not found' });
  }
});

app.get('/api/summary', (req, res) => {
  const { month } = req.query;
  const currentMonth = month || '2026-04';
  
  // Filter expenses for the current month
  const monthExpenses = expenses.filter(e => e.date.startsWith(currentMonth));
  
  const income = monthExpenses.filter(e => e.type === 'income').reduce((sum, e) => sum + e.amount, 0);
  const expense = monthExpenses.filter(e => e.type === 'expense').reduce((sum, e) => sum + e.amount, 0);
  
  // Category breakdown
  const categoryBreakdown = {};
  monthExpenses.filter(e => e.type === 'expense').forEach(e => {
    categoryBreakdown[e.category] = (categoryBreakdown[e.category] || 0) + e.amount;
  });
  
  // Budget status
  const monthBudgets = budgets.filter(b => b.month === currentMonth);
  const budgetStatus = monthBudgets.map(b => {
    const spent = categoryBreakdown[b.category] || 0;
    const percentage = b.limit > 0 ? Math.round((spent / b.limit) * 100) : 0;
    return {
      category: b.category,
      limit: b.limit,
      spent,
      percentage,
      status: percentage >= 100 ? 'exceeded' : percentage >= 80 ? 'warning' : 'ok'
    };
  });
  
  // Your historical trend data
  const trend = [
    { month: '2025-11', income: 4200, expenses: 2850 },
    { month: '2025-12', income: 5100, expenses: 3920 },
    { month: '2026-01', income: 4500, expenses: 2640 },
    { month: '2026-02', income: 4800, expenses: 3180 },
    { month: '2026-03', income: 4500, expenses: 2970 },
    { month: currentMonth, income: income, expenses: expense }
  ];
  
  res.json({
    success: true,
    data: {
      month: currentMonth,
      totalIncome: income,
      totalExpenses: expense,
      netBalance: income - expense,
      categoryBreakdown,
      budgetStatus,
      trend
    }
  });
});

app.get('/api/budget', (req, res) => {
  res.json({ success: true, data: budgets });
});

app.post('/api/budget', (req, res) => {
  const { category, limit, month } = req.body;
  const existingIndex = budgets.findIndex(b => b.category === category && b.month === month);
  
  if (existingIndex !== -1) {
    budgets[existingIndex].limit = Number(limit);
    res.json({ success: true, data: budgets[existingIndex] });
  } else {
    const newBudget = { 
      _id: Date.now().toString(), 
      category, 
      limit: Number(limit), 
      month 
    };
    budgets.push(newBudget);
    res.json({ success: true, data: newBudget });
  }
});

// Serve frontend
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'frontend', 'index.html'));
});

const PORT = 5500;
app.listen(PORT, () => {
  console.log(`🚀 Basic Expense Tracker running on http://localhost:${PORT}`);
  console.log('💾 Simple data storage in memory');
  console.log('🌐 Open: http://localhost:5500');
});