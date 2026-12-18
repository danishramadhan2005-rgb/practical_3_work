import { Link, Route, Routes } from 'react-router-dom';
import CatalogPage from './pages/CatalogPage';
import CartPage from './pages/CartPage';
import TrackPage from './pages/TrackPage';
import StaffPage from './pages/StaffPage';
import { useCart } from './cart/CartContext';

export default function App() {
  const { items } = useCart();
  const count = items.reduce((s, i) => s + i.quantity, 0);

  return (
    <div className="container">
      <nav style={{ display: 'flex', gap: 16, marginBottom: 24 }}>
        <Link to="/">Каталог</Link>
        <Link to="/cart">Корзина ({count})</Link>
      </nav>
      <Routes>
        <Route path="/" element={<CatalogPage />} />
        <Route path="/cart" element={<CartPage />} />
        <Route path="/track/:code" element={<TrackPage />} />
        <Route path="/staff" element={<StaffPage />} />
      </Routes>
    </div>
  );
}