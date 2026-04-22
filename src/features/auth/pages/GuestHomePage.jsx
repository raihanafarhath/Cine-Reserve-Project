import { useState } from 'react'
import AuthModal    from '../../../components/modals/LoginModal'
import Navbar       from '../../../components/common/Navbar'
import SecondNavbar from '../../../components/common/SecondNavbar'
import HeroCarousel from '../../movies/components/HeroCarousel'
import TrendingSection from '../../movies/components/TrendingSection'
import Footer       from '../../../components/common/Footer'
import '../../../assets/styles/indexcss.css'

export default function GuestHomePage() {
  const [showModal, setShowModal] = useState(false)
  const [modalView, setModalView] = useState('login')

  function openLogin()  { setModalView('login');  setShowModal(true) }
  function openSignup() { setModalView('signup'); setShowModal(true) }

  return (
    <>
      <Navbar
        isGuest
        onLoginClick={openLogin}
        onSignupClick={openSignup}
      />
      <SecondNavbar isGuest showFilters />
      <HeroCarousel isGuest onBookClick={openLogin} />
      <TrendingSection isGuest onBookClick={openLogin} />
      <Footer />

      <AuthModal
        show={showModal}
        initialView={modalView}
        onClose={() => setShowModal(false)}
      />
    </>
  )
}