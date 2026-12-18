import { useEffect, useState } from 'react';
import { getFlowers } from '../api';
import { useCart } from '../cart/CartContext';
import type { Flower } from '../types';

export default function CatalogPage() {
  const [flowers, setFlowers] = useState<Flower[]>([]);
  const [error, setError] = useState('');
  const { add } = useCart();

  useEffect(() => {
    getFlowers().then(setFlowers).catch((e) => setError(e.message));
  }, []);

  if (error) return <p className="error">{error}</p>;

  return (
    <div>
      <h1>Цветочная лавка</h1>
      <div className="cards">
        {flowers.map((f) => (
          <div className="card" key={f.id}>
            <h3>{f.emoji} {f.name}</h3>
            <p className="price">{f.price} ₽</p>
            <p>В наличии: {f.stock}</p>
            <button disabled={f.stock === 0} onClick={() => add(f)}>
              {f.stock === 0 ? 'Нет в наличии' : 'В корзину'}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}