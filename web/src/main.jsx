import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import './styles/app.css';
import './styles/storefront.css';
import { AuthProvider, useAuth } from './lib/auth.jsx';
import { BASE } from './lib/env.js';
import { ToastProvider } from './ui/ui.jsx';
import Landing from './pages/Landing.jsx';
import Auth from './pages/Auth.jsx';
import Stores from './dashboard/Stores.jsx';
import DashboardLayout from './dashboard/Layout.jsx';
import Overview from './dashboard/Overview.jsx';
import { ProductEdit, ProductList } from './dashboard/Products.jsx';
import { OrderDetail, OrderList } from './dashboard/Orders.jsx';
import Pages from './dashboard/Pages.jsx';
import Settings from './dashboard/Settings.jsx';
import Builder from './builder/Builder.jsx';
import StorefrontLayout, { Checkout, Collection, ProductPage, StorePage, ThankYou } from './storefront/Storefront.jsx';

function Private({ children }) {
  const { user, ready } = useAuth();
  const loc = useLocation();
  if (!ready) return <div className="page-loader"><div className="spinner" /></div>;
  if (!user) return <Navigate to="/login" state={{ from: loc.pathname }} replace />;
  return children;
}
function PublicOnly({ children }) {
  const { user, ready } = useAuth();
  if (!ready) return null;
  return user ? <Navigate to="/app" replace /> : children;
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<PublicOnly><Auth mode="login" /></PublicOnly>} />
      <Route path="/register" element={<PublicOnly><Auth mode="register" /></PublicOnly>} />

      <Route path="/app" element={<Private><Stores /></Private>} />
      <Route path="/app/:storeId/builder/:pageId?" element={<Private><Builder /></Private>} />
      <Route path="/app/:storeId" element={<Private><DashboardLayout /></Private>}>
        <Route index element={<Overview />} />
        <Route path="products" element={<ProductList />} />
        <Route path="products/:productId" element={<ProductEdit />} />
        <Route path="orders" element={<OrderList />} />
        <Route path="orders/:orderId" element={<OrderDetail />} />
        <Route path="pages" element={<Pages />} />
        <Route path="settings" element={<Settings />} />
      </Route>

      <Route path="/s/:slug" element={<StorefrontLayout />}>
        <Route index element={<StorePage />} />
        <Route path="p/:pageSlug" element={<StorePage />} />
        <Route path="products" element={<Collection />} />
        <Route path="products/:productSlug" element={<ProductPage />} />
        <Route path="checkout" element={<Checkout />} />
        <Route path="thanks" element={<ThankYou />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter basename={BASE || '/'}>
      <AuthProvider>
        <ToastProvider><App /></ToastProvider>
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>,
);
