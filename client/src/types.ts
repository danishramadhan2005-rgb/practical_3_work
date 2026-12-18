export interface Flower {
  id: number;
  name: string;
  price: number;
  stock: number;
  emoji?: string;
}

export interface OrderItem {
  id: number;
  flowerId: number;
  quantity: number;
  priceAtOrder: number;
  flower: Flower;
}

export interface Order {
  id: number;
  trackingCode: string;
  status: string;
  totalAmount: number;
  customerName: string;
  phone: string;
  address: string;
  createdAt: string;
  items: OrderItem[];
  queuePosition?: number | null;
}

export interface CartItem {
  flower: Flower;
  quantity: number;
}