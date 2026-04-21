const express = require('express');
const router = express.Router();
const Expense = require('../models/Expense');
const { computeBalances, optimizeSettlements, categorySummary, memberSpending, generateInsights } = require('../utils/balanceEngine');

// GET /balances?groupId=xxx
router.get('/', async (req, res) => {
  try {
    const { groupId } = req.query;
    if (!groupId) return res.status(400).json({ success: false, message: 'groupId query param required' });

    const expenses = await Expense.find({ groupId });

    const balances = computeBalances(expenses);
    const settlements = optimizeSettlements(balances);
    const categoryBreakdown = categorySummary(expenses);
    const memberBreakdown = memberSpending(expenses);
    const insights = generateInsights(expenses, balances);
    const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);

    res.json({
      success: true,
      data: {
        balances,
        settlements,
        categoryBreakdown,
        memberBreakdown,
        insights,
        totalExpenses: parseFloat(totalExpenses.toFixed(2)),
        expenseCount: expenses.length,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
