import type { Category } from '../../types';

interface BadgeProps {
  category: Category;
  className?: string;
}

const categoryClassMap: Record<Category, string> = {
  'Coding': 'badge-coding',
  'Marketing': 'badge-marketing',
  'Content Writing': 'badge-content-writing',
  'Email': 'badge-email',
  'Resume': 'badge-resume',
  'SQL': 'badge-sql',
  'Design': 'badge-design',
  'Social Media': 'badge-social-media',
  'Productivity': 'badge-productivity',
  'Others': 'badge-others',
};

export function Badge({ category, className = '' }: BadgeProps) {
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${categoryClassMap[category]} ${className}`}>
      {category}
    </span>
  );
}
