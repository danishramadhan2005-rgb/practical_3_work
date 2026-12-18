import type { Flower, Order } from './types';

export async function getFlowers(): Promise<Flower[]> {
  const res = await fetch('/api/flowers');
  if (!res.ok) throw new Error('Не удалось загрузить каталог');
  return res.json();
}

export async function createOrder(data: {
  customerName: string;
  phone: string;
  address: string;
  items: { flowerId: number; quantity: number }[];
}) {
  const res = await fetch('/api/orders', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error ?? 'Ошибка оформления заказа');
  return json as { orderId: number; trackingCode: string; totalAmount: number };
}

export async function getOrder(code: string): Promise<Order> {
  const res = await fetch(`/api/orders/${code}`);
  const json = await res.json();
  if (!res.ok) throw new Error(json.error ?? 'Заказ не найден');
  return json;
}

export async function cancelOrder(code: string) {
  const res = await fetch(`/api/orders/${code}/cancel`, { method: 'POST' });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error ?? 'Ошибка отмены');
  return json;
}

export async function getQueue(token: string): Promise<Order[]> {
  const res = await fetch('/api/staff/queue', { headers: { 'X-Staff-Token': token } });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error ?? 'Ошибка загрузки очереди');
  return json;
}

export async function staffAction(
  id: number,
  action: 'take' | 'deliver' | 'complete' | 'pay' | 'cancel',
  token: string
) {
  const res = await fetch(`/api/staff/orders/${id}/${action}`, {
    method: 'POST',
    headers: { 'X-Staff-Token': token },
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error ?? 'Ошибка действия');
  return json;
}