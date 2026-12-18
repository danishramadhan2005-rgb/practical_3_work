import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { getOrder, cancelOrder } from '../api';
import type { Order } from '../types';

const labels: Record<string, string> = {
  NEW: 'В очереди',
  ASSEMBLING: 'Собирается',
  DELIVERING: 'В пути',
  DELIVERED: 'Вручён',
  PAID: 'Оплачен',
  CANCELLED: 'Отменён',
};

export default function TrackPage() {
  const { code } = useParams();
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState('');

  function load() {
    if (!code) return;
    getOrder(code).then(setOrder).catch((e) => setError(e.message));
  }

  useEffect(() => {
    load();
  }, [code]);

  async function cancel() {
    if (!code) return;
    try {
      await cancelOrder(code);
      load();
    } catch (e: any) {
      setError(e.message);
    }
  }

  if (error) return <p className="error">{error}</p>;
  if (!order) return <p>Загрузка...</p>;

  return (
    <div>
      <h1>Заказ {order.trackingCode}</h1>
      <p>Статус: <span className="badge">{labels[order.status] ?? order.status}</span></p>
      {order.status === 'NEW' && order.queuePosition && (
        <p>Ваш заказ №{order.queuePosition} в очереди</p>
      )}
      <p>Сумма: {order.totalAmount} ₽</p>
      <p>Получатель: {order.customerName}, {order.phone}</p>
      <p>Адрес: {order.address}</p>
      {order.status === 'NEW' && (
        <button className="secondary" onClick={cancel}>Отменить заказ</button>
      )}
      <h2>Состав</h2>
      {order.items.map((i) => (
        <div className="row" key={i.id}>
          <span>{i.flower.emoji} {i.flower.name} × {i.quantity}</span>
          <span>{i.priceAtOrder * i.quantity} ₽</span>
        </div>
      ))}
    </div>
  );
}