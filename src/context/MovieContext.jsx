import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import movieService from '../services/movieService'

const MovieContext = createContext(null)

export function MovieProvider({ children }) {
  const [trendingMovies, setTrendingMovies] = useState([])
  const [allMovies,      setAllMovies]      = useState([])
  const [loading,        setLoading]        = useState(true)
  const [error,          setError]          = useState(null)
  const [filters,        setFilters]        = useState({ genre: '', language: '' })

  // fetch trending on mount
  useEffect(() => {
    movieService.getTrending()
      .then(res => setTrendingMovies(res.data.data || []))
      .catch(() => setTrendingMovies([]))
      .finally(() => setLoading(false))
  }, [])

  // fetch all movies with optional filters
  const fetchAllMovies = useCallback((params = {}) => {
    setLoading(true)
    movieService.getAll(params)
  .then(res => {
    const responseData = res.data.data

    if (Array.isArray(responseData)) {
      setAllMovies(responseData)
    } else {
      setAllMovies(responseData.content || [])
    }
  })
  .catch(err => {
    setError(err.message)
    setAllMovies([])
  })
  .finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    fetchAllMovies()
  }, [fetchAllMovies])

  function applyFilter(newFilters) {
    setFilters(newFilters)
    const params = {}
    if (newFilters.genre)    params.genre    = newFilters.genre
    if (newFilters.language) params.language = newFilters.language
    fetchAllMovies(params)
  }

  return (
    <MovieContext.Provider value={{
      trendingMovies, allMovies, loading, error,
      filters, applyFilter, fetchAllMovies
    }}>
      {children}
    </MovieContext.Provider>
  )
}

export const useMovies = () => useContext(MovieContext)