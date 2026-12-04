import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

interface Crumb {
  label: string;
  to?: string;
}

export function Breadcrumbs({ items }: { items: Crumb[] }) {
  return (
    <nav
      aria-label="Ruta de navegación"
      className="mb-6 flex flex-wrap items-center gap-1.5 text-xs text-[#6B5E62]"
    >
      {items.map((item, idx) => (
        <span key={item.label} className="inline-flex items-center gap-1.5">
          {idx > 0 && <ChevronRight className="h-3.5 w-3.5 text-[#a7989c]" />}
          {item.to ? (
            <Link to={item.to} className="hover:text-[#8B263E] hover:underline">
              {item.label}
            </Link>
          ) : (
            <span className="font-semibold text-[#1F1A1C]">{item.label}</span>
          )}
        </span>
      ))}
    </nav>
  );
}
