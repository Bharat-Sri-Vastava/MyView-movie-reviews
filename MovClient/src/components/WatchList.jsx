import React from 'react'
import { useWatchList } from '../context/WatchListContext'
import { Button } from 'react-bootstrap'
import { Link } from 'react-router-dom'

const WatchList = () => {
  const { items, remove } = useWatchList()

  return (
    <div style={{padding: '1rem'}}>
      <h2>Watch List</h2>
      {(!items || items.length === 0) && <p>Your saved movies will appear here.</p>}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 16 }}>
        {items.map((m) => (
          <div key={m.imdbId || m.id} style={{ background: '#111', padding: 12, borderRadius: 8 }}>
            <img src={m.poster} alt={m.title} style={{ width: '100%', borderRadius: 6, marginBottom: 8 }} />
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <strong style={{ color: 'white' }}>{m.title}</strong>
            </div>
            <div style={{ marginTop: 8, display: 'flex', gap: 8 }}>
              <Button as={Link} to={`/movie/${m.imdbId || m.id || ''}`} size="sm" variant="outline-light">Details</Button>
              <Button onClick={() => remove(m.imdbId)} size="sm" variant="outline-danger">Remove</Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default WatchList



