const express = require('express');
const router = express.Router();
const Group = require('../models/Group');
const Expense = require('../models/Expense');

// POST /groups — Create a group
router.post('/', async (req, res) => {
  try {
    const { name, members } = req.body;
    if (!name || !members || !Array.isArray(members) || members.length === 0) {
      return res.status(400).json({ success: false, message: 'Name and members array are required' });
    }
    const group = new Group({ name, members });
    await group.save();
    res.status(201).json({ success: true, data: group });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /groups — List all groups
router.get('/', async (req, res) => {
  try {
    const groups = await Group.find().sort({ createdAt: -1 });
    res.json({ success: true, data: groups });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /groups/:id — Get single group
router.get('/:id', async (req, res) => {
  try {
    const group = await Group.findById(req.params.id).populate('expenses');
    if (!group) return res.status(404).json({ success: false, message: 'Group not found' });
    res.json({ success: true, data: group });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PATCH /groups/:id/members — Add/remove members
router.patch('/:id/members', async (req, res) => {
  try {
    const { action, member } = req.body;
    const group = await Group.findById(req.params.id);
    if (!group) return res.status(404).json({ success: false, message: 'Group not found' });

    if (action === 'add') {
      if (!group.members.includes(member)) group.members.push(member);
    } else if (action === 'remove') {
      group.members = group.members.filter((m) => m !== member);
    }

    await group.save();
    res.json({ success: true, data: group });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// DELETE /groups/:id
router.delete('/:id', async (req, res) => {
  try {
    const group = await Group.findById(req.params.id);
    if (!group) return res.status(404).json({ success: false, message: 'Group not found' });
    await Expense.deleteMany({ groupId: group._id });
    await Group.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Group and its expenses deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
