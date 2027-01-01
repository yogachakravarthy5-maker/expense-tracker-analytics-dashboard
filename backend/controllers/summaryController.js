const Expense = require('../models/Expense');
const Budget = require('../models/Budget');

// GET /api/summary?month=2024-01
const getSummary = async (req, res) => {
  try {
    const { month } = req.query;
    const targetMonth = month || new Date().toISOString().slice(0, 7);

    const [year, mon] = targetMonth.split('-').map(Number);
    const startDate = new Date(year, mon - 1, 1);
    const endDate = new Date(year, mon, 0, 23, 59, 59, 999);

    // All transactions for the month
    const transactions = await Expense.find({
      date: { $gte: startDate, $lte: endDate },
    });

    const totalIncome = transactions
      .filter((t) => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);

    const totalExpenses = transactions
      .filter((t) => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);

    const netBalance = totalIncome - totalExpenses;

    // Category breakdown (expenses only)
    const categoryBreakdown = {};
    transactions
      .filter((t) => t.type === 'expense')
      .forEach((t) => {
        categoryBreakdown[t.category] = (categoryBreakdown[t.category] || 0) + t.amount;
      });

    // Budget vs spent
    const budgets = await Budget.find({ month: targetMonth });
    const budgetStatus = budgets.map((b) => {
      const spent = categoryBreakdown[b.category] || 0;
      const percentage = b.limit > 0 ? Math.round((spent / b.limit) * 100) : 0;
      return {
        category: b.category,
        limit: b.limit,
        spent,
        percentage,
        status:
          percentage >= 100 ? 'exceeded' : percentage >= 80 ? 'warning' : 'ok',
      };
    });

    // Monthly trend (last 6 months)
    const trend = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(year, mon - 1 - i, 1);
      const mStart = new Date(d.getFullYear(), d.getMonth(), 1);
      const mEnd = new Date(d.getFullYear(), d.getMonth() + 1, 0, 23, 59, 59, 999);
      const mLabel = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;

      const mTx = await Expense.find({ date: { $gte: mStart, $lte: mEnd } });
      trend.push({
        month: mLabel,
        income: mTx.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0),
        expenses: mTx.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0),
      });
    }

    res.json({
      success: true,
      data: {
        month: targetMonth,
        totalIncome,
        totalExpenses,
        netBalance,
        categoryBreakdown,
        budgetStatus,
        trend,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { getSummary };
