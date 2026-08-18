import { useEffect, useState } from 'react';
import { FileText, Heart, Layers, Clock } from 'lucide-react';

interface StatsCardsProps {
  totalPrompts: number;
  favoriteCount: number;
  categoriesCount: number;
  recentCount: number;
}

function AnimatedValue({ value }: { value: number }) {
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    let startTime: number;
    let animationFrame: number;
    const duration = 1000;

    const updateValue = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / duration, 1);
      
      const easeProgress = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
      
      setDisplayValue(Math.floor(easeProgress * value));

      if (progress < 1) {
        animationFrame = requestAnimationFrame(updateValue);
      } else {
        setDisplayValue(value);
      }
    };

    animationFrame = requestAnimationFrame(updateValue);

    return () => cancelAnimationFrame(animationFrame);
  }, [value]);

  return <>{displayValue}</>;
}

export function StatsCards({ totalPrompts, favoriteCount, categoriesCount, recentCount }: StatsCardsProps) {
  const stats = [
    {
      label: 'Total Prompts',
      value: totalPrompts,
      icon: FileText,
      iconColor: 'text-primary-500',
      gradient: 'from-primary-500 to-primary-600',
    },
    {
      label: 'Favorites',
      value: favoriteCount,
      icon: Heart,
      iconColor: 'text-rose-500',
      gradient: 'from-rose-500 to-rose-600',
    },
    {
      label: 'Categories',
      value: categoriesCount,
      icon: Layers,
      iconColor: 'text-amber-500',
      gradient: 'from-amber-500 to-amber-600',
    },
    {
      label: 'Recent',
      value: recentCount,
      icon: Clock,
      iconColor: 'text-emerald-500',
      gradient: 'from-emerald-500 to-emerald-600',
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {stats.map((stat, i) => {
        const Icon = stat.icon;
        return (
          <div key={i} className="stat-card relative overflow-hidden bg-white dark:bg-surface-900 border border-surface-200 dark:border-surface-700 rounded-xl shadow-sm p-6 flex flex-col">
            <div className={`absolute top-0 left-0 w-full h-1 bg-gradient-to-r ${stat.gradient}`} />
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm font-medium text-surface-500 dark:text-surface-400">
                {stat.label}
              </span>
              <div className={`p-2 rounded-lg bg-surface-100 dark:bg-surface-800 ${stat.iconColor}`}>
                <Icon size={20} />
              </div>
            </div>
            <div className="text-3xl font-bold text-surface-900 dark:text-white">
              <AnimatedValue value={stat.value} />
            </div>
          </div>
        );
      })}
    </div>
  );
}
