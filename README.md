CineReserve — Frontend

React-based client application for the CineReserve movie ticket booking platform.



 Tech Stack

| Layer            | Technology         |
|------------------|--------------------|
| Framework        | React 18 (Vite)    |
| Language         | JavaScript (JSX)   |
| State Management | Redux Toolkit      |
| HTTP Client      | Axios              |
| Payment          | Razorpay SDK       |
| Styling          | Custom CSS modules |

---

Prerequisites

- Node.js 18 or higher
- npm 9 or higher
- Backend API running (see backend README)

---

Getting Started

```bash
npm install
npm run dev
npm run build
```

---

 Project Structure

```
src/
├── App.jsx                        # Root component and route definitions
├── main.jsx                       # Application entry point
│
├── assets/
│   └── styles/                    # Global CSS files
│       ├── admincss.css
│       ├── bookingcss.css
│       ├── indexcss.css
│       ├── loggeincss.css
│       ├── movie-details.css
│       ├── pagescss.css
│       ├── profilecss.css
│       └── theatrecss.css
│
├── components/
│   ├── common/                    # Shared layout and navigation components
│   │   ├── Navbar.jsx
│   │   ├── SecondNavbar.jsx
│   │   ├── Footer.jsx
│   │   ├── Breadcrumb.jsx
│   │   ├── CityPicker.jsx
│   │   ├── NotificationPanel.jsx
│   │   ├── ProtectedRoute.jsx
│   │   └── AdminRoute.jsx
│   └── modals/
│       └── LoginModal.jsx
│
├── context/                       # React context providers
│   ├── AuthContext.jsx            # Authentication state
│   ├── CityContext.jsx            # Selected city state
│   ├── MovieContext.jsx           # Movie browsing state
│   └── ToastContext.jsx           # Global toast notifications
│
├── features/                      # Feature-based modules
│   ├── admin/
│   │   ├── components/            # Reusable admin UI components
│   │   │   ├── AdminLayout.jsx
│   │   │   ├── AdminSidebar.jsx
│   │   │   ├── AdminHeader.jsx
│   │   │   ├── AdminDataTable.jsx
│   │   │   ├── AdminFormModal.jsx
│   │   │   ├── AdminConfirmModal.jsx
│   │   │   ├── AdminFilterBar.jsx
│   │   │   ├── AdminPagination.jsx
│   │   │   ├── AdminRevenueChart.jsx
│   │   │   ├── AdminStatCard.jsx
│   │   │   ├── AdminStatusBadge.jsx
│   │   │   ├── AdminViewModal.jsx
│   │   │   ├── AdminToast.jsx
│   │   │   ├── AdminBreadcrumb.jsx
│   │   │   ├── CascadeLocationSelector.jsx
│   │   │   ├── ScreenCascadeSelector.jsx
│   │   │   ├── ShowVenueCascade.jsx
│   │   │   ├── SeatPricingGrid.jsx
│   │   │   ├── AdminTheatreStatusModal.jsx
│   │   │   ├── ShowCancelModal.jsx
│   │   │   ├── CityForm.jsx
│   │   │   ├── MovieForm.jsx
│   │   │   ├── TheatreForm.jsx
│   │   │   ├── ScreenForm.jsx
│   │   │   ├── ShowForm.jsx
│   │   │   ├── CouponForm.jsx
│   │   │   └── UserForm.jsx
│   │   ├── hooks/                 # Admin-specific custom hooks
│   │   │   ├── useDashboard.js
│   │   │   ├── useCityAdmin.js
│   │   │   ├── useMovieAdmin.js
│   │   │   ├── useTheatreAdmin.js
│   │   │   ├── useScreenAdmin.js
│   │   │   ├── useShowAdmin.js
│   │   │   ├── useCouponAdmin.js
│   │   │   ├── usePaymentAdmin.js
│   │   │   └── useUserAdmin.js
│   │   └── pages/
│   │       ├── AdminDashboardPage.jsx
│   │       ├── AdminMoviePage.jsx
│   │       ├── AdminTheatrePage.jsx
│   │       ├── AdminScreenPage.jsx
│   │       ├── AdminShowPage.jsx
│   │       ├── AdminCityPage.jsx
│   │       ├── AdminCouponPage.jsx
│   │       ├── AdminPaymentPage.jsx
│   │       └── AdminUserPage.jsx
│   │
│   ├── auth/
│   │   ├── components/
│   │   │   ├── LoginForm.jsx
│   │   │   ├── SignupForm.jsx
│   │   │   ├── ForgotPasswordStepEmail.jsx
│   │   │   ├── ForgotPasswordStepOtp.jsx
│   │   │   └── ForgotPasswordStepReset.jsx
│   │   └── pages/
│   │       └── GuestHomePage.jsx
│   │
│   ├── movies/
│   │   ├── components/
│   │   │   ├── HeroCarousel.jsx
│   │   │   ├── MovieCard.jsx
│   │   │   ├── MovieFilterBar.jsx
│   │   │   ├── MovieShowsSidebar.jsx
│   │   │   ├── MovieTheatreCard.jsx
│   │   │   └── TrendingSection.jsx
│   │   └── pages/
│   │       ├── HomePage.jsx
│   │       ├── AllMoviesPage.jsx
│   │       ├── MovieDetailsPage.jsx
│   │       └── MovieShowsPage.jsx
│   │
│   ├── booking/
│   │   ├── components/
│   │   │   ├── SeatGrid.jsx
│   │   │   ├── SeatMovieDetail.jsx
│   │   │   ├── SeatSummaryPanel.jsx
│   │   │   ├── BookingCard.jsx
│   │   │   ├── BookingDetailModal.jsx
│   │   │   └── TicketModal.jsx
│   │   └── pages/
│   │       ├── SeatSelectionPage.jsx
│   │       ├── PaymentPage.jsx
│   │       ├── BookingConfirmationPage.jsx
│   │       └── MyBookingsPage.jsx
│   │
│   ├── theatre/
│   │   ├── components/
│   │   │   ├── TheatreHero.jsx
│   │   │   ├── TheatreList.jsx
│   │   │   ├── TheatreCard.jsx
│   │   │   ├── TheatreSearchBar.jsx
│   │   │   ├── TheatreMoviesHero.jsx
│   │   │   ├── TheatreShowCard.jsx
│   │   │   └── TheatreShowsSidebar.jsx
│   │   ├── context/
│   │   │   └── TheatreSearchContext.jsx
│   │   └── pages/
│   │       ├── TheatrePage.jsx
│   │       └── TheatreShowsPage.jsx
│   │
│   ├── notifications/
│   │   └── pages/
│   │       └── NotificationsPage.jsx
│   │
│   └── user/
│       └── pages/
│           └── ProfilePage.jsx
│
├── pages/                         # Static/informational pages
│   ├── AboutPage.jsx
│   ├── ContactPage.jsx
│   ├── PrivacyPage.jsx
│   └── TermsPage.jsx
│
├── services/                      # API integration layer
│   ├── authService.js
│   ├── bookingService.js
│   ├── cityService.js
│   ├── movieService.js
│   ├── notificationService.js
│   ├── paymentService.js
│   ├── searchService.js
│   ├── seatService.js
│   ├── showService.js
│   ├── theatreService.js
│   ├── userService.js
│   └── useRazorpay.js             # Razorpay payment hook
│
├── store/                         # Redux store
│   ├── index.js                   # Store configuration
│   ├── booking/
│   │   ├── bookingSlice.js
│   │   └── bookingThunks.js
│   └── payment/
│       └── paymentSlice.js
│
└── utils/
    ├── axiosInstance.js           # Configured Axios instance with interceptors
    └── tokenHelper.js             # JWT token utilities
```

