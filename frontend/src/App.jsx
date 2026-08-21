import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

// Providers
import { LanguageProvider } from './context/LanguageContext';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { NotificationProvider } from './context/NotificationContext';

// Common Components
import { Navbar } from './components/common/Navbar';
import { Footer } from './components/common/Footer';
import { ProtectedRoute } from './components/routing/ProtectedRoute';
import { RoleRoute } from './components/routing/RoleRoute';

// Public Pages
import { HomePage } from './pages/public/HomePage';
import { ProductsPage } from './pages/public/ProductsPage';
import { ProductDetailPage } from './pages/public/ProductDetailPage';
import { ProducerProfilePage } from './pages/public/ProducerProfilePage';
import { AboutPage } from './pages/public/AboutPage';
import { HowItWorksPage } from './pages/public/HowItWorksPage';
import { LoginPage } from './pages/public/LoginPage';
import { RegisterPage } from './pages/public/RegisterPage';
import { UnauthorizedPage } from './pages/public/UnauthorizedPage';
import { NotFoundPage } from './pages/public/NotFoundPage';

// Buyer Pages
import { BuyerDashboard } from './pages/buyer/BuyerDashboard';
import { BuyerOrdersPage } from './pages/buyer/BuyerOrdersPage';
import { OrderTrackingPage } from './pages/buyer/OrderTrackingPage';
import { CartPage } from './pages/buyer/CartPage';
import { CheckoutPage } from './pages/buyer/CheckoutPage';

// Producer Pages
import { ProducerDashboard } from './pages/producer/ProducerDashboard';
import { ProducerProductsPage } from './pages/producer/ProducerProductsPage';
import { AddProductPage } from './pages/producer/AddProductPage';
import { EditProductPage } from './pages/producer/EditProductPage';
import { ProducerInventoryPage } from './pages/producer/ProducerInventoryPage';
import { ProducerOrdersPage } from './pages/producer/ProducerOrdersPage';
import { ProducerSettlementsPage } from './pages/producer/ProducerSettlementsPage';

// Admin Pages
import { AdminDashboard } from './pages/admin/AdminDashboard';
import { ProducerVerificationPage } from './pages/admin/ProducerVerificationPage';
import { UserManagementPage } from './pages/admin/UserManagementPage';
import { AdminProductsPage } from './pages/admin/AdminProductsPage';
import { AdminOrdersPage } from './pages/admin/AdminOrdersPage';
import { DisputeManagementPage } from './pages/admin/DisputeManagementPage';
import { CommissionManagementPage } from './pages/admin/CommissionManagementPage';
import { ReportsAnalyticsPage } from './pages/admin/ReportsAnalyticsPage';

