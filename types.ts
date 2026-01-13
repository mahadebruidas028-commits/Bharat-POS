
export enum BusinessMode {
  GROCERY = 'GROCERY',
  RESTAURANT = 'RESTAURANT',
  HYBRID = 'HYBRID'
}

export enum UserRole {
  ADMIN = 'ADMIN',
  STAFF = 'STAFF'
}

export enum PaymentMethod {
  CASH = 'CASH',
  UPI = 'UPI',
  CARD = 'CARD'
}

export const DEFAULT_UNITS = ['KG', 'PCS', 'LITRE', 'GM', 'PLATE', 'BOX', 'PKT'];

export interface ProductVariant {
  id: string;
  name: string;
  price: number;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  totalOrders: number;
  totalSpent: number;
  lastVisit: number;
}

export interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  mrp?: number;
  gstPercent: number;
  stock: number;
  unit: string;
  barcode?: string;
  expiryDate?: string;
  isVeg?: boolean;
  isAvailable: boolean;
  image?: string;
  type: BusinessMode;
  variants?: ProductVariant[];
}

export interface CartItem extends Product {
  quantity: number;
  selectedVariant?: ProductVariant;
}

export interface Order {
  id: string;
  items: CartItem[];
  totalAmount: number;
  gstAmount: number;
  discount: number;
  finalAmount: number;
  paymentMethod: PaymentMethod;
  timestamp: number;
  tableNumber?: string;
  isTakeaway?: boolean;
  orderType: BusinessMode;
  invoiceNumber: string;
  customer?: Customer;
}

export interface BusinessSettings {
  shopName: string;
  address: string;
  gstNumber: string;
  phone: string;
  isGstEnabled: boolean;
  language: 'EN' | 'BN';
  mode: BusinessMode;
  theme: 'LIGHT' | 'DARK';
  availableUnits: string[];
}
