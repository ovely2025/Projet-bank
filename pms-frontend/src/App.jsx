import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Loans from './pages/Loans';
import Simulate from './pages/Simulate';
import Extraction from './pages/Extraction';
import Risk from './pages/Risk';
import Audit from './pages/Audit';
import ImportData from './pages/ImportData';
import ClientDetail from './pages/ClientDetail';
import Users from './pages/Users';
import './App.css';

function PrivateRoute({ children }) {
  const { user } = useAuth();
  return user ? children : <Navigate to="/login" />;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/dashboard" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
          <Route path="/client/:id" element={<PrivateRoute><ClientDetail /></PrivateRoute>} />
          <Route path="/loans" element={<PrivateRoute><Loans /></PrivateRoute>} />
          <Route path="/simulate" element={<PrivateRoute><Simulate /></PrivateRoute>} />
          <Route path="/extraction" element={<PrivateRoute><Extraction /></PrivateRoute>} />
          <Route path="/risk" element={<PrivateRoute><Risk /></PrivateRoute>} />
          <Route path="/audit" element={<PrivateRoute><Audit /></PrivateRoute>} />
          <Route path="/import" element={<PrivateRoute><ImportData /></PrivateRoute>} />
          <Route path="/users" element={<PrivateRoute><Users /></PrivateRoute>} />
          <Route path="*" element={<Navigate to="/dashboard" />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
