import React, { useState } from 'react';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import { useApp } from '../context/AppContext';
import { deleteExpense } from '../utils/api';
import AddExpenseModal from '../components/AddExpenseModal';
import CategoryBadge from '../components/CategoryBadge';
import EmptyState from '../components/EmptyState';

export default function ExpensesPage() {
  const { selectedGroup, expenses, setExpenses, refreshGroupData, loading } = useApp();
  const [showModal, setShowModal] = useState(false);
  const [filter, setFilter] = useState('all');

  const handleDelete = async (expense) => {
    if (!window.confirm('Delete this expense?')) return;
    try {
      await deleteExpense(expense._id);
      setExpenses((prev) => prev.filter((e) => e._id !== expense._id));
      refreshGroupData();
      toast.success('Expense deleted');
    } catch { toast.error('Failed to delete'); }
  };

  if (!selectedGroup) {
    return (
      <EmptyState
        icon="🧾"
        title="No group selected"
        subtitle="Select a group from the sidebar to view and add expenses."
      />
    );
  }

  const categories = ['all', ...new Set(expenses.map((e) => e.category))];

  const filtered = filter === 'all' ? expenses : expenses.filter((e) => e.category === filter);

  const totalFiltered = filtered.reduce((s, e) => s + e.amount, 0);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="font-display font-bold text-ink text-xl">{selectedGroup.name}</h2>
          <p className="text-gray-400 text-sm font-body">
            {expenses.length} expense{expenses.length !== 1 ? 's' : ''} · ₹{expenses.reduce((s, e) => s + e.amount, 0).toFixed(2)} total
          </p>
        </div>
        <button onClick={() => setShowModal(true)} className="btn-sage flex items-center gap-2">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          Add Expense
        </button>
      </div>

      {/* Filter pills */}
      {expenses.length > 0 && (
        <div className="flex gap-2 flex-wrap">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setFilter(cat)}
              className={`px-3 py-1.5 rounded-xl text-xs font-display font-semibold capitalize transition-all
                ${filter === cat ? 'bg-ink text-white' : 'bg-white text-gray-500 border border-slate-border hover:border-ink/30'}`}
            >
              {cat === 'all' ? `All (${expenses.length})` : cat}
            </button>
          ))}
          {filter !== 'all' && (
            <span className="ml-auto text-xs font-mono text-gray-400 self-center">
              ₹{totalFiltered.toFixed(2)} filtered
            </span>
          )}
        </div>
      )}

      {/* List */}
      {loading.expenses ? (
        <div className="flex justify-center py-20">
          <div className="w-8 h-8 border-2 border-sage border-t-transparent rounded-full animate-spin" />
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon="🧾"
          title={filter === 'all' ? 'No expenses yet' : `No ${filter} expenses`}
          subtitle={filter === 'all' ? 'Add your first expense to get started.' : 'Try a different category filter.'}
          action={filter === 'all' && (
            <button onClick={() => setShowModal(true)} className="btn-sage">Add First Expense</button>
          )}
        />
      ) : (
        <div className="space-y-2 stagger">
          {filtered.map((expense) => (
            <div key={expense._id} className="card p-4 flex items-start gap-4 hover:shadow-card-hover transition-all duration-200 group">
              {/* Category icon */}
              <div className="w-10 h-10 rounded-xl bg-slate-cool flex items-center justify-center text-lg flex-shrink-0">
                {{ food:'🍕', travel:'🚗', rent:'🏠', entertainment:'🎬', utilities:'💡', others:'📦' }[expense.category] || '📦'}
              </div>

              {/* Main info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2 flex-wrap">
                  <div>
                    <p className="font-display font-semibold text-ink text-sm">{expense.description}</p>
                    <p className="text-xs text-gray-400 font-body mt-0.5">
                      Paid by <span className="font-semibold text-ink">{expense.paidBy}</span>
                      {' · '}
                      {expense.participants.join(', ')}
                    </p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="font-mono font-bold text-ink">₹{expense.amount.toFixed(2)}</p>
                    <p className="text-xs text-gray-400 font-body">
                      {expense.date ? format(new Date(expense.date), 'dd MMM yyyy') : ''}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 mt-2 flex-wrap">
                  <CategoryBadge category={expense.category} />
                  <span className="badge bg-slate-cool text-gray-500">
                    {expense.splitType === 'custom' ? '⚖️ custom' : `÷${expense.participants.length}`}
                  </span>
                </div>
              </div>

              {/* Delete */}
              <button
                onClick={() => handleDelete(expense)}
                className="opacity-0 group-hover:opacity-100 p-2 rounded-xl text-gray-300 hover:text-coral hover:bg-coral-pale transition-all flex-shrink-0"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                  <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4h6v2"/>
                </svg>
              </button>
            </div>
          ))}
        </div>
      )}

      {showModal && <AddExpenseModal onClose={() => setShowModal(false)} />}
    </div>
  );
}
