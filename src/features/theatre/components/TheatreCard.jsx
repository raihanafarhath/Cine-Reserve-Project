import { useAuth } from '../../../context/AuthContext'
import { useNavigate } from 'react-router-dom'

export default function TheatreCard({ theatre, onLoginRequired }) {
  const { user }   = useAuth()
  const navigate   = useNavigate()

  const {
    theatreId,
    theatreName,
    contactNumber,
    street,
    area,
    landmark,
    pincode,
    cityName,
    state
  } = theatre

  // Build address strings
  const addressLine  = [street, area, landmark].filter(Boolean).join(', ')
  const locationLine = [cityName, state, pincode].filter(Boolean).join(' — ')
  const fullAddress  = [addressLine, locationLine].filter(Boolean).join(' | ')

  function handleViewShows() {
    if (!user) {
      onLoginRequired?.()
      return
    }
    // Pass theatre display info via state so TheatreShowsPage
    // can render the header instantly without an extra API call
    navigate(`/theatres/${theatreId}/shows`, {
      state: {
        theatreName,
        theatreAddress: fullAddress
      }
    })
  }

  return (
    <div className="col-md-6">
      <div className="theatre-card">

        <h5 className="theatre-name">{theatreName}</h5>

        {addressLine && (
          <p className="theatre-info">
            <i className="bi bi-geo-alt-fill text-warning me-2"></i>
            {addressLine}
          </p>
        )}

        {locationLine && (
          <p className="theatre-info">
            <i className="bi bi-building text-warning me-2"></i>
            {locationLine}
          </p>
        )}

        {contactNumber && (
          <p className="theatre-info">
            <i className="bi bi-telephone-fill text-warning me-2"></i>
            {contactNumber}
          </p>
        )}

        <button
          className="btn btn-warning view-shows-btn"
          onClick={handleViewShows}
        >
          VIEW SHOWS
        </button>

      </div>
    </div>
  )
}