import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../cart/CartContext';
import { createOrder } from '../api';

export default function CartPage() {
  const { items, remove, total, clear } = useCart();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  async function submit() {
    setError('');
    try {
      const res = await createOrder({
        customerName: name,
        phone,
        address,
        items: items.map((i) => ({ flowerId: i.flower.id, quantity: i.quantity })),
      });
      clear();
      navigate(`/track/${res.trackingCode}`);
    } catch (e: any) {
      setError(e.message);
    }
  }

  if (items.length === 0) return <p>Корзина пуста</p>;

  return (
    <div>
      <h1>Корзина</h1>
      {items.map((i) => (
        <div className="row" key={i.flower.id}>
          <span>{i.flower.emoji} {i.flower.name} × {i.quantity}</span>
          <span>{i.flower.price * i.quantity} ₽</span>
          <button className="secondary" onClick={() => remove(i.flower.id)}>Удалить</button>
        </div>
      ))}
      <p className="total">Итого: {total} ₽</p>

      <h2>Оформление заказа</h2>
      <input placeholder="Имя" value={name} onChange={(e) => setName(e.target.value)} />
      <input placeholder="Телефон" value={phone} onChange={(e) => setPhone(e.target.value)} />
      <input placeholder="Адрес" value={address} onChange={(e) => setAddress(e.target.value)} />
      {error && <p className="error">{error}</p>}
      <button onClick={submit}>Оформить заказ</button>
    </div>
  );
}