export const App = () => {
  return (
    <LanguageProvider>
      <AuthProvider>
        <CartProvider>
          <NotificationProvider>
            <BrowserRouter>
              <div className="min-h-screen flex flex-col bg-[#FAF8F5]">
                <Navbar />

                <main className="flex-1">
                  <Routes>
                    {/* Public Routes */}
                    <Route path="/" element={<HomePage />} />
                    <Route path="/products" element={<ProductsPage />} />
                    <Route path="/products/:id" element={<ProductDetailPage />} />
                    <Route path="/producer/profile/:id" element={<ProducerProfilePage />} />
                    <Route path="/about" element={<AboutPage />} />
                    <Route path="/how-it-works" element={<HowItWorksPage />} />
                    <Route path="/login" element={<LoginPage />} />
                    <Route path="/register" element={<RegisterPage />} />
                    <Route path="/cart" element={<CartPage />} />

                    {/* Shared Protected Checkout & Order Tracking */}
                    <Route
                      path="/checkout"
                      element={
                        <ProtectedRoute>
                          <CheckoutPage />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/orders/track/:id"
                      element={
                        <ProtectedRoute>
                          <OrderTrackingPage />
                        </ProtectedRoute>
                      }
                    />

                    {/* Buyer Protected Routes */}
                    <Route
                      path="/buyer/dashboard"
                      element={
                        <RoleRoute allowedRoles={['buyer', 'admin']}>
                          <BuyerDashboard />
                        </RoleRoute>
                      }
                    />
                    <Route
                      path="/buyer/orders"
                      element={
                        <RoleRoute allowedRoles={['buyer', 'admin']}>
                          <BuyerOrdersPage />
                        </RoleRoute>
                      }
                    />

                    {/* Producer Protected Routes */}
                    <Route
                      path="/producer/dashboard"
                      element={
                        <RoleRoute allowedRoles={['producer', 'admin']}>
                          <ProducerDashboard />
                        </RoleRoute>
                      }
                    />
                    <Route
                      path="/producer/products"
                      element={
                        <RoleRoute allowedRoles={['producer', 'admin']}>
                          <ProducerProductsPage />
                        </RoleRoute>
                      }
                    />
                    <Route
                      path="/producer/products/new"
                      element={
                        <RoleRoute allowedRoles={['producer', 'admin']}>
                          <AddProductPage />
                        </RoleRoute>
                      }
                    />
                    <Route
                      path="/producer/products/edit/:id"
                      element={
                        <RoleRoute allowedRoles={['producer', 'admin']}>
                          <EditProductPage />
                        </RoleRoute>
                      }
                    />
                    <Route
                      path="/producer/inventory"
                      element={
                        <RoleRoute allowedRoles={['producer', 'admin']}>
                          <ProducerInventoryPage />
                        </RoleRoute>
                      }
                    />
                    <Route
                      path="/producer/orders"
                      element={
                        <RoleRoute allowedRoles={['producer', 'admin']}>
                          <ProducerOrdersPage />
                        </RoleRoute>
                      }
                    />
                    <Route
                      path="/producer/settlements"
                      element={
                        <RoleRoute allowedRoles={['producer', 'admin']}>
                          <ProducerSettlementsPage />
                        </RoleRoute>
                      }
                    />

                    {/* Admin Protected Routes */}
                    <Route
                      path="/admin/dashboard"
                      element={
                        <RoleRoute allowedRoles={['admin']}>
                          <AdminDashboard />
                        </RoleRoute>
                      }
                    />
                    <Route
                      path="/admin/producers"
                      element={
                        <RoleRoute allowedRoles={['admin']}>
                          <ProducerVerificationPage />
                        </RoleRoute>
                      }
                    />
                    <Route
                      path="/admin/users"
                      element={
                        <RoleRoute allowedRoles={['admin']}>
                          <UserManagementPage />
                        </RoleRoute>
                      }
                    />
                    <Route
                      path="/admin/products"
                      element={
                        <RoleRoute allowedRoles={['admin']}>
                          <AdminProductsPage />
                        </RoleRoute>
                      }
                    />
                    <Route
                      path="/admin/orders"
                      element={
                        <RoleRoute allowedRoles={['admin']}>
                          <AdminOrdersPage />
                        </RoleRoute>
                      }
                    />
                    <Route
                      path="/admin/disputes"
                      element={
                        <RoleRoute allowedRoles={['admin']}>
                          <DisputeManagementPage />
                        </RoleRoute>
                      }
                    />
                    <Route
                      path="/admin/commission"
                      element={
                        <RoleRoute allowedRoles={['admin']}>
                          <CommissionManagementPage />
                        </RoleRoute>
                      }
                    />
                    <Route
                      path="/admin/reports"
                      element={
                        <RoleRoute allowedRoles={['admin']}>
                          <ReportsAnalyticsPage />
                        </RoleRoute>
                      }
                    />

                    {/* Utility and 404 Routes */}
                    <Route path="/unauthorized" element={<UnauthorizedPage />} />
                    <Route path="*" element={<NotFoundPage />} />
                  </Routes>
                </main>

                <Footer />
              </div>
            </BrowserRouter>
          </NotificationProvider>
        </CartProvider>
      </AuthProvider>
    </LanguageProvider>
  );
};

export default App;
