import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Provider } from 'react-redux'
import store from './store'
import { AuthProvider }  from './context/AuthContext'
import { CityProvider }  from './context/CityContext'
import { MovieProvider } from './context/MovieContext'
import { ToastProvider } from './context/ToastContext'
import ProtectedRoute from './components/common/ProtectedRoute'
import AdminRoute     from './components/common/AdminRoute'
import AdminMoviePage from './features/admin/pages/AdminMoviePage'
import AdminTheatrePage from './features/admin/pages/AdminTheatrePage'
import AdminScreenPage from './features/admin/pages/AdminScreenPage'
import AdminShowPage from './features/admin/pages/AdminShowPage'
import TheatrePage from './features/theatre/pages/TheatrePage'
import TheatreShowsPage from './features/theatre/pages/TheatreShowsPage'
import MovieShowsPage from './features/movies/pages/MovieShowsPage'
import SeatSelectionPage from './features/booking/pages/SeatSelectionPage'
import AboutPage   from './pages/AboutPage'
import PrivacyPage from './pages/PrivacyPage'
import TermsPage   from './pages/TermsPage'
import ContactPage from './pages/ContactPage'
import './assets/styles/pagescss.css'
import PaymentPage             from './features/booking/pages/PaymentPage'
import BookingConfirmationPage from './features/booking/pages/BookingConfirmationPage'
import GuestHomePage      from './features/auth/pages/GuestHomePage'
import HomePage           from './features/movies/pages/HomePage'
import AdminDashboardPage from './features/admin/pages/AdminDashboardPage'
import AdminCityPage      from './features/admin/pages/AdminCityPage'
import AllMoviesPage      from './features/movies/pages/AllMoviesPage'
import NotificationsPage  from './features/notifications/pages/NotificationsPage'
import AdminUserPage      from './features/admin/pages/AdminUserPage'
import AdminCouponPage    from './features/admin/pages/AdminCouponPage'
import AdminPaymentPage   from './features/admin/pages/AdminPaymentPage'
import ProfilePage        from './features/user/pages/ProfilePage'
import './assets/styles/admincss.css'
import MovieDetailsPage from './features/movies/pages/MovieDetailsPage'
import MyBookingsPage from './features/booking/pages/MyBookingsPage'


function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<GuestHomePage />} />

        <Route path="/home" element={
          <ProtectedRoute><HomePage /></ProtectedRoute>
        } />

        <Route path="/profile" element={
          <ProtectedRoute><ProfilePage /></ProtectedRoute>
        } />

        <Route path="/admin/dashboard" element={
          <AdminRoute><AdminDashboardPage /></AdminRoute>
        } />
        <Route path="/admin/cities" element={
          <AdminRoute><AdminCityPage /></AdminRoute>
        } />
        <Route path="/admin/movies" element={
          <AdminRoute><AdminMoviePage /></AdminRoute>
        } />
        <Route path="/admin/theatres" element={
          <AdminRoute><AdminTheatrePage /></AdminRoute>
        } />
        <Route path="/admin/screens" element={
          <AdminRoute><AdminScreenPage /></AdminRoute>
        } />

        <Route path="/movies" element={<AllMoviesPage />} />
        <Route path="/movies/:id" element={<MovieDetailsPage />} />
        <Route path="/movies/:movieId/shows" element={
          <ProtectedRoute><MovieShowsPage /></ProtectedRoute>
        } />

        <Route path="/theatres" element={<TheatrePage />} />
        <Route path="/theatres/:theatreId/shows" element={<TheatreShowsPage />} />

        <Route path="/admin/shows" element={<AdminRoute><AdminShowPage /></AdminRoute>} />
        <Route path="/admin/users" element={<AdminRoute><AdminUserPage /></AdminRoute>} />
        <Route path="/admin/coupons" element={<AdminRoute><AdminCouponPage /></AdminRoute>} />
        <Route path="/admin/payments" element={<AdminRoute><AdminPaymentPage /></AdminRoute>} />

        <Route path="/notifications" element={<ProtectedRoute><NotificationsPage /></ProtectedRoute>} />
        <Route path="/my-bookings" element={<ProtectedRoute><MyBookingsPage /></ProtectedRoute>} />
        <Route path="/booking/:showId" element={<ProtectedRoute><SeatSelectionPage /></ProtectedRoute>} />
        <Route path="/payment" element={<ProtectedRoute><PaymentPage /></ProtectedRoute>} />
        <Route path="/booking/confirmation" element={<ProtectedRoute><BookingConfirmationPage /></ProtectedRoute>} />

        <Route path="/about"   element={<AboutPage />} />
        <Route path="/privacy" element={<PrivacyPage />} />
        <Route path="/terms"   element={<TermsPage />} />
        <Route path="/contact" element={<ContactPage />} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default function App() {
  return (
    <Provider store={store}>
      <ToastProvider>
        <AuthProvider>
          <CityProvider>
            <MovieProvider>
              <AppRoutes />
            </MovieProvider>
          </CityProvider>
        </AuthProvider>
      </ToastProvider>
    </Provider>
  )
}