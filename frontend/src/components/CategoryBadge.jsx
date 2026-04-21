import React from 'react';

const META = {
  food:          { emoji: '🍕', label: 'Food',          cls: 'tag-food' },
  travel:        { emoji: '🚗', label: 'Travel',        cls: 'tag-travel' },
  rent:          { emoji: '🏠', label: 'Rent',          cls: 'tag-rent' },
  entertainment: { emoji: '🎬', label: 'Entertainment', cls: 'tag-entertainment' },
  utilities:     { emoji: '💡', label: 'Utilities',     cls: 'tag-utilities' },
  others:        { emoji: '📦', label: 'Others',        cls: 'tag-others' },
};

export default function CategoryBadge({ category }) {
  const meta = META[category] || META.others;
  return (
    <span className={`badge ${meta.cls}`}>
      {meta.emoji} {meta.label}
    </span>
  );
}

export { META };
