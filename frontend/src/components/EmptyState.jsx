import React from 'react';

export default function EmptyState({ icon, title, subtitle, action }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <div className="text-5xl mb-4">{icon}</div>
      <h3 className="font-display font-bold text-ink text-lg mb-1">{title}</h3>
      <p className="text-gray-400 text-sm font-body max-w-xs">{subtitle}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
