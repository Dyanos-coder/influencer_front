import Icon from '@/components/ui/AppIcon';

interface Category {
  id: string;
  name: string;
  icon: string;
  count: number;
}

interface CategoryFilterProps {
  categories: Category[];
  activeCategory: string;
  onCategoryChange: (categoryId: string) => void;
}

export default function CategoryFilter({ categories, activeCategory, onCategoryChange }: CategoryFilterProps) {
  return (
    <div className="flex flex-wrap gap-3">
      {categories.map((category) => (
        <button
          key={category.id}
          onClick={() => onCategoryChange(category.id)}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-body font-medium transition-all ${
            activeCategory === category.id
              ? 'bg-brand-accent text-brand-accent-foreground shadow-brand-lg'
              : 'bg-card text-text-primary border border-border hover:border-brand-accent hover:text-brand-accent'
          }`}
        >
          <Icon name={category.icon as any} size={18} variant={activeCategory === category.id ? 'solid' : 'outline'} />
          <span>{category.name}</span>
          <span className={`px-2 py-0.5 rounded-full text-xs ${
            activeCategory === category.id
              ? 'bg-white/20' :'bg-muted'
          }`}>
            {category.count}
          </span>
        </button>
      ))}
    </div>
  );
}