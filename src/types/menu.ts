export type Locale = 'ar' | 'en';

export type LocalizedText = {
  ar: string;
  en: string;
};

export type MenuTag = 'bestseller' | 'top-rated' | 'signature' | 'seasonal' | 'hot' | 'iced' | 'caffeine-free';

export type AllergenId = 'dairy' | 'gluten' | 'eggs' | 'nuts' | 'soy';

export type CategoryId = 'picks' | 'cold' | 'hot' | 'cakes' | 'sweet-bar' | 'boxes';

export interface MenuCategory {
  id: CategoryId;
  label: LocalizedText;
  subtitle: LocalizedText;
  icon: 'sparkles' | 'snowflake' | 'coffee' | 'cake' | 'cookie' | 'package';
}

export interface OptionChoice {
  id: string;
  label: LocalizedText;
  priceDelta: number;
  caloriesDelta?: number;
  popular?: boolean;
}

export interface OptionGroup {
  id: string;
  label: LocalizedText;
  required: boolean;
  type: 'single' | 'multiple';
  defaultChoiceId?: string;
  choices: OptionChoice[];
}

export interface MenuItem {
  id: string;
  categoryId: CategoryId;
  name: LocalizedText;
  description: LocalizedText;
  /** Verified in-store SAR price, Keeta price (noted in priceNote), or null when confirmed at counter. */
  price: number | null;
  priceNote?: LocalizedText;
  calories?: number;
  caffeineMg?: number;
  image?: string;
  /** Displays subtle Brewd branded parchment-paper accent (for cakes & sweet bar). */
  isDessert?: boolean;
  tags: MenuTag[];
  rankBadge?: LocalizedText;
  allergens?: AllergenId[];
  tastingNotes?: LocalizedText;
  optionGroups?: OptionGroup[];
  featured?: boolean;
  source: 'in-store-menu' | 'keeta' | 'seasonal';
}

export interface SelectedOption {
  groupId: string;
  groupLabel: LocalizedText;
  choiceId: string;
  choiceLabel: LocalizedText;
  priceDelta: number;
}

export interface CartItem {
  cartKey: string;
  item: MenuItem;
  quantity: number;
  selectedOptions: SelectedOption[];
  note: string;
  unitPrice: number | null;
}

export interface CustomerReview {
  id: string;
  author: string;
  role: LocalizedText;
  rating: number;
  dateLabel: LocalizedText;
  quote: LocalizedText;
}

export interface ScheduleRow {
  days: LocalizedText;
  hours: LocalizedText;
  dayIndices: number[];
}

export type OrderMode = 'dine-in' | 'pickup';
