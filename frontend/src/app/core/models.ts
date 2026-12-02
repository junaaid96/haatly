/** API contracts mirroring the Spring Boot DTO records. */
export interface Page<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  description: string;
  icon: string;
  accent: string;
  productCount: number;
}

export interface Brand {
  id: number;
  name: string;
  slug: string;
  description: string;
}

export interface ProductSummary {
  id: number;
  name: string;
  slug: string;
  shortDescription: string;
  categoryName: string;
  categorySlug: string;
  brandName: string | null;
  price: number;
  compareAtPrice: number | null;
  imageUrl: string | null;
  ratingAvg: number;
  ratingCount: number;
  soldCount: number;
  stock: number;
  featured: boolean;
  defaultVariantId: number | null;
  tags: string[];
}

export interface Variant {
  id: number;
  sku: string;
  name: string;
  color: string | null;
  size: string | null;
  price: number;
  stock: number;
}

export interface PricePoint {
  at: string;
  price: number;
}

export interface ProductDetail {
  id: number;
  name: string;
  slug: string;
  shortDescription: string;
  description: string;
  category: Category;
  brand: Brand | null;
  price: number;
  compareAtPrice: number | null;
  ratingAvg: number;
  ratingCount: number;
  soldCount: number;
  tags: string[];
  seoTitle: string | null;
  seoDescription: string | null;
  active: boolean;
  featured: boolean;
  images: { id: number; url: string; alt: string }[];
  variants: Variant[];
  priceHistory: PricePoint[];
  lowest90d: number;
  highest90d: number;
  createdAt: string;
}

export interface Facets {
  categories: Category[];
  brands: Brand[];
  minPrice: number;
  maxPrice: number;
}

export interface Comparison {
  products: ProductSummary[];
  rows: { label: string; values: string[] }[];
}

export interface Review {
  id: number;
  rating: number;
  title: string | null;
  body: string;
  author: string;
  verified: boolean;
  createdAt: string;
}

export interface ReviewStats {
  average: number;
  count: number;
  histogram: Record<string, number>;
}

export interface ReviewInsights {
  summary: string;
  pros: string[];
  cons: string[];
  sentiment: 'positive' | 'mixed' | 'negative' | 'neutral';
  source: 'ai' | 'stats';
  generatedAt: string;
}

export type Role = 'CUSTOMER' | 'ADMIN';

