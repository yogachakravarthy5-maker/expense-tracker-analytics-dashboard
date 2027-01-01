require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static frontend files
app.use(express.static(path.join(__dirname, '../frontend')));

// Mock data for demo
let mockExpenses = [
  {
    _id: '1',
    title: 'Monthly Salary',
    amount: 4500,
    type: 'income',
    category: 'Salary',
    date: new Date('2026-04-21'),
    notes: 'Regular monthly salary',
    createdAt: new Date()
  },
  {
    _id: '2',
    title: 'Grocery Shopping',
    amount: 125.50,
    type: 'expense',
    category: 'Food',
    date: new Date('2026-04-20'),
    notes: 'Weekly groceries',
    createdAt: new Date()
  },
  {
    _id: '3',
    title: 'Gas Station',
    amount: 65.00,
    type: 'expense',
    category: 'Transport',
    date: new Date('2026-04-19'),
    notes: 'Fill up tank',
    createdAt: new Date()
  },
  {
    _id: '4',
    title: 'Freelance Project',
    amount: 920,
    type: 'income',
    category: 'Freelance',
    date: new Date('2026-04-18'),
    notes: 'Web development project',
    createdAt: new Date()
  },
  {
    _id: '5',
    title: 'Internet Bill',
    amount: 89.99,
    type: 'expense',
    category: 'Bills',
    date: new Date('2026-04-17'),
    notes: 'Monthly internet',
    createdAt: new Date()
  }
];

let mockBudgets = [
  { _id: '1', category: 'Food', limit: 800, month: '2026-04' },
  { _id: '2', category: 'Transport', limit: 300, month: '2026-04' },
  { _id: '3', category: 'Entertainment', limit: 200, month: '2026-04' }
];

// API Routes with mock data
app.get('/api/expenses', (req, res) => {
  res.json({ success: true, count: mockExpenses.length, data: mockExpenses });
});

app.post('/api/expenses', (req, res) => {
  try {
    const newExpense = {
      _id: Date.now().toString(),
      title: req.body.title,
      amount: parseFloat(req.body.amount),
      type: req.body.type,
      category: req.body.category,
      date: new Date(req.body.date),
      notes: req.body.notes || '',
      createdAt: new Date()
    };
    
    mockExpenses.unshift(newExpense);
    console.log('✅ Transaction added:', newExpense.title, '$' + newExpense.amount);
    res.status(201).json({ success: true, data: newExpense });
  } catch (error) {
    console.error('❌ Error adding transaction:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

app.put('/api/expenses/:id', (req, res) => {
  try {
    const index = mockExpenses.findIndex(e => e._id === req.params.id);
    if (index === -1) {
      return res.status(404).json({ success: false, message: 'Expense not found' });
    }
    
    mockExpenses[index] = {
      ...mockExpenses[index],
      title: req.body.title,
      amount: parseFloat(req.body.amount),
      type: req.body.type,
      category: req.body.category,
      date: new Date(req.body.date),
      notes: req.body.notes || ''
    };
    
    console.log('✅ Transaction updated:', mockExpenses[index].title);
    res.json({ success: true, data: mockExpenses[index] });
  } catch (error) {
    console.error('❌ Error updating transaction:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

app.delete('/api/expenses/:id', (req, res) => {
  const index = mockExpenses.findIndex(e => e._id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ success: false, message: 'Expense not found' });
  }
  mockExpenses.splice(index, 1);
  res.json({ success: true, message: 'Expense deleted successfully' });
});

app.get('/api/budget', (req, res) => {
  res.json({ success: true, data: mockBudgets });
});

app.post('/api/budget', (req, res) => {
  const { category, limit, month } = req.body;
  const existingIndex = mockBudgets.findIndex(b => b.category === category && b.month === month);
  
  if (existingIndex !== -1) {
    mockBudgets[existingIndex].limit = limit;
    res.json({ success: true, data: mockBudgets[existingIndex] });
  } else {
    const newBudget = { _id: Date.now().toString(), category, limit, month };
    mockBudgets.push(newBudget);
    res.json({ success: true, data: newBudget });
  }
});

app.get('/api/summary', (req, res) => {
  const { month } = req.query;
  const currentMonth = month || new Date().toISOString().slice(0, 7);
  
  // Filter expenses for the month
  const monthExpenses = mockExpenses.filter(e => 
    e.date.toISOString().slice(0, 7) === currentMonth
  );
  
  const totalIncome = monthExpenses
    .filter(e => e.type === 'income')
    .reduce((sum, e) => sum + e.amount, 0);
    
  const totalExpenses = monthExpenses
    .filter(e => e.type === 'expense')
    .reduce((sum, e) => sum + e.amount, 0);
    
  const netBalance = totalIncome - totalExpenses;
  
  // Category breakdown
  const categoryBreakdown = {};
  monthExpenses
    .filter(e => e.type === 'expense')
    .forEach(e => {
      categoryBreakdown[e.category] = (categoryBreakdown[e.category] || 0) + e.amount;
    });
  
  // Budget status
  const budgetStatus = mockBudgets
    .filter(b => b.month === currentMonth)
    .map(b => {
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
  
  // Mock trend data
  const trend = [
    { month: '2025-11', income: 4200, expenses: 2800 },
    { month: '2025-12', income: 4800, expenses: 3200 },
    { month: '2026-01', income: 5200, expenses: 3600 },
    { month: '2026-02', income: 5000, expenses: 3400 },
    { month: '2026-03', income: 5500, expenses: 3800 },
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

// Catch-all: serve frontend for any non-API route
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/index.html'));
});

// Global error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ success: false, message: 'Internal server error' });
});

// Start server without MongoDB
const PORT = Math.floor(Math.random() * 10000) + 10000; // Random port between 10000-20000

app.listen(PORT, () => {
  console.log('🚀 Server running on http://localhost:' + PORT);
  console.log('💡 Running in DEMO MODE (no database required)');
  console.log('📊 Mock data loaded - you can add/edit/delete transactions!');
  console.log('🔧 To use MongoDB: Install MongoDB and run the original server.js');
  console.log('');
  console.log('🌐 OPEN THIS URL: http://localhost:' + PORT);
  console.log('');
});