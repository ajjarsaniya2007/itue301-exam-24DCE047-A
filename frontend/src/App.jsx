import { Suspense, lazy } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import NavBar from './components/NavBar';
import ProtectedRoute from './components/ProtectedRoute';
import { AuthProvider } from './context/AuthContext';
import LoginPage from './pages/LoginPage';
import BookParcelPage from './pages/BookParcelPage';
import MyParcelsPage from './pages/MyParcelsPage';

// Lazy-load AgentPanel into a separate bundle chunk for role-specific code splitting
const AgentPanel = lazy(() => import('./pages/AgentPanel'));

// Root application router and layout shell
export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="app-shell">
          <NavBar />
          <main className="main-content">
            <Routes>
              <Route path="/" element={<LoginPage />} />
              <Route
                path="/book"
                element={
                  <ProtectedRoute>
                    <BookParcelPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/my-parcels"
                element={
                  <ProtectedRoute>
                    <MyParcelsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/agent"
                element={
                  <ProtectedRoute>
                    <Suspense
                      fallback={
                        <div className="spinner-wrap">
                          <div className="spinner" />
                          <span>Loading agent tools...</span>
                        </div>
                      }
                    >
                      <AgentPanel />
                    </Suspense>
                  </ProtectedRoute>
                }
              />
            </Routes>
          </main>
          <footer className="site-footer">
            © 2026 SwiftParcel Express Logistics • Courier Booking &amp; Tracking
          </footer>
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}
