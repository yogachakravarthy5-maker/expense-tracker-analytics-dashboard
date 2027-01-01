const Budget = require('../models/Budget');

// GET /api/budget
const getBudgets = async (req, res) => {
  try {
    const { month } = req.query;
    const filter = month ? { month } : {};
    const budgets = await Budget.find(filter).sort({ category: 1 });
    res.json({ success: true, data: budgets });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/budget  (upsert: create or update)
const setBudget = async (req, res) => {
  try {
    const { category, limit, month } = req.body;
    if (!category || !limit || !month) {
      return res
        .status(400)
        .json({ success: false, message: 'category, limit, and month are required' });
    }

    const budget = await Budget.findOneAndUpdate(
      { category, month },
      { limit },
      { new: true, upsert: true, runValidators: true }
    );
    res.status(200).json({ success: true, data: budget });
  } catch (err) {
    if (err.name === 'ValidationError') {
      const messages = Object.values(err.errors).map((e) => e.message);
      return res.status(400).json({ success: false, message: messages.join(', ') });
    }
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { getBudgets, setBudget };
