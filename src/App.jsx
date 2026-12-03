import { BrowserRouter, Routes, Route } from 'react-router-dom';

import AppLayout from './components/layout/AppLayout';

import LoginPage from './features/auth/Pages/LoginPage';
import ProtectedRoute from './features/auth/Components/ProtectedRoute';
import PublicRoute from './features/auth/Components/PublicRoute';

import DashboardPage from './features/dashboard/Pages/DashboardPage';
import AccountsPage from './features/accounts/Pages/AccountsPage';
import ProductsPage from './features/products/Pages/ProductsPage';
import ServicesPage from './features/services/pages/ServicesPage';
import PurchaseInvoicesPage from './features/purchaseInvoices/pages/PurchaseInvoicesPage';

function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* Public Routes */}
        <Route element={<PublicRoute />}>
          <Route path="/login" element={<LoginPage />} />
        </Route>

        {/* Protected Routes */}
        <Route element={<ProtectedRoute />}>
          <Route element={<AppLayout />}>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/accounts" element={<AccountsPage />} />
            <Route path="/products" element={<ProductsPage />} />
            <Route path="/services" element={<ServicesPage />} />
            <Route path="/purchase-invoices" element={<PurchaseInvoicesPage />} />
          </Route>
        </Route>

      </Routes>
    </BrowserRouter>
  );
}

export default App;