import { useState } from 'react';
import { getQueue, staffAction } from '../api';
import type { Order } from '../types';

const labels: Record<string, string> = {
  NEW: 'В очереди',
  ASSEMBLING: 'Собирается',
  DELIVERING: 'В пути',
  DELIVERED: 'Вручён',
  PAID: 'Оплачен',
  CANCELLED: 'Отменён',
};

export default function StaffPage() {
  const [token, setToken] = useState('staff-secret-token');
  const [queue, setQueue] = useState<Order[]>([]);
  const [error, setError] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<Record<number, string>>({});

  async function load() {
    setError('');
    try {
      setQueue(await getQueue(token));
    } catch (e: any) {
      setError(e.message);
    }
  }

  async function act(id: number, action: 'take' | 'deliver' | 'complete' | 'pay' | 'cancel') {
    setError('');
    try {
      await staffAction(id, action, token);
      await load();
    } catch (e: any) {
      setError(e.message);
    }
  }

  return (
    <div>
      <h1>Панель сотрудника</h1>
      <input value={token} onChange={(e) => setToken(e.target.value)} placeholder="Токен сотрудника" />
      <button onClick={load}>Обновить очередь</button>
      {error && <p className="error">{error}</p>}

      {queue.map((o) => (
        <div className="card" key={o.id} style={{ marginTop: 16 }}>
          <h3>Заказ #{o.id} — {labels[o.status] ?? o.status}</h3>
          <p>Клиент: {o.customerName}, {o.phone}</p>
          <p>Адрес: {o.address}</p>
          <p>Сумма: {o.totalAmount} ₽</p>
          <div style={{ display: 'flex', gap: 8, marginTop: 8, flexWrap: 'wrap' }}>
            {o.status === 'NEW' && <button onClick={() => act(o.id, 'take')}>Взять в работу</button>}
            {o.status === 'ASSEMBLING' && (
              <>
                <button onClick={() => act(o.id, 'deliver')}>Передать курьеру</button>
                <button className="secondary" onClick={() => act(o.id, 'cancel')}>Отменить</button>
              </>
            )}
            {o.status === 'DELIVERING' && (
              <>
                <button onClick={() => act(o.id, 'complete')}>Доставлено</button>
                <button className="secondary" onClick={() => act(o.id, 'cancel')}>Отмена</button>
              </>
            )}
            {o.status === 'DELIVERED' && (
              <>
                <select
                  value={paymentMethod[o.id] ?? 'cash'}
                  onChange={(e) => setPaymentMethod({ ...paymentMethod, [o.id]: e.target.value })}
                >
                  <option value="cash">Наличные</option>
                  <option value="card">Карта</option>
                </select>
                <button onClick={() => act(o.id, 'pay')}>Принять оплату</button>
              </>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}