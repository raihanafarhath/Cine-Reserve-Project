// features/booking/pages/MyBookingsPage.jsx
import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import Navbar       from '../../../components/common/Navbar'
import SecondNavbar from '../../../components/common/SecondNavbar'
import Footer       from '../../../components/common/Footer'
import BookingCard        from '../components/BookingCard'
import BookingDetailModal from '../components/BookingDetailModal'
import TicketModal        from '../components/TicketModal'
import { clearDetail, clearTicket } from '../../../store/booking/bookingSlice'
import { fetchMyBookingsThunk, fetchBookingDetailThunk, fetchTicketThunk } from '../../../store/booking/bookingThunks'

export default function MyBookingsPage() {
  const dispatch = useDispatch()
  const { bookings, listLoading, listError } = useSelector(s => s.booking)

  const [detailOpen, setDetailOpen] = useState(false)
  const [ticketOpen, setTicketOpen] = useState(false)

  useEffect(() => {
    dispatch(fetchMyBookingsThunk())
  }, [])

  function handleViewDetails(bookingId) {
    dispatch(clearTicket())
    dispatch(fetchBookingDetailThunk(bookingId))
    setDetailOpen(true)
  }

  function handleViewTicket(bookingId) {
    dispatch(fetchTicketThunk(bookingId))
    setTicketOpen(true)
  }

  function handleCloseDetail() {
    setDetailOpen(false)
    dispatch(clearDetail())
    dispatch(clearTicket())
  }

  function handleCloseTicket() {
    setTicketOpen(false)
    dispatch(clearTicket())
  }

  return (
    <>
      <Navbar />
      <SecondNavbar showFilters={false} />

      <div className="container my-4">
        <h5 style={{ color: '#1a1a2e', fontWeight: 700, marginBottom: 20 }}>
          My Bookings
        </h5>

        {/* Loading */}
        {listLoading && (
          <div className="text-center py-5">
            <div className="spinner-border" style={{ color: '#1b2a4a' }}></div>
            <p style={{ color: '#6b6560', fontSize: '0.85rem', marginTop: 12 }}>
              Loading your bookings…
            </p>
          </div>
        )}

        {/* Error */}
        {listError && !listLoading && (
          <div className="text-center py-5">
            <i className="bi bi-exclamation-circle" style={{ fontSize: '2rem', color: '#dc3545' }}></i>
            <p style={{ color: '#dc3545', marginTop: 12 }}>{listError}</p>
            <button className="btn btn-warning mt-2" onClick={() => dispatch(fetchMyBookingsThunk())}>
              Retry
            </button>
          </div>
        )}

        {/* Empty */}
        {!listLoading && !listError && bookings.length === 0 && (
          <div className="text-center py-5">
            <i className="bi bi-ticket-perforated" style={{ fontSize: '3rem', color: '#c8bfb5' }}></i>
            <h5 style={{ color: '#1a1a2e', marginTop: 16 }}>No Bookings Yet</h5>
            <p style={{ color: '#6b6560', fontSize: '0.88rem' }}>
              You haven't booked any tickets yet.<br />
              Find a movie you love and grab your seats!
            </p>
            <a href="/movies" className="btn btn-warning mt-2 px-4">Browse Movies</a>
          </div>
        )}

        {/* Cards */}
        {!listLoading && !listError && bookings.length > 0 && (
          <div className="row g-3">
            {bookings.map(b => (
              <div key={b.bookingId} className="col-md-4 col-sm-6">
                <BookingCard
                  booking={b}
                  onViewDetails={handleViewDetails}
                  onViewTicket={handleViewTicket}
                />
              </div>
            ))}
          </div>
        )}
      </div>

      <Footer />

      {detailOpen && <BookingDetailModal onClose={handleCloseDetail} />}
      {ticketOpen && <TicketModal onClose={handleCloseTicket} />}
    </>
  )
}