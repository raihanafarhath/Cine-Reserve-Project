import { useNavigate } from 'react-router-dom'

export default function Footer() {
  const navigate = useNavigate()
  return (
    <footer className="footer-section">
      <div className="container">
        <div className="row">
          <div className="col-md-4 mb-4">
            <h5 className="text-warning">CINE RESERVE</h5>
            <p className="footer-text">Your ultimate destination for booking movie tickets online.</p>
          </div>
          <div className="col-md-4 mb-4">
            <h6 className="text-light mb-3">COMPANY</h6>
            <ul className="list-unstyled footer-links">
              <li><a onClick={() => navigate('/about')}   style={{ cursor: 'pointer', color: '#8899bb', textDecoration: 'none' }}>About Us</a></li>
              <li><a onClick={() => navigate('/privacy')} style={{ cursor: 'pointer', color: '#8899bb', textDecoration: 'none' }}>Privacy Policy</a></li>
              <li><a onClick={() => navigate('/terms')}   style={{ cursor: 'pointer', color: '#8899bb', textDecoration: 'none' }}>Terms &amp; Conditions</a></li>
              <li><a onClick={() => navigate('/contact')} style={{ cursor: 'pointer', color: '#8899bb', textDecoration: 'none' }}>Contact Us</a></li>
            </ul>
          </div>
          <div className="col-md-4 mb-4 text-md-end">
            <h6 className="text-light mb-3">FOLLOW US ON</h6>
            <a href="https://www.instagram.com" target="_blank" rel="noreferrer" className="social-icon"><i className="bi bi-instagram"></i></a>
            <a href="https://www.twitter.com"   target="_blank" rel="noreferrer" className="social-icon"><i className="bi bi-twitter"></i></a>
            <a href="https://www.facebook.com"  target="_blank" rel="noreferrer" className="social-icon"><i className="bi bi-facebook"></i></a>
            <a href="https://www.youtube.com"   target="_blank" rel="noreferrer" className="social-icon"><i className="bi bi-youtube"></i></a>
          </div>
        </div>
        <hr />
        <p className="copyright text-center">© 2026 CineReserve. All Rights Reserved.</p>
      </div>
    </footer>
  )
}