import React from 'react';

export default function StatCard({ label, value, sub, accent, icon }) {
  return (
    <div className={`card p-5 ${accent ? 'bg-ink text-white border-ink' : ''}`}>
      <div className="flex items-start justify-between">
        <div>
          <p className={`text-xs font-display font-semibold uppercase tracking-wider mb-1 ${accent ? 'text-white/50' : 'text-gray-400'}`}>
            {label}
          </p>
          <p className={`font-display font-bold text-2xl ${accent ? 'text-white' : 'text-ink'}`}>
            {value}
          </p>
          {sub && (
            <p className={`text-xs font-body mt-1 ${accent ? 'text-white/40' : 'text-gray-400'}`}>{sub}</p>
          )}
        </div>
        {icon && (
          <span className={`text-2xl ${accent ? 'opacity-80' : ''}`}>{icon}</span>
        )}
      </div>
    </div>
  );
}
