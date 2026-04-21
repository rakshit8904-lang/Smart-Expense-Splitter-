/**
 * Seed script — run with: node seed.js
 * Creates a sample group with expenses for testing.
 */
require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./config/database');
const Group = require('./models/Group');
const Expense = require('./models/Expense');

const seed = async () => {
  await connectDB();

  // Clean up
  await Group.deleteMany({});
  await Expense.deleteMany({});
  console.log('🗑️  Cleared existing data');

  // Create group
  const group = await Group.create({
    name: 'Goa Trip 2024',
    members: ['Alice', 'Bob', 'Charlie', 'Diana'],
  });
  console.log(`✅ Group created: ${group.name}`);

  // Expenses
  const expensesData = [
    { description: 'Pizza dinner at Baga', amount: 1200, paidBy: 'Alice', participants: ['Alice', 'Bob', 'Charlie', 'Diana'] },
    { description: 'Uber to airport', amount: 800, paidBy: 'Bob', participants: ['Alice', 'Bob'] },
    { description: 'Hotel booking Airbnb', amount: 5000, paidBy: 'Charlie', participants: ['Alice', 'Bob', 'Charlie', 'Diana'] },
    { description: 'Bus to Calangute beach', amount: 200, paidBy: 'Diana', participants: ['Alice', 'Bob', 'Charlie', 'Diana'] },
    { description: 'Netflix subscription', amount: 500, paidBy: 'Alice', participants: ['Alice', 'Bob', 'Charlie'] },
    { description: 'Burger at Tito\'s', amount: 960, paidBy: 'Bob', participants: ['Bob', 'Charlie', 'Diana'] },
    { description: 'Coffee at Café Bodega', amount: 480, paidBy: 'Charlie', participants: ['Alice', 'Charlie'] },
    { description: 'Water and electricity bill', amount: 600, paidBy: 'Diana', participants: ['Alice', 'Bob', 'Charlie', 'Diana'] },
  ];

  const savedExpenses = [];
  for (const data of expensesData) {
    const exp = await Expense.create({ ...data, groupId: group._id });
    savedExpenses.push(exp._id);
    console.log(`  💸 ${data.description}: ₹${data.amount}`);
  }

  group.expenses = savedExpenses;
  await group.save();

  console.log('\n🎉 Seed complete! Start the server and open the app.');
  process.exit(0);
};

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
