import { createContext, useContext, useState, useEffect } from 'react'
import cityService from '../services/cityService'

const CityContext = createContext(null)

export function CityProvider({ children }) {
  const [cities,       setCities]       = useState([])
  const [selectedCity, setSelectedCity] = useState(
    () => JSON.parse(sessionStorage.getItem('cr_selectedCity') || 'null')
  )
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    cityService.getAllCities()
      .then(res => setCities(res.data.data || []))
      .catch(() => setCities([]))
      .finally(() => setLoading(false))
  }, [])

  function selectCity(city) {
    setSelectedCity(city)
    sessionStorage.setItem('cr_selectedCity', JSON.stringify(city))
  }

  return (
    <CityContext.Provider value={{ cities, selectedCity, selectCity, loading }}>
      {children}
    </CityContext.Provider>
  )
}

export const useCity = () => useContext(CityContext)