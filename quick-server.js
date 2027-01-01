const express = require('express');
const path = require('path');
const app = express();

app.use(express.json());
app.use(express.static(path.join(__dirname, 'frontend')));

// Simple data
let expenses = [
  { _id: '1', title: 'Monthly Salary', amount: 5200, type: 'income', category: 'Salary', date: '2026-04-22', notes: 'Salary' },
  { _id: '2', title: 'Rent Payment', amount: 1200, type: 'expense', category: 'Bills', date: '2026-04-21', notes: 'Rent' },
  { _id: '3', title: 'Grocery Store', amount: 142, type: 'expense', category: 'Food', date: '2026-04-20', notes: 'Groceries' },
  { _id: '4', title: 'Uber Rides', amount: 58, type: 'expense', category: 'Transport', date: '2026-04-19', notes: 'Transport' },
  { _id: '5', title: 'Netflix + Spotify', amount: 28, type: 'expense', category: 'Entertainment', date: '2026-04-18', notes: 'Streaming' },
  { _id: '6', title: 'Electricity Bill', amount: 94, type: 'expense', category: 'Bills', date: '2026-04-17', notes: 'Electricity' },
  { _id: '7', title: 'Amazon Shopping', amount: 215, type: 'expense', category: 'Shopping', date: '2026-04-16', notes: 'Shopping' },
  { _id: '8', title: 'Doctor Visit', amount: 120, type: 'expense', category: 'Health', date: '2026-04-15', notes: 'Medical' },
  { _id: '9', title: 'Restaurant Dinner', amount: 87, type: 'expense', category: 'Food', date: '2026-04-14', notes: 'Dinner' },
  { _id: '10', title: 'Freelance Project', amount: 800, type: 'income', category: 'Freelance', date: '2026-04-12', notes: 'Freelance' }
];

let budgets = [
  { _id: '1', category: 'Food', limit: 300, month: '2026-04' },
  { _id: '2', category: 'Transport', limit: 150, month: '2026-04' },
  { _id: '3', category: 'Shopping', limit: 400, month: '2026-04' },
  { _id: '4', category: 'Bills', limit: 1400, month: '2026-04' },
  { _id: '5', category: 'Entertainment', limit: 100, month: '2026-04' },
  { _id: '6', category: 'Health', limit: 200, month: '2026-04' }
];

// Routes
app.get('/api/expenses', (req, res) => {
  res.json({ success: true, data: expenses });
});

app.post('/api/expenses', (req, res) => {
  const expense = {
    _id: Date.now().toString(),
    ...req.body
  };
  expenses.unshift(expense);
  res.json({ success: true, data: expense });
});

app.put('/api/expenses/:id', (req, res) => {
  const index = expenses.findIndex(e => e._id === req.params.id);
  if (index >= 0) {
    expenses[index] = { ...expenses[index], ...req.body };
    res.json({ success: true, data: expenses[index] });
  } else {
    res.status(404).json({ success: false });
  }
});

app.delete('/api/expenses/:id', (req, res) => {
  const index = expenses.findIndex(e => e._id === req.params.id);
  if (index >= 0) {
    expenses.splice(index, 1);
    res.json({ success: true });
  } else {
    res.status(404).json({ success: false });
  }
});

app.get('/api/summary', (req, res) => {
  const income = expenses.filter(e => e.type === 'income').reduce((sum, e) => sum + e.amount, 0);
  const expense = expenses.filter(e => e.type === 'expense').reduce((sum, e) => sum + e.amount, 0);
  
  const categoryBreakdown = {};
  expenses.filter(e => e.type === 'expense').forEach(e => {
    categoryBreakdown[e.category] = (categoryBreakdown[e.category] || 0) + e.amount;
  });
  
  const trend = [
    { month: '2025-11', income: 4200, expenses: 2850 },
    { month: '2025-12', income: 5100, expenses: 3920 },
    { month: '2026-01', income: 4500, expenses: 2640 },
    { month: '2026-02', income: 4800, expenses: 3180 },
    { month: '2026-03', income: 4500, expenses: 2970 },
    { month: '2026-04', income: income, expenses: expense }
  ];
  
  const budgetStatus = budgets.map(b => {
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
  
  res.json({
    success: true,
    data: {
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
    const newBudget = { _id: Date.now().toString(), category, limit: Number(limit), month };
    budgets.push(newBudget);
    res.json({ success: true, data: newBudget });
  }
});

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'frontend', 'index.html'));
});

// Try multiple ports and bind to all interfaces
const PORTS = [3000, 5000, 6000, 8000, 8080];
let serverStarted = false;

function tryStartServer(portIndex = 0) {
  if (portIndex >= PORTS.length) {
    console.error('❌ Could not start server on any port');
    return;
  }

  const PORT = PORTS[portIndex];
  
  const server = app.listen(PORT, '0.0.0.0', () => {
    console.log(`✅ Server running successfully!`);
    console.log(`🌐 Access your app at:`);
    console.log(`   • http://localhost:${PORT}`);
    console.log(`   • http://127.0.0.1:${PORT}`);
    console.log(`   • http://0.0.0.0:${PORT}`);
    console.log(`📱 For mobile/other devices on same network:`);
    
    // Get local IP addresses
    const os = require('os');
    const interfaces = os.networkInterfaces();
    Object.keys(interfaces).forEach(name => {
      interfaces[name].forEach(iface => {
        if (iface.family === 'IPv4' && !iface.internal) {
          console.log(`   • http://${iface.address}:${PORT}`);
        }
      });
    });
    
    console.log(`\n🔧 If browser shows "site can't be reached":`);
    console.log(`   1. Try different browsers (Chrome, Firefox, Edge)`);
    console.log(`   2. Disable antivirus/firewall temporarily`);
    console.log(`   3. Open expense-tracker-standalone.html directly`);
    console.log(`   4. Check Windows Defender Firewall settings`);
    
    serverStarted = true;
  });

  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.log(`⚠️  Port ${PORT} is busy, trying next port...`);
      tryStartServer(portIndex + 1);
    } else if (err.code === 'EACCES') {
      console.log(`⚠️  Permission denied on port ${PORT}, trying next port...`);
      tryStartServer(portIndex + 1);
    } else {
      console.error(`❌ Server error on port ${PORT}:`, err.message);
      tryStartServer(portIndex + 1);
    }
  });
}

tryStartServer();