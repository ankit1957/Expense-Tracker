
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Toaster } from 'react-hot-toast';

import Layout from './components/Layout';
import AdminRoute from './components/AdminRoute';
import AdminUsers from './pages/AdminUsers';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import AdminDashboard from './pages/AdminDashboard';
import Transactions from './pages/Transactions';
import Budgets from './pages/Budgets';
import Settings from './pages/Settings';
import AdminTransactions from './pages/AdminTransactions';
import AdminUserDetails from './pages/AdminUserDetails';

const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center text-white">Loading...</div>;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return <Layout>{children}</Layout>;
};

const GuestRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-white">
        Loading...
      </div>
    );
  }

  // If already logged in, redirect based on role
  if (user) {
    return user.role === 'ADMIN'
      ? <Navigate to="/admin" replace />
      : <Navigate to="/dashboard" replace />;
  }

  // If not logged in, show the requested guest page
  return children;
};

// Redirect users to the correct dashboard
const HomeRedirect = () => {
  const { user, loading } = useAuth();

  if (loading) return <div>Loading...</div>;
  if (!user) return <Navigate to="/login" replace />;

  return user.role === 'ADMIN'
    ? <Navigate to="/admin" replace />
    : <Navigate to="/dashboard" replace />;
};

function App() {
  return (
    <Router>
      <AuthProvider>
        <Toaster position="top-right" toastOptions={{
          style: {
            background: '#1e293b',
            color: '#fff',
            borderRadius: '16px',
            border: '1px solid rgba(255,255,255,0.1)'
          }
        }} />

        <div className="app-container">
          <Routes>
            <Route
              path="/login"
              element={
                <GuestRoute>
                  <Login />
                </GuestRoute>
              }
            />
            <Route path="/register" element={<Register />} />

            <Route path="/" element={<HomeRedirect />} />

            {/* Admin route */}
            <Route
              path="/admin"
              element={
                <AdminRoute>
                  <ProtectedRoute>
                    <AdminDashboard />
                  </ProtectedRoute>
                </AdminRoute>
              }
            />

            <Route
              path="/admin/users"
              element={
                <AdminRoute>
                  <ProtectedRoute>
                    <AdminUsers />
                  </ProtectedRoute>
                </AdminRoute>
              }
            />

            <Route
              path="/admin/users/:id"
              element={
                <AdminRoute>
                  <ProtectedRoute>
                    <AdminUserDetails />
                  </ProtectedRoute>
                </AdminRoute>
              }
            />
            <Route
              path="/admin/transactions"
              element={
                <AdminRoute>
                  <ProtectedRoute>
                    <AdminTransactions />
                  </ProtectedRoute>
                </AdminRoute>
              }
            />

            {/* Existing USER routes */}
            <Route
              path="/dashboard"
              element={<ProtectedRoute><Dashboard /></ProtectedRoute>}
            />

            <Route
              path="/transactions"
              element={<ProtectedRoute><Transactions /></ProtectedRoute>}
            />

            <Route
              path="/budgets"
              element={<ProtectedRoute><Budgets /></ProtectedRoute>}
            />

            <Route
              path="/settings"
              element={<ProtectedRoute><Settings /></ProtectedRoute>}
            />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </AuthProvider>
    </Router>
  );
}

export default App;
