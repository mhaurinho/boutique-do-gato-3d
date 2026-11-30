export type CategoryId =
  | 'todos'
  | 'tecnologia'
  | 'racao-umida'
  | 'petiscos'
  | 'brinquedos'
  | 'higiene'
  | 'saude'
  | 'mobiliario'
  | 'combos';

export type Model3DType =
  | 'banana'
  | 'can'
  | 'scratcher'
  | 'fountain'
  | 'spray'
  | 'pouch'
  | 'puzzle'
  | 'litter'
  | 'litterwatch';

export interface Product {
  id: string;
  name: string;
  brand: string;
  category: Exclude<CategoryId, 'todos'>;
  categoryLabel: string;
  price: number;
  originalPrice?: number;
  discountPercent?: number;
  installments: string;
  description: string;
  highlights: string[];
  image: string;
  accentColor: string;
  badge?: string;
  isBlackWeek?: boolean;
  isNew?: boolean;
  model3D: Model3DType;
  variants?: string[];
  rating: number;
  reviewsCount: number;
  conciergeTags: string[];
}

export interface CartItem {
  product: Product;
  quantity: number;
  variant?: string;
}

export interface ConciergeProfile {
  id: string;
  title: string;
  subtitle: string;
  emoji: string;
  color: string;
  advice: string;
  productIds: string[];
}

export interface Review {
  id: string;
  author: string;
  city: string;
  rating: number;
  text: string;
  productTag: string;
  date: string;
}
