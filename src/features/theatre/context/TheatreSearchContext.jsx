import { createContext, useContext, useState } from 'react'

const TheatreSearchContext = createContext(null)

export function TheatreSearchProvider({ children, theatres = [] }) {
  const [allTheatres, setAllTheatres] = useState(theatres)
  const [filtered, setFiltered] = useState(theatres)

  // When parent loads theatres from API, sync them in
  function syncTheatres(list) {
    setAllTheatres(list)
    setFiltered(list)
  }

  return (
    <TheatreSearchContext.Provider value={{ allTheatres, filtered, setFiltered, syncTheatres }}>
      {children}
    </TheatreSearchContext.Provider>
  )
}

export function useTheatreSearch() {
  const ctx = useContext(TheatreSearchContext)
  if (!ctx) throw new Error('useTheatreSearch must be used inside TheatreSearchProvider')
  return ctx
}