---

 Key Features

**User-Facing**
- City-based movie and theatre browsing
- Movie listing with filters and a hero carousel
- Theatre listing with search
- Real-time seat selection grid
- Razorpay payment integration
- Booking confirmation and ticket view
- Booking history and cancellation
- OTP-based forgot password flow
- In-app notification panel

**Admin Panel**
- Dashboard with revenue chart and stats
- CRUD management for Movies, Theatres, Screens, Shows, Cities, Coupons, Users
- Booking and payment oversight
- Seat pricing configuration per screen

---

 Environment Variables

Create a `.env` file in the project root:

```env
VITE_API_BASE_URL=http://localhost:8080/api
VITE_RAZORPAY_KEY_ID=your_razorpay_key_id
```

---

Authentication

Authentication is JWT-based. The `axiosInstance` automatically attaches the access token to every request header. Token refresh is handled transparently via Axios interceptors defined in `utils/axiosInstance.js`. Token storage and retrieval utilities are in `utils/tokenHelper.js`.

---

Routing Overview

| Route Pattern          | Access    | Description          |
|------------------------|-----------|----------------------|
| `/`                    | Public    | Home / Guest landing |
| `/movies`              | Public    | All movies listing   |
| `/movies/:id`          | Public    | Movie details        |
| `/theatres`            | Public    | Theatre listing      |
| `/theatres/:id/shows`  | Public    | Shows at a theatre   |
| `/shows/:id/seats`     | Protected | Seat selection       |
| `/payment`             | Protected | Payment page         |
| `/booking/confirmation`| Protected | Booking confirmation |
| `/bookings`            | Protected | My bookings          |
| `/profile`             | Protected | User profile         |
| `/notifications`       | Protected | Notifications        |
| `/admin/*`             | Admin only| Admin panel          |