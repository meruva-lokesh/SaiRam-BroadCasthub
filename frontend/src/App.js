import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useParams } from 'react-router-dom';
import { ThemeProvider } from '@mui/material/styles';
import { CssBaseline, Box } from '@mui/material';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import createAppTheme from './theme';
import { useThemeStore } from './store/index';
import ProtectedRoute from './utils/ProtectedRoute';
import ThemeToggle from './components/ThemeToggle';

import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import CreateGroupPage from './pages/admin/CreateGroupPage';
import ManageGroupPage from './pages/admin/ManageGroupPage';
import ChatsPage from './pages/shared/ChatsPage';
import HomePage from './pages/HomePage';
import DashboardPage from './pages/dashboard/DashboardPage';

const LegacyAdminGroupRedirect = () => {
  const { id } = useParams();
  return <Navigate to={id ? `/admin/chats/${id}` : '/admin/chats'} replace />;
};

const LegacyManageGroupRedirect = () => {
  const { id } = useParams();
  return <Navigate to={id ? `/admin/groups/${id}/manage` : '/admin/dashboard'} replace />;
};

const LegacyAdminRedirect = () => <Navigate to="/admin/dashboard" replace />;
const LegacyUserRedirect = () => <Navigate to="/dashboard" replace />;

function App() {
  const { mode } = useThemeStore();
  const theme = createAppTheme(mode);

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Box sx={{ position: 'relative' }}>
        <Router>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />

            <Route
              path="/admin/dashboard"
              element={
                <ProtectedRoute requiredRole="admin">
                  <DashboardPage adminMode />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/chats"
              element={
                <ProtectedRoute requiredRole="admin">
                  <ChatsPage adminMode />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/chats/:groupId"
              element={
                <ProtectedRoute requiredRole="admin">
                  <ChatsPage adminMode />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/groups/create"
              element={
                <ProtectedRoute requiredRole="admin">
                  <CreateGroupPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/groups/:groupId/manage"
              element={
                <ProtectedRoute requiredRole="admin">
                  <ManageGroupPage />
                </ProtectedRoute>
              }
            />

            <Route path="/admin" element={<LegacyAdminRedirect />} />
            <Route path="/admin/groups" element={<Navigate to="/admin/dashboard" replace />} />
            <Route path="/admin/groups/:id" element={<LegacyManageGroupRedirect />} />
            <Route path="/admin/groups/:id/send-message" element={<LegacyAdminGroupRedirect />} />

            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <DashboardPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/chats"
              element={
                <ProtectedRoute>
                  <ChatsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/chats/:groupId"
              element={
                <ProtectedRoute>
                  <ChatsPage />
                </ProtectedRoute>
              }
            />
            <Route path="/messages" element={<LegacyUserRedirect />} />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Router>
        <Box
          sx={{
            position: 'fixed',
            bottom: { xs: 16, sm: 24 },
            right: { xs: 16, sm: 24 },
            zIndex: 1000,
          }}
        >
          <ThemeToggle />
        </Box>
      </Box>
      <ToastContainer
        position="bottom-right"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
      />
    </ThemeProvider>
  );
}

export default App;