export interface User {
  id: number;
  email: string;
  fullName: string;
  phone: string | null;
  role: Role;
  loyaltyPoints: number;
  enabled: boolean;
  createdAt: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface CartItem {
  id: number;
  variantId: number;
  productId: number;
  productName: string;
  productSlug: string;
  variantName: string;
  imageUrl: string | null;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
  stock: number;
}

export interface Cart {
  id: string;
  items: CartItem[];
  itemCount: number;
  subtotal: number;
}

export interface Address {
  id: number | null;
  label: string | null;
  fullName: string;
  phone: string;
  line1: string;
  line2: string | null;
  city: string;
  state: string | null;
  postalCode: string;
  country: string;
  isDefault: boolean;
}

export interface AddressRequest {
  label: string;
  fullName: string;
  phone: string;
  line1: string;
  line2: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  makeDefault: boolean;
}

export type ShippingMethod = 'STANDARD' | 'EXPRESS' | 'PICKUP';
export type PaymentMethod = 'CARD' | 'CASH_ON_DELIVERY';
export type OrderStatus =
  | 'PENDING'
  | 'PAID'
  | 'PROCESSING'
  | 'SHIPPED'
  | 'OUT_FOR_DELIVERY'
  | 'DELIVERED'
  | 'CANCELLED'
  | 'RETURN_REQUESTED'
  | 'REFUNDED';

export interface Quote {
  subtotal: number;
  discount: number;
  couponCode: string | null;
  couponMessage: string | null;
  shipping: number;
  tax: number;
  pointsRedeemed: number;
  pointsDiscount: number;
  availablePoints: number;
  total: number;
  pointsToEarn: number;
  itemCount: number;
}

export interface CheckoutRequest {
  addressId: number | null;
  address: AddressRequest | null;
  shippingMethod: ShippingMethod;
  couponCode: string | null;
  pointsToRedeem: number;
  paymentMethod: PaymentMethod;
  card: { number: string; expiry: string; cvc: string; holder: string } | null;
}

export interface OrderItem {
  productId: number;
  productName: string;
  productSlug: string;
  variantName: string;
  sku: string;
  imageUrl: string | null;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

export interface OrderEvent {
  status: OrderStatus;
  note: string;
  at: string;
}

export interface OrderSummary {
  orderNumber: string;
  status: OrderStatus;
  total: number;
  itemCount: number;
  firstImage: string | null;
  createdAt: string;
  customerEmail: string;
  customerName: string;
  paymentStatus: string;
}

export interface Order {
  orderNumber: string;
  status: OrderStatus;
  subtotal: number;
  discount: number;
  pointsDiscount: number;
  shipping: number;
  tax: number;
  total: number;
  couponCode: string | null;
  pointsRedeemed: number;
  pointsEarned: number;
  shippingMethod: ShippingMethod;
  shippingAddress: Address;
  paymentMethod: PaymentMethod;
  paymentStatus: string;
  paymentRef: string | null;
  cardLast4: string | null;
  trackingNumber: string | null;
  createdAt: string;
  items: OrderItem[];
  events: OrderEvent[];
  customerEmail: string;
  customerName: string;
  returnReason: string | null;
  canCancel: boolean;
  canReturn: boolean;
  nextStatuses: OrderStatus[];
}

export type AlertType = 'PRICE_DROP' | 'BACK_IN_STOCK';

export interface ProductAlert {
  id: number;
  type: AlertType;
  targetPrice: number | null;
  active: boolean;
  createdAt: string;
  triggeredAt: string | null;
  product: ProductSummary;
}

export interface AppNotification {
  id: number;
  type: string;
  title: string;
  message: string;
  link: string | null;
  read: boolean;
  createdAt: string;
}

export interface NotificationFeed {
  unread: number;
  items: AppNotification[];
}

export interface Loyalty {
  balance: number;
  tier: string;
  lifetimeEarned: number;
  nextTierAt: number;
  balanceValue: number;
  history: { points: number; reason: string; at: string }[];
}

export interface Coupon {
  id: number;
  code: string;
  description: string;
  type: 'PERCENT' | 'FIXED';
  value: number;
  minOrder: number;
  maxUses: number | null;
  usedCount: number;
  expiresAt: string | null;
  active: boolean;
}

export interface BundleItem {
  product: ProductSummary;
  forNeed: string;
}

export interface Bundle {
  need: string;
  budget: number;
  items: BundleItem[];
  total: number;
  remaining: number;
  unmatched: string[];
}

export interface ChatReply {
  conversationId: string;
  reply: string;
  products: ProductSummary[];
  bundle: Bundle | null;
  mode: 'ai' | 'offline';
}

export interface SmartSearchResult {
  mode: 'semantic' | 'keyword';
  interpretedQuery: string;
  maxPrice: number | null;
  products: ProductSummary[];
}

export interface AiStatus {
  chatProvider: string;
  chatModel: string;
  chatAvailable: boolean;
  embeddingProvider: string;
  embeddingModel: string;
  embeddingAvailable: boolean;
  indexedProducts: number;
}

export interface ProductCopy {
  shortDescription: string;
  description: string;
  seoTitle: string;
  seoDescription: string;
  tags: string[];
  source: 'ai' | 'template';
}

export interface VariantUpsert {
  id: number | null;
  sku: string;
  name: string;
  color: string | null;
  size: string | null;
  price: number;
  stock: number;
}

export interface ProductUpsert {
  name: string;
  slug: string | null;
  shortDescription: string;
  description: string;
  categoryId: number;
  brandId: number | null;
  compareAtPrice: number | null;
  featured: boolean;
  active: boolean;
  tags: string[];
  seoTitle: string;
  seoDescription: string;
  images: string[];
  variants: VariantUpsert[];
}

export interface Dashboard {
  kpis: {
    revenue30d: number;
    orders30d: number;
    avgOrderValue: number;
    customers: number;
    products: number;
    pendingOrders: number;
    lowStock: number;
    revenueChangePct: number;
  };
  sales: { day: string; revenue: number; orders: number }[];
  ordersByStatus: { name: string; value: number }[];
  revenueByCategory: { name: string; value: number }[];
  topProducts: { productId: number; name: string; units: number; revenue: number }[];
  lowStock: { productId: number; name: string; slug: string; stock: number }[];
  abandonedCarts: {
    count: number;
    value: number;
    recent: { cartId: string; customer: string; items: number; value: number; lastActivity: string }[];
  };
  recentOrders: OrderSummary[];
}

export interface Banner {
  id: number;
  title: string;
  subtitle: string;
  ctaLabel: string;
  ctaLink: string;
  accent: string;
  emoji: string;
  active: boolean;
  sortOrder: number;
}

export type BannerRequest = Omit<Banner, 'id'>;

export interface InventoryRow {
  variantId: number;
  productId: number;
  productName: string;
  productSlug: string;
  imageUrl: string | null;
  sku: string;
  variantName: string;
  price: number;
  stock: number;
}

export interface ProblemDetail {
  title?: string;
  detail?: string;
  status?: number;
  errors?: Record<string, string>;
}
