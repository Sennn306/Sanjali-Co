import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { ProtectedRoute } from './components/ProtectedRoute'
import { AuthProvider } from './contexts/AuthContext'
import { AddExpensePage } from './pages/AddExpensePage'
import { AddIncomePage } from './pages/AddIncomePage'
import { AddWishlistPage } from './pages/AddWishlistPage'
import { AuthPage } from './pages/AuthPage'
import { FinanceTrackerPage } from './pages/FinanceTrackerPage'
import { HomePage } from './pages/HomePage'
import { ThankYouPage } from './pages/ThankYouPage'
import { WishlistTrackerPage } from './pages/WishlistTrackerPage'

export function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<AuthPage />} />

          <Route
            path="/home"
            element={
              <ProtectedRoute>
                <HomePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/cek/finance"
            element={
              <ProtectedRoute>
                <FinanceTrackerPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/cek/wishlist"
            element={
              <ProtectedRoute>
                <WishlistTrackerPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/add/pemasukan"
            element={
              <ProtectedRoute>
                <AddIncomePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/add/wishlist"
            element={
              <ProtectedRoute>
                <AddWishlistPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/add/pengeluaran"
            element={
              <ProtectedRoute>
                <AddExpensePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/thank-you"
            element={
              <ProtectedRoute>
                <ThankYouPage />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<Navigate to="/home" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}

export default App
