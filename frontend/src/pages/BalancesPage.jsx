import React from 'react';
import { useApp } from '../context/AppContext';
import EmptyState from '../components/EmptyState';

export default function BalancesPage() {
  const { selectedGroup, balanceData, loading } = useApp();

  if (!selectedGroup) {
    return (
      <EmptyState
        icon="⚖️"
        title="No group selected"
        subtitle="Select a group to see who owes whom."
      />
    );
  }

  if (loading.balances) {
    return (
      <div className="flex justify-center py-20">
        <div className="w-8 h-8 border-2 border-sage border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!balanceData || balanceData.expenseCount === 0) {
    return (
      <EmptyState
        icon="⚖️"
        title="All settled up!"
        subtitle="No expenses found. Add some expenses to calculate balances."
      />
    );
  }

  const { balances, settlements } = balanceData;

  const positiveBalances = Object.entries(balances).filter(([, v]) => v > 0.01).sort((a, b) => b[1] - a[1]);
  const negativeBalances = Object.entries(balances).filter(([, v]) => v < -0.01).sort((a, b) => a[1] - b[1]);
  const settledBalances  = Object.entries(balances).filter(([, v]) => Math.abs(v) <= 0.01);

  return (
    <div className="space-y-6 stagger">
      {/* Header */}
      <div>
        <h2 className="font-display font-bold text-ink text-xl">{selectedGroup.name}</h2>
        <p className="text-gray-400 text-sm font-body">Balance summary · {balanceData.expenseCount} expenses</p>
      </div>

      {/* Balance cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Gets back */}
        <div className="card p-5">
          <div className="flex items-center gap-2 mb-3">
            <span className="w-2.5 h-2.5 rounded-full bg-sage" />
            <p className="font-display font-bold text-sm text-sage-dark uppercase tracking-wide">Gets Back</p>
          </div>
          {positiveBalances.length === 0 ? (
            <p className="text-sm text-gray-400 font-body">None</p>
          ) : (
            <div className="space-y-3">
              {positiveBalances.map(([person, bal]) => (
                <div key={person} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-full bg-sage-pale flex items-center justify-center text-sage-dark text-xs font-display font-bold">
                      {person[0].toUpperCase()}
                    </div>
                    <span className="font-body text-sm text-ink">{person}</span>
                  </div>
                  <span className="font-mono font-bold text-sage-dark">+₹{bal.toFixed(2)}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Owes */}
        <div className="card p-5">
          <div className="flex items-center gap-2 mb-3">
            <span className="w-2.5 h-2.5 rounded-full bg-coral" />
            <p className="font-display font-bold text-sm text-coral uppercase tracking-wide">Owes</p>
          </div>
          {negativeBalances.length === 0 ? (
            <p className="text-sm text-gray-400 font-body">None</p>
          ) : (
            <div className="space-y-3">
              {negativeBalances.map(([person, bal]) => (
                <div key={person} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-full bg-coral-pale flex items-center justify-center text-coral text-xs font-display font-bold">
                      {person[0].toUpperCase()}
                    </div>
                    <span className="font-body text-sm text-ink">{person}</span>
                  </div>
                  <span className="font-mono font-bold text-coral">₹{Math.abs(bal).toFixed(2)}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Settled */}
        <div className="card p-5">
          <div className="flex items-center gap-2 mb-3">
            <span className="w-2.5 h-2.5 rounded-full bg-gray-300" />
            <p className="font-display font-bold text-sm text-gray-400 uppercase tracking-wide">Settled</p>
          </div>
          {settledBalances.length === 0 ? (
            <p className="text-sm text-gray-400 font-body">None yet</p>
          ) : (
            <div className="space-y-3">
              {settledBalances.map(([person]) => (
                <div key={person} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-full bg-slate-cool flex items-center justify-center text-gray-400 text-xs font-display font-bold">
                      {person[0].toUpperCase()}
                    </div>
                    <span className="font-body text-sm text-gray-400">{person}</span>
                  </div>
                  <span className="font-mono text-xs text-gray-300">✓ even</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Optimized settlements */}
      <div className="card p-5">
        <div className="flex items-center gap-3 mb-4">
          <h3 className="font-display font-bold text-ink text-base">Optimized Settlements</h3>
          <span className="badge bg-ink text-white">{settlements.length} transaction{settlements.length !== 1 ? 's' : ''}</span>
        </div>

        {settlements.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-3xl mb-2">🎉</p>
            <p className="font-display font-bold text-ink">All settled up!</p>
            <p className="text-sm text-gray-400 font-body mt-1">Everyone's balance is zero.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {settlements.map((s, i) => (
              <div key={i} className="flex items-center gap-3 p-4 bg-slate-cool rounded-xl border border-slate-border">
                {/* From */}
                <div className="flex items-center gap-2 flex-1 min-w-0">
                  <div className="w-8 h-8 rounded-full bg-coral-pale flex items-center justify-center text-coral text-xs font-display font-bold flex-shrink-0">
                    {s.from[0].toUpperCase()}
                  </div>
                  <span className="font-display font-semibold text-sm text-ink truncate">{s.from}</span>
                </div>

                {/* Arrow + amount */}
                <div className="flex flex-col items-center gap-1 flex-shrink-0">
                  <span className="font-mono font-bold text-ink text-sm">₹{s.amount.toFixed(2)}</span>
                  <div className="flex items-center gap-1 text-gray-300">
                    <div className="w-12 h-px bg-gray-200" />
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><polyline points="9 18 15 12 9 6"/></svg>
                  </div>
                  <span className="text-xs text-gray-400 font-body">pays</span>
                </div>

                {/* To */}
                <div className="flex items-center gap-2 flex-1 min-w-0 justify-end">
                  <span className="font-display font-semibold text-sm text-ink truncate text-right">{s.to}</span>
                  <div className="w-8 h-8 rounded-full bg-sage-pale flex items-center justify-center text-sage-dark text-xs font-display font-bold flex-shrink-0">
                    {s.to[0].toUpperCase()}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {settlements.length > 0 && (
          <p className="text-xs text-gray-400 font-body mt-4 text-center">
            ⚡ Greedy algorithm minimized transactions from potentially {Object.keys(balanceData.balances).length * 2}+ to {settlements.length}
          </p>
        )}
      </div>

      {/* Full balance table */}
      <div className="card p-5">
        <h3 className="font-display font-bold text-ink mb-4">Full Balance Table</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-border">
                <th className="text-left py-2 pr-4 font-display font-semibold text-xs text-gray-400 uppercase tracking-wider">Member</th>
                <th className="text-right py-2 pr-4 font-display font-semibold text-xs text-gray-400 uppercase tracking-wider">Total Paid</th>
                <th className="text-right py-2 pr-4 font-display font-semibold text-xs text-gray-400 uppercase tracking-wider">Total Share</th>
                <th className="text-right py-2 font-display font-semibold text-xs text-gray-400 uppercase tracking-wider">Balance</th>
              </tr>
            </thead>
            <tbody>
              {Object.entries(balances).map(([person, bal]) => {
                const paid = balanceData.memberBreakdown?.[person] || 0;
                const share = paid - bal;
                return (
                  <tr key={person} className="border-b border-slate-border/50 hover:bg-slate-cool/50 transition-colors">
                    <td className="py-3 pr-4">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-full bg-ink text-white text-xs flex items-center justify-center font-display font-bold">
                          {person[0].toUpperCase()}
                        </div>
                        <span className="font-body text-ink">{person}</span>
                      </div>
                    </td>
                    <td className="py-3 pr-4 text-right font-mono text-gray-600">₹{paid.toFixed(2)}</td>
                    <td className="py-3 pr-4 text-right font-mono text-gray-600">₹{share.toFixed(2)}</td>
                    <td className="py-3 text-right">
                      <span className={`font-mono font-bold ${
                        bal > 0.01 ? 'text-sage-dark' : bal < -0.01 ? 'text-coral' : 'text-gray-400'
                      }`}>
                        {bal > 0.01 ? '+' : ''}₹{bal.toFixed(2)}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
