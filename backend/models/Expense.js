const mongoose = require('mongoose');

const CATEGORIES = ['food', 'travel', 'rent', 'entertainment', 'utilities', 'others'];

const categorize = (description) => {
  const desc = description.toLowerCase();
  if (/pizza|burger|drink|coffee|lunch|dinner|breakfast|food|restaurant|cafe|meal|snack/.test(desc)) return 'food';
  if (/uber|taxi|bus|train|flight|cab|metro|transport|travel|trip|lyft|ola/.test(desc)) return 'travel';
  if (/rent|hotel|airbnb|accommodation|stay|hostel|lodge/.test(desc)) return 'rent';
  if (/movie|netflix|spotify|game|concert|show|entertainment|party|bar/.test(desc)) return 'entertainment';
  if (/electricity|water|internet|wifi|phone|bill|utility|gas/.test(desc)) return 'utilities';
  return 'others';
};

const ExpenseSchema = new mongoose.Schema({
  groupId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Group',
    required: [true, 'Group ID is required'],
  },
  amount: {
    type: Number,
    required: [true, 'Amount is required'],
    min: [0.01, 'Amount must be greater than 0'],
  },
  paidBy: {
    type: String,
    required: [true, 'Payer is required'],
    trim: true,
  },
  participants: {
    type: [String],
    required: true,
    validate: {
      validator: (arr) => arr.length > 0,
      message: 'At least one participant is required',
    },
  },
  description: {
    type: String,
    required: [true, 'Description is required'],
    trim: true,
  },
  category: {
    type: String,
    enum: CATEGORIES,
    default: 'others',
  },
  splitType: {
    type: String,
    enum: ['equal', 'custom'],
    default: 'equal',
  },
  customSplits: {
    type: Map,
    of: Number,
    default: {},
  },
  date: {
    type: Date,
    default: Date.now,
  },
});

// Auto-categorize before saving
ExpenseSchema.pre('save', function (next) {
  if (this.description) {
    this.category = categorize(this.description);
  }
  next();
});

module.exports = mongoose.model('Expense', ExpenseSchema);
