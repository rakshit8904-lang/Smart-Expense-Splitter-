import React, { useState } from 'react';
import toast from 'react-hot-toast';
import { useApp } from '../context/AppContext';
import { createExpense } from '../utils/api';

const CATEGORIES = ['food', 'travel', 'rent', 'entertainment', 'utilities', 'others'];
const CATEGORY_EMOJI = { food: '🍕', travel: '🚗', rent: '🏠', entertainment: '🎬', utilities: '💡', others: '📦' };

export default function AddExpenseModal({ onClose }) {
  const { selectedGroup, refreshGroupData } = useApp();
  const members = selectedGroup?.members || [];

  const [form, setForm] = useState({
    description: '',
    amount: '',
    paidBy: members[0] || '',
    participants: [...members],
    splitType: 'equal',
    date: new Date().toISOString().split('T')[0],
  });
  const [customSplits, setCustomSplits] = useState({});
  const [saving, setSaving] = useState(false);

  const set = (key, val) => setForm((f) => ({ ...f, [key]: val }));

  const toggleParticipant = (member) => {
    set('participants',
      form.participants.includes(member)
        ? form.participants.filter((m) => m !== member)
        : [...form.participants, member]
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.description || !form.amount || !form.paidBy || form.participants.length === 0) {
      return toast.error('Fill in all required fields');
    }
    const amt = parseFloat(form.amount);
    if (isNaN(amt) || amt <= 0) return toast.error('Enter a valid amount');

    if (form.splitType === 'custom') {
      const total = Object.values(customSplits).reduce((s, v) => s + parseFloat(v || 0), 0);
      if (Math.abs(total - amt) > 0.01) return toast.error(`Custom splits must sum to ₹${amt.toFixed(2)}`);
    }

    setSaving(true);
    try {
      await createExpense({
        groupId: selectedGroup._id,
        description: form.description,
        amount: amt,
        paidBy: form.paidBy,
        participants: form.participants,
        splitType: form.splitType,
        customSplits: form.splitType === 'custom' ? customSplits : undefined,
        date: form.date,
      });
      toast.success('Expense added!');
      refreshGroupData();
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add expense');
    } finally { setSaving(false); }
  };

  const equalShare = form.participants.length > 0 && form.amount
    ? (parseFloat(form.amount) / form.participants.length).toFixed(2)
    : '0.00';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="px-6 py-5 border-b border-slate-border flex items-center justify-between">
          <div>
            <h2 className="font-display font-bold text-ink text-lg">Add Expense</h2>
            <p className="text-xs text-gray-400 font-body mt-0.5">{selectedGroup?.name}</p>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl hover:bg-slate-cool transition-colors text-gray-400 hover:text-ink">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
          {/* Description */}
          <div>
            <label className="label">Description</label>
            <input
              className="input"
              placeholder="e.g. Pizza dinner, Uber to airport…"
              value={form.description}
              onChange={(e) => set('description', e.target.value)}
            />
            <p className="text-xs text-gray-400 mt-1 font-body">Category auto-detected from description</p>
          </div>

          {/* Amount + Date */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Amount (₹)</label>
              <input
                className="input font-mono"
                type="number" step="0.01" min="0.01"
                placeholder="0.00"
                value={form.amount}
                onChange={(e) => set('amount', e.target.value)}
              />
            </div>
            <div>
              <label className="label">Date</label>
              <input
                className="input"
                type="date"
                value={form.date}
                onChange={(e) => set('date', e.target.value)}
              />
            </div>
          </div>

          {/* Paid by */}
          <div>
            <label className="label">Paid by</label>
            <select
              className="input"
              value={form.paidBy}
              onChange={(e) => set('paidBy', e.target.value)}
            >
              {members.map((m) => <option key={m} value={m}>{m}</option>)}
            </select>
          </div>

          {/* Participants */}
          <div>
            <label className="label">Split between</label>
            <div className="flex flex-wrap gap-2 mt-1">
              {members.map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => toggleParticipant(m)}
                  className={`px-3 py-1.5 rounded-xl text-sm font-display font-medium transition-all duration-150
                    ${form.participants.includes(m)
                      ? 'bg-ink text-white shadow-sm'
                      : 'bg-slate-cool text-gray-500 hover:bg-slate-border'
                    }`}
                >
                  {m}
                </button>
              ))}
            </div>
            {form.splitType === 'equal' && form.participants.length > 0 && form.amount && (
              <p className="text-xs text-gray-400 mt-1.5 font-mono">
                ₹{equalShare} each ({form.participants.length} people)
              </p>
            )}
          </div>

          {/* Split type */}
          <div>
            <label className="label">Split type</label>
            <div className="flex gap-2">
              {['equal', 'custom'].map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => set('splitType', type)}
                  className={`flex-1 py-2 rounded-xl text-sm font-display font-semibold capitalize transition-all
                    ${form.splitType === type ? 'bg-ink text-white' : 'bg-slate-cool text-gray-500 hover:bg-slate-border'}`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>

          {/* Custom splits */}
          {form.splitType === 'custom' && (
            <div className="bg-slate-cool rounded-xl p-3 space-y-2">
              <p className="text-xs font-display font-semibold text-gray-500 uppercase tracking-wider">Custom amounts</p>
              {form.participants.map((m) => (
                <div key={m} className="flex items-center gap-3">
                  <span className="text-sm font-body text-ink w-24 truncate">{m}</span>
                  <input
                    className="input text-right font-mono"
                    type="number" step="0.01" min="0"
                    placeholder="0.00"
                    value={customSplits[m] || ''}
                    onChange={(e) => setCustomSplits((cs) => ({ ...cs, [m]: e.target.value }))}
                  />
                </div>
              ))}
              <div className="flex justify-between pt-1 border-t border-slate-border">
                <span className="text-xs text-gray-400 font-body">Sum</span>
                <span className={`text-xs font-mono font-semibold ${
                  Math.abs(Object.values(customSplits).reduce((s, v) => s + parseFloat(v || 0), 0) - parseFloat(form.amount || 0)) < 0.01
                    ? 'text-sage' : 'text-coral'
                }`}>
                  ₹{Object.values(customSplits).reduce((s, v) => s + parseFloat(v || 0), 0).toFixed(2)}
                  {' '}/ ₹{parseFloat(form.amount || 0).toFixed(2)}
                </span>
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-ghost flex-1">Cancel</button>
            <button type="submit" disabled={saving} className="btn-sage flex-1 disabled:opacity-50">
              {saving ? 'Adding…' : 'Add Expense'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
