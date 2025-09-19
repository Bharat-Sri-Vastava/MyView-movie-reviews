import React, { createContext, useContext, useEffect, useMemo, useState } from 'react'

const WatchListContext = createContext(null)

export const useWatchList = () => {
  return useContext(WatchListContext)
}

export const WatchListProvider = ({ children }) => {
  const [items, setItems] = useState(() => {
    try {
      const raw = localStorage.getItem('watchlist-items')
      return raw ? JSON.parse(raw) : []
    } catch {
      return []
    }
  })

  useEffect(() => {
    try {
      localStorage.setItem('watchlist-items', JSON.stringify(items))
    } catch {}
  }, [items])

  const add = (movie) => {
    setItems((prev) => {
      const exists = prev.some((m) => m.imdbId === movie.imdbId)
      return exists ? prev : [...prev, movie]
    })
  }

  const remove = (imdbId) => {
    setItems((prev) => prev.filter((m) => m.imdbId !== imdbId))
  }

  const value = useMemo(() => ({ items, add, remove }), [items])

  return (
    <WatchListContext.Provider value={value}>{children}</WatchListContext.Provider>
  )
}


