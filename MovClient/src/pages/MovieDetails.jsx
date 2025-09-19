import React, { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import api from '../api/axiosConfig'
import { Button, Modal, Form } from 'react-bootstrap'
import { useWatchList } from '../context/WatchListContext'

const MovieDetails = () => {
  const { id } = useParams()
  const [movie, setMovie] = useState(null)
  const [showReview, setShowReview] = useState(false)
  const [showReviews, setShowReviews] = useState(false)
  const [reviews, setReviews] = useState([])
  const [reviewBody, setReviewBody] = useState("")
  const [posting, setPosting] = useState(false)
  const [postError, setPostError] = useState("")
  const [loadingReviews, setLoadingReviews] = useState(false)
  const { add } = useWatchList()

  const fetchReviews = async () => {
    if (!movie) return
    setLoadingReviews(true)
    try {
      // Reviews are embedded in the movie object as reviewIds
      const reviewsData = movie.reviewIds || []
      setReviews(reviewsData)
    } catch (error) {
      console.error('Error fetching reviews:', error)
      setReviews([])
    } finally {
      setLoadingReviews(false)
    }
  }

  const handleShowReviews = () => {
    setShowReviews(true)
    if (reviews.length === 0) {
      fetchReviews()
    }
  }

  useEffect(() => {
    let isMounted = true
    const fetchMovie = async () => {
      try {
        const { data } = await api.get(`/v1/movies/${id}`)
        if (isMounted) setMovie(data)
      } catch (e) {
        try {
          const { data } = await api.get('/v1/movies')
          const found = (data || []).find((m) => m.imdbId === id)
          if (isMounted) setMovie(found || null)
        } catch {}
      }
    }
    fetchMovie()
    return () => { isMounted = false }
  }, [id])

  if (!movie) {
    return (
      <div style={{ padding: '1rem' }}>
        <h3>Loading...</h3>
      </div>
    )
  }

  return (
    <div className="movie-details-container" style={{ padding: '1rem' }}>
      <div className="movie-details-poster" style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
        <img src={movie.poster} alt={movie.title} style={{ width: 200, borderRadius: 8 }} />
      </div>
      <h2 className="movie-details-title" style={{ margin: '0.5rem 0' }}>{movie.title}</h2>
      <div className="movie-details-meta" style={{ margin: '0.5rem 0' }}>
        <span className="movie-details-release" style={{ marginRight: '1rem' }}>
            {movie.releaseDate ? `Release: ${movie.releaseDate}` : ""}
        </span>
        <span className="movie-details-genre">
            {movie.genre ? `Genre: ${movie.genre}` : ""}
        </span>
      </div>
      <p className="movie-details-description" style={{ margin: '0.5rem 0' }}>{movie.description}</p>
      <div style={{ margin: '0.5rem 0' }}>
        <Button as={'a'} href={`https://www.youtube.com/watch?v=${(movie.trailerLink || '').split('v=').pop().split('&')[0]}`} target="_blank" rel="noopener noreferrer" variant="warning" className="me-2">Watch Trailer</Button>
        <Button onClick={() => add(movie)} variant="outline-info" className="me-2">Add to Watchlist</Button>
        <Button onClick={() => setShowReview(true)} variant="outline-light" className="me-2">Add Review</Button>
        <Button onClick={handleShowReviews} variant="outline-success">Reviews</Button>
      </div>
      {Array.isArray(movie.backdrops) && movie.backdrops.length > 0 && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 12, marginTop: 16 }}>
          {movie.backdrops.slice(0, 6).map((b, i) => (
            <img key={i} src={b} alt={`backdrop-${i}`} style={{ width: '100%', borderRadius: 6 }} />
          ))}
        </div>
      )}

      {/* Add Review Modal */}
      <Modal show={showReview} onHide={() => setShowReview(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>Add Review</Modal.Title>
        </Modal.Header>
        <Form
          onSubmit={async (e) => {
            e.preventDefault()
            if (!reviewBody.trim()) return
            setPosting(true)
            setPostError("")
            try {
              const payload = { reviewBody: reviewBody.trim(), imdbId: movie.imdbId }
              const res = await api.post('/v1/reviews', JSON.stringify(payload))
              setReviewBody("")
              setShowReview(false)
              // Refresh movie data to get updated reviews
              const { data } = await api.get(`/v1/movies/${movie.imdbId}`)
              setMovie(data)
            } catch (err) {
              const msg = err?.response?.data?.message || err?.message || 'Failed to add review.'
              setPostError(msg)
            } finally {
              setPosting(false)
            }
          }}
        >
          <Modal.Body>
            <Form.Group>
              <Form.Label>Your Review</Form.Label>
              <Form.Control
                as="textarea"
                rows={4}
                placeholder="Write your thoughts about the movie..."
                value={reviewBody}
                onChange={(e) => setReviewBody(e.target.value)}
              />
            </Form.Group>
            {postError && <div className="text-danger mt-2">{postError}</div>}
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowReview(false)}>Cancel</Button>
            <Button type="submit" variant="primary" disabled={posting}>{posting ? 'Posting…' : 'Post Review'}</Button>
          </Modal.Footer>
        </Form>
      </Modal>

      {/* Reviews Modal */}
      <Modal show={showReviews} onHide={() => setShowReviews(false)} size="lg" centered>
        <Modal.Header closeButton>
          <Modal.Title>Reviews for {movie.title}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {loadingReviews ? (
            <div className="text-center">
              <div className="spinner-border text-primary" role="status">
                <span className="visually-hidden">Loading...</span>
              </div>
              <p className="mt-2">Loading reviews...</p>
            </div>
          ) : reviews.length === 0 ? (
            <div className="text-center text-muted">
              <p>No reviews yet. Be the first to write a review!</p>
            </div>
          ) : (
            <div className="reviews-container" style={{ maxHeight: '400px', overflowY: 'auto' }}>
              {reviews.map((review, index) => (
                <div key={index} className="review-item mb-3 p-3 border rounded" style={{ backgroundColor: '#f8f9fa' }}>
                  <div className="d-flex justify-content-between align-items-start mb-2">
                    <small className="text-muted">
                      Anonymous • {new Date().toLocaleDateString()}
                    </small>
                  </div>
                  <p className="mb-0" style={{ whiteSpace: 'pre-wrap' }}>{review.body}</p>
                </div>
              ))}
            </div>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowReviews(false)}>Close</Button>
          <Button variant="primary" onClick={() => { setShowReviews(false); setShowReview(true); }}>Write a Review</Button>
        </Modal.Footer>
      </Modal>
    </div>
  )
}

export default MovieDetails



