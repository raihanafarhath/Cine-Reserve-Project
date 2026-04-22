import Navbar from '../../../components/common/Navbar'
import SecondNavbar from '../../../components/common/SecondNavbar'
import HeroCarousel from '../components/HeroCarousel'
import TrendingSection from '../components/TrendingSection'
import Footer from '../../../components/common/Footer'

export default function HomePage() {
  return (
    <>
      <Navbar />
      <SecondNavbar showFilters />
      <HeroCarousel />
      <TrendingSection />
      <Footer />
    </>
  )
}