import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Button, Modal, Form, Spinner, Alert } from 'react-bootstrap';
import { useWatchList } from '../context/WatchListContext';
import './TMDBMovieDetails.css';

const TMDBMovieDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [movie, setMovie] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showReview, setShowReview] = useState(false);
  const [reviewBody, setReviewBody] = useState("");
  const [posting, setPosting] = useState(false);
  const [postError, setPostError] = useState("");
  const { add } = useWatchList();

  // TMDB API configuration
  const TMDB_API_KEY = import.meta.env.VITE_TMDB_API_KEY || 'eyJhbGciOiJIUzI1NiJ9.eyJhdWQiOiJiNWZkYTllYzMyZWRhN2FhMmZkNmRmMmYwMzBiMGJiZiIsIm5iZiI6MTc1NTQ0MzY0Ny4yMzQsInN1YiI6IjY4YTFmMWJmNzQ3YzZjYTNmMzg2ZmQ4NCIsInNjb3BlcyI6WyJhcGlfcmVhZCJdLCJ2ZXJzaW9uIjoxfQ.V_AglykVHAzbLavW2qiguvYrwJq14QXmxZFIG3fvkiA';
  const TMDB_BASE_URL = 'https://api.themoviedb.org/3';
  const TMDB_IMAGE_BASE_URL = 'https://image.tmdb.org/t/p/w500';
  const TMDB_BACKDROP_BASE_URL = 'https://image.tmdb.org/t/p/w1280';

  useEffect(() => {
    const fetchMovieDetails = async () => {
      try {
        setLoading(true);
        setError(null);
        
        const response = await fetch(
          `${TMDB_BASE_URL}/movie/${id}?api_key=${TMDB_API_KEY}&append_to_response=credits,videos`
        );
        
        if (!response.ok) {
          throw new Error('Movie not found');
        }
        
        const data = await response.json();
        setMovie(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchMovieDetails();
    }
  }, [id, TMDB_API_KEY]);

  const handleAddReview = async (e) => {
    e.preventDefault();
    if (!reviewBody.trim()) return;
    
    setPosting(true);
    setPostError("");
    
    try {
      // Here you would typically save to your backend
      // For now, we'll just show a success message
      alert('Review added successfully! (This would be saved to your backend)');
      setReviewBody("");
      setShowReview(false);
    } catch (err) {
      setPostError('Failed to add review. Please try again.');
    } finally {
      setPosting(false);
    }
  };

  const getTrailerUrl = () => {
    if (movie?.videos?.results) {
      const trailer = movie.videos.results.find(video => 
        video.type === 'Trailer' && video.site === 'YouTube'
      );
      return trailer ? `https://www.youtube.com/watch?v=${trailer.key}` : null;
    }
    return null;
  };

  const getBackdropImages = () => {
    const backdrops = [];
    if (movie?.backdrop_path) {
      backdrops.push(`${TMDB_BACKDROP_BASE_URL}${movie.backdrop_path}`);
    }
    return backdrops;
  };

  if (loading) {
    return (
      <div className="tmdb-movie-details-loading">
        <Spinner animation="border" variant="primary" />
        <p>Loading movie details...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="tmdb-movie-details-error">
        <Alert variant="danger">
          <Alert.Heading>Error</Alert.Heading>
          <p>{error}</p>
          <Button variant="outline-danger" onClick={() => navigate('/')}>
            Go Back Home
          </Button>
        </Alert>
      </div>
    );
  }

  if (!movie) {
    return (
      <div className="tmdb-movie-details-error">
        <Alert variant="warning">
          <Alert.Heading>Movie Not Found</Alert.Heading>
          <p>The movie you're looking for doesn't exist.</p>
          <Button variant="outline-warning" onClick={() => navigate('/')}>
            Go Back Home
          </Button>
        </Alert>
      </div>
    );
  }

  const trailerUrl = getTrailerUrl();
  const backdrops = getBackdropImages();

  return (
    <div className="tmdb-movie-details">
      {/* Hero Section with Backdrop */}
      {movie.backdrop_path && (
        <div 
          className="tmdb-movie-hero"
          style={{
            backgroundImage: `linear-gradient(to bottom, rgba(0,0,0,0.3), rgba(0,0,0,0.8)), url(${TMDB_BACKDROP_BASE_URL}${movie.backdrop_path})`
          }}
        >
          <div className="tmdb-movie-hero-content">
            <div className="tmdb-movie-poster">
              <img 
                src={movie.poster_path ? `${TMDB_IMAGE_BASE_URL}${movie.poster_path}` : '/placeholder-movie.jpg'} 
                alt={movie.title}
                className="hero-poster"
              />
            </div>
            <div className="tmdb-movie-info">
              <h1 className="tmdb-movie-title">{movie.title}</h1>
              <div className="tmdb-movie-meta">
                <span className="tmdb-movie-year">
                  {movie.release_date ? new Date(movie.release_date).getFullYear() : 'N/A'}
                </span>
                <span className="tmdb-movie-rating">
                  ⭐ {movie.vote_average ? movie.vote_average.toFixed(1) : 'N/A'}/10
                </span>
                <span className="tmdb-movie-runtime">
                  {movie.runtime ? `${movie.runtime} min` : 'N/A'}
                </span>
              </div>
              <div className="tmdb-movie-genres">
                {movie.genres?.map(genre => (
                  <span key={genre.id} className="genre-tag">{genre.name}</span>
                ))}
              </div>
              <p className="tmdb-movie-overview">{movie.overview}</p>
              <div className="tmdb-movie-actions">
                {trailerUrl && (
                  <Button 
                    as="a" 
                    href={trailerUrl} 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    variant="warning" 
                    className="me-2"
                  >
                    Watch Trailer
                  </Button>
                )}
                <Button 
                  onClick={() => add(movie)} 
                  variant="outline-info" 
                  className="me-2"
                >
                  Add to Watchlist
                </Button>
                <Button 
                  onClick={() => setShowReview(true)} 
                  variant="outline-light"
                >
                  Add Review
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="tmdb-movie-content">
        <div className="container">
          {/* Backdrop Images */}
          {backdrops.length > 0 && (
            <div className="tmdb-movie-backdrops">
              <h3>Backdrop Images</h3>
              <div className="backdrop-grid">
                {backdrops.map((backdrop, index) => (
                  <img 
                    key={index} 
                    src={backdrop} 
                    alt={`${movie.title} backdrop ${index + 1}`}
                    className="backdrop-image"
                  />
                ))}
              </div>
            </div>
          )}

          {/* Cast Information */}
          {movie.credits?.cast && movie.credits.cast.length > 0 && (
            <div className="tmdb-movie-cast">
              <h3>Cast</h3>
              <div className="cast-grid">
                {movie.credits.cast.slice(0, 10).map(actor => (
                  <div key={actor.id} className="cast-member">
                    <img 
                      src={actor.profile_path ? `${TMDB_IMAGE_BASE_URL}${actor.profile_path}` : '/placeholder-actor.jpg'} 
                      alt={actor.name}
                      className="cast-photo"
                    />
                    <p className="cast-name">{actor.name}</p>
                    <p className="cast-character">{actor.character}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Add Review Modal */}
      <Modal show={showReview} onHide={() => setShowReview(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>Add Review for {movie.title}</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleAddReview}>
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
            <Button variant="secondary" onClick={() => setShowReview(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" disabled={posting}>
              {posting ? 'Posting...' : 'Post Review'}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </div>
  );
};

export default TMDBMovieDetails;
