import TheatreCard from './TheatreCard'

export default function TheatreList({ theatres, loading, citySelected, onLoginRequired }) {

  if (!citySelected) {
    return (
      <div
        className="text-center py-5"
        style={{ color: '#9a9490' }}
      >
        <i
          className="bi bi-geo-alt"
          style={{ fontSize: '2.8rem', display: 'block', marginBottom: 14, opacity: 0.5 }}
        ></i>
        <p style={{ fontSize: '1rem', fontWeight: 500, marginBottom: 6 }}>
          No city selected
        </p>
        <p style={{ fontSize: '0.87rem', opacity: 0.8 }}>
          Please select a city from the top bar to see available theatres.
        </p>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border text-warning" role="status"></div>
        <p style={{ color: '#9a9490', marginTop: 12, fontSize: '0.88rem' }}>
          Loading theatres…
        </p>
      </div>
    )
  }

  if (!theatres || theatres.length === 0) {
    return (
      <div
        className="text-center py-5"
        style={{ color: '#9a9490' }}
      >
        <i
          className="bi bi-camera-reels"
          style={{ fontSize: '2.8rem', display: 'block', marginBottom: 14, opacity: 0.5 }}
        ></i>
        <p style={{ fontSize: '1rem', fontWeight: 500, marginBottom: 6 }}>
          No theatres found
        </p>
        <p style={{ fontSize: '0.87rem', opacity: 0.8 }}>
          There are no theatres available in the selected city yet.
        </p>
      </div>
    )
  }

  return (
    <div className="row g-4">
      {theatres.map(theatre => (
        <TheatreCard
          key={theatre.theatreId}
          theatre={theatre}
          onLoginRequired={onLoginRequired}
        />
      ))}
    </div>
  )
}