import type { MenuItem } from '@/types';

export const MENU_CATEGORIES: MenuItem['category'][] = [
  'breakfast',
  'shawarma',
  'fries',
  'ice-cream',
  'drinks',
  'burgers',
  'toasts'
];

const CATEGORY_LABELS: Record<MenuItem['category'], string> = {
  breakfast: 'Breakfast',
  shawarma: 'Shawarma',
  fries: 'Fries',
  'ice-cream': 'Ice cream',
  drinks: 'Drinks',
  burgers: 'Burgers',
  toasts: 'Toasts',
};

export function categoryLabel(c: MenuItem['category']): string {
  return CATEGORY_LABELS[c];
}
