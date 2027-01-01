const express = require('express');
const path = require('path');
const app = express();

// Middleware
app.use(express.json());
app.use(express.static(path.join(__dirname, 'frontend')));

// Simple in-memory storage with enhanced realistic data
let expenses = [
  { _id: '1',  title: 'Monthly Salary',     amount: 5200, type: 'income',  category: 'Salary',        date: '2026-04-22', notes: 'Regular monthly salary' },
  { _id: '2',  title: 'Rent Payment',       amount: 1200, type: 'expense', category: 'Bills',         date: '2026-04-21', notes: 'Monthly rent payment' },
  { _id: '3',  title: 'Grocery Store',      amount: 142,  type: 'expense', category: 'Food',          date: '2026-04-20', notes: 'Weekly groceries' },
  { _id: '4',  title: 'Uber Rides',         amount: 58,   type: 'expense', category: 'Transport',     date: '2026-04-19', notes: 'Transportation costs' },
  { _id: '5',  title: 'Netflix + Spotify',  amount: 28,   type: 'expense', category: 'Entertainment', date: '2026-04-18', notes: 'Streaming subscriptions' },
  { _id: '6',  title: 'Electricity Bill',   amount: 94,   type: 'expense', category: 'Bills',         date: '2026-04-17', notes: 'Monthly electricity' },
  { _id: '7',  title: 'Amazon Shopping',    amount: 215,  type: 'expense', category: 'Shopping',      date: '2026-04-16', notes: 'Online shopping' },
  { _id: '8',  title: 'Doctor Visit',       amount: 120,  type: 'expense', category: 'Health',        date: '2026-04-15', notes: 'Medical checkup' },
  { _id: '9',  title: 'Restaurant Dinner',  amount: 87,   type: 'expense', category: 'Food',          date: '2026-04-14', notes: 'Dinner with friends' },
  { _id: '10', title: 'Freelance Project',  amount: 800,  type: 'income',  category: 'Freelance',     date: '2026-04-12', notes: 'Web development project' },
  { _id: '11', title: 'Gas Station',        amount: 65,   type: 'expense', category: 'Transport',     date: '2026-04-11', notes: 'Car fuel' },
  { _id: '12', title: 'Coffee Shop',        amount: 15,   type: 'expense', category: 'Food',          date: '2026-04-10', notes: 'Morning coffee' },
  { _id: '13', title: 'Phone Bill',         amount: 75,   type: 'expense', category: 'Bills',         date: '2026-04-09', notes: 'Monthly phone bill' },
  { _id: '14', title: 'Gym Membership',     amount: 45,   type: 'expense', category: 'Health',        date: '2026-04-08', notes: 'Monthly gym fee' },
  { _id: '15', title: 'Movie Tickets',      amount: 32,   type: 'expense', category: 'Entertainment', date: '2026-04-07', notes: 'Weekend movie' },
  { _id: '16', title: 'Internet Bill',      amount: 89,   type: 'expense', category: 'Bills',         date: '2026-04-06', notes: 'Monthly internet' },
  { _id: '17', title: 'Clothing Store',     amount: 125,  type: 'expense', category: 'Shopping',      date: '2026-04-05', notes: 'New clothes' },
  { _id: '18', title: 'Pharmacy',           amount: 35,   type: 'expense', category: 'Health',        date: '2026-04-04', notes: 'Prescription medicine' }
];

let budgets = [
  { _id: '1', category: 'Food', limit: 400, month: '2026-04' },
  { _id: '2', category: 'Transport', limit: 200, month: '2026-04' },
  { _id: '3', category: 'Entertainment', limit: 150, month: '2026-04' },
  { _id: '4', category: 'Shopping', limit: 300, month: '2026-04' },
  { _id: '5', category: 'Bills', limit: 1500, month: '2026-04' },
  { _id: '6', category: 'Health', limit: 250, month: '2026-04' }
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
  console.log('Added:', expense.title, '$' + expense.amount);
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
  
  const totalIncome = monthExpenses.filter(e => e.type === 'income').reduce((sum, e) => sum + e.amount, 0);
  const totalExpenses = monthExpenses.filter(e => e.type === 'expense').reduce((sum, e) => sum + e.amount, 0);
  const netBalance = totalIncome - totalExpenses;
  
  // Category breakdown
  const categoryBreakdown = {};
  monthExpenses.filter(e => e.type === 'expense').forEach(e => {
    categoryBreakdown[e.category] = (categoryBreakdown[e.category] || 0) + e.amount;
  });
  
  // Budget status
  const budgetStatus = budgets.filter(b => b.month === currentMonth).map(b => {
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
  
  // 6-month trend data
  const trend = [
    { month: '2025-11', income: 4200, expenses: 2850 },
    { month: '2025-12', income: 5100, expenses: 3920 },
    { month: '2026-01', income: 4500, expenses: 2640 },
    { month: '2026-02', income: 4800, expenses: 3180 },
    { month: '2026-03', income: 4500, expenses: 2970 },
    { month: currentMonth, income: totalIncome, expenses: totalExpenses }
  ];
  
  res.json({
    success: true,
    data: {
      month: currentMonth,
      totalIncome,
      totalExpenses,
      netBalance,
      categoryBreakdown,
      budgetStatus,
      trend
    }
  });
});

app.get('/api/budget', (req, res) => {
  const { month } = req.query;
  const filtered = month ? budgets.filter(b => b.month === month) : budgets;
  res.json({ success: true, data: filtered });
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

const PORT = 7000;
app.listen(PORT, () => {
  console.log(`🚀 Enhanced Expense Tracker running on http://localhost:${PORT}`);
  console.log('💾 Data will be stored in memory');
  console.log('🌐 Open: http://localhost:7000');
  console.log('✨ New Features: Health Score, Smart Insights, Quick Actions & More!');
});
// Add upcoming bills endpoint
app.get('/api/upcoming-bills', (req, res) => {
  const upcomingBills = [
    { id: 1, name: 'Internet Bill', amount: 89.99, dueDate: '2026-04-25', daysLeft: 3 },
    { id: 2, name: 'Phone Bill', amount: 65.00, dueDate: '2026-04-28', daysLeft: 6 },
    { id: 3, name: 'Insurance Premium', amount: 150.00, dueDate: '2026-04-30', daysLeft: 8 },
    { id: 4, name: 'Credit Card Payment', amount: 320.50, dueDate: '2026-05-01', daysLeft: 9 }
  ];
  
  res.json({ success: true, data: upcomingBills });
});

// Add financial goals endpoint
app.get('/api/goals', (req, res) => {
  const goals = [
    { 
      id: 1, 
      title: 'Emergency Fund', 
      target: 5000, 
      current: 3200, 
      category: 'savings',
      deadline: '2026-12-31'
    },
    { 
      id: 2, 
      title: 'Vacation Fund', 
      target: 2000, 
      current: 650, 
      category: 'savings',
      deadline: '2026-08-15'
    },
    { 
      id: 3, 
      title: 'Reduce Food Spending', 
      target: 300, 
      current: 244, // Current month food spending
      category: 'budget',
      deadline: '2026-04-30'
    }
  ];
  
  res.json({ success: true, data: goals });
});