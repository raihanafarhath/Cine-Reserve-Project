import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function AboutPage() {
  const navigate = useNavigate()
  const { isAuthenticated } = useAuth()

  return (
    <>
      <div className="page-top">
        <div className="container">
          <h2>About Us</h2>
          <button
            onClick={() => navigate(isAuthenticated ? '/home' : '/')}
            className="home-btn"
          >
            <i className="bi bi-house-fill me-2"></i>Back to Home
          </button>
        </div>
      </div>

      <div className="container mt-4 mb-5">
        <div className="row mb-4">
          <div className="col-md-10">
            <h4 className="text-warning">Who We Are</h4>
            <p className="simple-text">
              CineReserve is an online movie ticket booking platform. We help you find movies
              playing near you and book your seats without standing in long queues.
              We started with theatres in Chennai and are slowly expanding to more cities.
            </p>
          </div>
        </div>

        <div className="row mb-4 g-3">
          <div className="col-md-4">
            <div className="simple-card">
              <h6 className="text-warning">Our Mission</h6>
              <p>To make movie ticket booking easy and available for everyone.</p>
            </div>
          </div>
          <div className="col-md-4">
            <div className="simple-card">
              <h6 className="text-warning">Our Vision</h6>
              <p>To become the go-to platform for movie lovers all across India.</p>
            </div>
          </div>
          <div className="col-md-4">
            <div className="simple-card">
              <h6 className="text-warning">Our Values</h6>
              <p>Honesty, simplicity, and always putting the customer first.</p>
            </div>
          </div>
        </div>

        <div className="row mb-5">
          <div className="col-md-9">
            <h4 className="text-warning">Our Story</h4>
            <p className="simple-text">
              CineReserve was started in 2024 by a few friends who loved movies but hated the hassle
              of buying tickets. We thought — why not make this easier? So we built CineReserve.
              It is still a growing platform and we are working hard to improve it every day.
            </p>
            <p className="simple-text">
              Right now we are live in Chennai with a few partner theatres.
              More cities and theatres are coming soon!
            </p>
          </div>
        </div>

        <div className="row text-center g-3 mb-4">
          <div className="col-6 col-md-3">
            <div className="number-box">
              <h3 className="text-warning">50+</h3>
              <p>Theatres</p>
            </div>
          </div>
          <div className="col-6 col-md-3">
            <div className="number-box">
              <h3 className="text-warning">200+</h3>
              <p>Movies</p>
            </div>
          </div>
          <div className="col-6 col-md-3">
            <div className="number-box">
              <h3 className="text-warning">10K+</h3>
              <p>Users</p>
            </div>
          </div>
          <div className="col-6 col-md-3">
            <div className="number-box">
              <h3 className="text-warning">5+</h3>
              <p>Cities</p>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}