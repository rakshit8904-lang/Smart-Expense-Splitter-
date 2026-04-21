import React, { useMemo } from 'react';
import {
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Legend,
} from 'recharts';
import { useApp } from '../context/AppContext';
import StatCard from '../components/StatCard';
import EmptyState from '../components/EmptyState';

const COLORS = ['#4CAF78', '#F5A623', '#FF6B6B', '#6366F1', '#06B6D4', '#94A3B8'];

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-ink text-white text-xs rounded-xl px-3 py-2 shadow-lg font-body">
      {label && <p className="font-semibold mb-1">{label}</p>}
      {payload.map((p, i) => (
        <p key={i} style={{ color: p.color || '#fff' }}>
          {p.name}: ₹{Number(p.value).toFixed(2)}
        </p>
      ))}
    </div>
  );
};

export default function Dashboard() {
  const { selectedGroup, balanceData, loading } = useApp();

  const pieData = useMemo(() => {
    if (!balanceData?.categoryBreakdown) return [];
    return Object.entries(balanceData.categoryBreakdown).map(([name, value]) => ({ name, value }));
  }, [balanceData]);

  const barData = useMemo(() => {
    if (!balanceData?.memberBreakdown) return [];
    return Object.entries(balanceData.memberBreakdown).map(([name, paid]) => ({ name, paid }));
  }, [balanceData]);

  if (!selectedGroup) {
    return (
      <EmptyState
        icon="👈"
        title="Select a group"
        subtitle="Pick a group from the sidebar to view its dashboard and charts."
      />
    );
  }

  if (loading.balances) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-8 h-8 border-2 border-sage border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!balanceData || balanceData.expenseCount === 0) {
    return (
      <EmptyState
        icon="📊"
        title="No expenses yet"
        subtitle="Add your first expense to see charts and insights here."
      />
    );
  }

  const { balances, totalExpenses, expenseCount, insights } = balanceData;
  const topSpender = barData.reduce((a, b) => (a.paid > b.paid ? a : b), { paid: 0 });

  return (
    <div className="space-y-6 stagger">
      {/* Stat row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Spent" value={`₹${totalExpenses.toFixed(2)}`} icon="💰" accent />
        <StatCard label="Expenses" value={expenseCount} icon="🧾" />
        <StatCard label="Members" value={selectedGroup.members.length} icon="👥" />
        <StatCard
          label="Top Payer"
          value={topSpender.name || '—'}
          sub={topSpender.paid ? `₹${topSpender.paid.toFixed(2)}` : ''}
          icon="🏆"
        />
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pie chart */}
        <div className="card p-5">
          <h3 className="font-display font-bold text-ink mb-4">Spending by Category</h3>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={pieData} cx="50%" cy="50%" outerRadius={80} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`} labelLine={false}>
                {pieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
            </PieChart>
          </ResponsiveContainer>
          {/* Legend */}
          <div className="flex flex-wrap gap-2 mt-2 justify-center">
            {pieData.map((d, i) => (
              <span key={d.name} className="flex items-center gap-1.5 text-xs font-body text-gray-500">
                <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: COLORS[i % COLORS.length] }} />
                {d.name}
              </span>
            ))}
          </div>
        </div>

        {/* Bar chart */}
        <div className="card p-5">
          <h3 className="font-display font-bold text-ink mb-4">Who Paid How Much</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={barData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="name" tick={{ fontSize: 11, fontFamily: 'DM Sans' }} />
              <YAxis tick={{ fontSize: 11, fontFamily: 'JetBrains Mono' }} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="paid" name="Paid" fill="#4CAF78" radius={[6, 6, 0, 0]}>
                {barData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Balances summary */}
      <div className="card p-5">
        <h3 className="font-display font-bold text-ink mb-4">Member Balances</h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {Object.entries(balances).map(([person, bal]) => (
            <div key={person} className={`rounded-xl p-3 border ${
              bal > 0.01 ? 'bg-sage-pale border-sage/20' :
              bal < -0.01 ? 'bg-coral-pale border-coral/20' :
              'bg-slate-cool border-slate-border'
            }`}>
              <p className="font-display font-semibold text-ink text-sm truncate">{person}</p>
              <p className={`font-mono font-bold text-base mt-0.5 ${
                bal > 0.01 ? 'text-sage-dark' : bal < -0.01 ? 'text-coral' : 'text-gray-400'
              }`}>
                {bal > 0.01 ? '+' : ''}{bal.toFixed(2)}
              </p>
              <p className="text-xs text-gray-400 font-body">
                {bal > 0.01 ? 'gets back' : bal < -0.01 ? 'owes' : 'settled'}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Insights */}
      {insights && insights.length > 0 && (
        <div className="card p-5">
          <h3 className="font-display font-bold text-ink mb-3">💡 Insights</h3>
          <ul className="space-y-2">
            {insights.map((insight, i) => (
              <li key={i} className="flex items-start gap-2.5">
                <span className="w-1.5 h-1.5 rounded-full bg-sage mt-2 flex-shrink-0" />
                <p className="text-sm font-body text-gray-600" dangerouslySetInnerHTML={{ __html: insight }} />
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
