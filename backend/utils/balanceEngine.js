/**
 * Compute per-member balance = totalPaid - totalShare
 * Then optimize settlements with a greedy algorithm.
 */

const computeBalances = (expenses) => {
  const paid = {};   // how much each person paid
  const owed = {};   // how much each person owes in total

  for (const expense of expenses) {
    const { amount, paidBy, participants, splitType, customSplits } = expense;

    // Track what paidBy paid
    paid[paidBy] = (paid[paidBy] || 0) + amount;

    // Calculate each participant's share
    if (splitType === 'custom' && customSplits && customSplits.size > 0) {
      for (const [person, share] of customSplits.entries()) {
        owed[person] = (owed[person] || 0) + share;
      }
    } else {
      // Equal split
      const share = amount / participants.length;
      for (const person of participants) {
        owed[person] = (owed[person] || 0) + share;
      }
    }
  }

  // Gather all people
  const allPeople = new Set([...Object.keys(paid), ...Object.keys(owed)]);
  const balances = {};
  for (const person of allPeople) {
    balances[person] = parseFloat(((paid[person] || 0) - (owed[person] || 0)).toFixed(2));
  }

  return balances;
};

/**
 * Greedy settlement optimizer.
 * Returns minimal list of transactions to settle all debts.
 */
const optimizeSettlements = (balances) => {
  const creditors = []; // positive balance (owed money)
  const debtors = [];   // negative balance (owes money)

  for (const [person, balance] of Object.entries(balances)) {
    if (balance > 0.01) creditors.push({ person, amount: balance });
    else if (balance < -0.01) debtors.push({ person, amount: -balance });
  }

  // Sort descending for greedy
  creditors.sort((a, b) => b.amount - a.amount);
  debtors.sort((a, b) => b.amount - a.amount);

  const transactions = [];
  let i = 0, j = 0;

  while (i < creditors.length && j < debtors.length) {
    const credit = creditors[i];
    const debt = debtors[j];
    const settle = Math.min(credit.amount, debt.amount);

    transactions.push({
      from: debt.person,
      to: credit.person,
      amount: parseFloat(settle.toFixed(2)),
    });

    credit.amount -= settle;
    debt.amount -= settle;

    if (credit.amount < 0.01) i++;
    if (debt.amount < 0.01) j++;
  }

  return transactions;
};

/**
 * Category spending summary
 */
const categorySummary = (expenses) => {
  const summary = {};
  for (const expense of expenses) {
    const cat = expense.category || 'others';
    summary[cat] = (summary[cat] || 0) + expense.amount;
  }
  // Round values
  for (const key of Object.keys(summary)) {
    summary[key] = parseFloat(summary[key].toFixed(2));
  }
  return summary;
};

/**
 * Per-member spending summary (how much each person paid)
 */
const memberSpending = (expenses) => {
  const summary = {};
  for (const expense of expenses) {
    const payer = expense.paidBy;
    summary[payer] = (summary[payer] || 0) + expense.amount;
  }
  for (const key of Object.keys(summary)) {
    summary[key] = parseFloat(summary[key].toFixed(2));
  }
  return summary;
};

/**
 * Spending insights (bonus)
 */
const generateInsights = (expenses, balances) => {
  const insights = [];

  if (!expenses.length) return insights;

  // Category with highest spend
  const catSum = categorySummary(expenses);
  const topCat = Object.entries(catSum).sort((a, b) => b[1] - a[1])[0];
  if (topCat) {
    insights.push(`🍽️ Most spent on <strong>${topCat[0]}</strong> — ₹${topCat[1].toFixed(2)}`);
  }

  // Top spender (by payment)
  const memSpend = memberSpending(expenses);
  const topSpender = Object.entries(memSpend).sort((a, b) => b[1] - a[1])[0];
  if (topSpender) {
    insights.push(`🏆 Top payer is <strong>${topSpender[0]}</strong> — paid ₹${topSpender[1].toFixed(2)} total`);
  }

  // Total expenses
  const total = expenses.reduce((sum, e) => sum + e.amount, 0);
  insights.push(`💰 Total group spend: <strong>₹${total.toFixed(2)}</strong> across ${expenses.length} expense${expenses.length !== 1 ? 's' : ''}`);

  // Biggest ower
  const biggestOwer = Object.entries(balances).sort((a, b) => a[1] - b[1])[0];
  if (biggestOwer && biggestOwer[1] < -0.01) {
    insights.push(`⚠️ <strong>${biggestOwer[0]}</strong> owes the most — ₹${Math.abs(biggestOwer[1]).toFixed(2)}`);
  }

  return insights;
};

module.exports = { computeBalances, optimizeSettlements, categorySummary, memberSpending, generateInsights };
