const express = require('express');
const router = express.Router();
const Expense = require('../models/Expense');
const Group = require('../models/Group');

// POST /expenses — Add an expense
router.post('/', async (req, res) => {
  try {
    const { groupId, amount, paidBy, participants, description, splitType, customSplits, date } = req.body;

    if (!groupId || !amount || !paidBy || !participants || !description) {
      return res.status(400).json({ success: false, message: 'Missing required fields' });
    }

    const group = await Group.findById(groupId);
    if (!group) return res.status(404).json({ success: false, message: 'Group not found' });

    const expenseData = {
      groupId,
      amount: parseFloat(amount),
      paidBy,
      participants,
      description,
      splitType: splitType || 'equal',
      date: date || new Date(),
    };

    if (splitType === 'custom' && customSplits) {
      expenseData.customSplits = new Map(Object.entries(customSplits).map(([k, v]) => [k, parseFloat(v)]));
    }

    const expense = new Expense(expenseData);
    await expense.save();

    // Add expense reference to group
    group.expenses.push(expense._id);
    await group.save();

    res.status(201).json({ success: true, data: expense });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /expenses?groupId=xxx — List expenses for a group
router.get('/', async (req, res) => {
  try {
    const { groupId } = req.query;
    const filter = groupId ? { groupId } : {};
    const expenses = await Expense.find(filter).sort({ date: -1 });
    res.json({ success: true, data: expenses });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// DELETE /expenses/:id
router.delete('/:id', async (req, res) => {
  try {
    const expense = await Expense.findById(req.params.id);
    if (!expense) return res.status(404).json({ success: false, message: 'Expense not found' });

    // Remove from group
    await Group.findByIdAndUpdate(expense.groupId, { $pull: { expenses: expense._id } });
    await Expense.findByIdAndDelete(req.params.id);

    res.json({ success: true, message: 'Expense deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
