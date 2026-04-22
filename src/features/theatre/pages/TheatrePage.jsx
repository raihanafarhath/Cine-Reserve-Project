import { useEffect, useState } from 'react'
import { useCity } from '../../../context/CityContext'
import { TheatreSearchProvider, useTheatreSearch } from '../context/TheatreSearchContext'
import Navbar from '../../../components/common/Navbar'
import SecondNavbar from '../../../components/common/SecondNavbar'
import Footer from '../../../components/common/Footer'
import TheatreHero from '../components/TheatreHero'
import TheatreList from '../components/TheatreList'
import AuthModal from '../../../components/modals/LoginModal'
import theatreService from '../../../services/theatreService'

// Inner component — needs to be inside TheatreSearchProvider to use the context
function TheatrePageInner() {
  const { selectedCity } = useCity()
  const { filtered, syncTheatres } = useTheatreSearch()

  const [loading, setLoading]         = useState(false)
  const [authModal, setAuthModal]     = useState(false)
  const [authView, setAuthView]       = useState('login')

  useEffect(() => {
    if (!selectedCity?.cityId) {
      syncTheatres([])
      return
    }

    setLoading(true)
    theatreService
      .getAllTheatres(selectedCity.cityId)
      .then(res => {
        const list = res.data?.data || []
        syncTheatres(list)
      })
      .catch(() => syncTheatres([]))
      .finally(() => setLoading(false))
  }, [selectedCity?.cityId])

  function handleLoginRequired() {
    setAuthView('login')
    setAuthModal(true)
  }

  return (
    <>
      <Navbar
        onLoginClick={() => { setAuthView('login');  setAuthModal(true) }}
        onSignupClick={() => { setAuthView('signup'); setAuthModal(true) }}
      />
      <SecondNavbar showFilters={true} />

      <TheatreHero />

      <section className="container my-5">
        <TheatreList
          theatres={filtered}
          loading={loading}
          citySelected={!!selectedCity}
          onLoginRequired={handleLoginRequired}
        />
      </section>

      <Footer />

      <AuthModal
        show={authModal}
        onClose={() => setAuthModal(false)}
        initialView={authView}
      />
    </>
  )
}

// Outer wrapper provides the search context so SecondNavbar's TheatreSearchBar works
export default function TheatrePage() {
  return (
    <TheatreSearchProvider>
      <TheatrePageInner />
    </TheatreSearchProvider>
  )
}