import React from "react";
import "./Hero.css";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Pagination, Autoplay } from "swiper/modules";

// Import Swiper styles
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCircle, faCirclePlay } from "@fortawesome/free-solid-svg-icons";
import { Link } from "react-router-dom";

const Hero = ({ movies }) => {
    const getYouTubeId = (link) => {
        if (!link) return '';
        // handle full URLs or already-an-id
        const fromParam = link.includes('v=') ? link.split('v=')[1] : link;
        return fromParam.split('&')[0];
    };

    const safeMovies = Array.isArray(movies) ? movies : [];

    return (
        <div className="w-full bg-black">
            <div className="max-w-6xl mx-auto">
            <Swiper
                modules={[Navigation, Pagination, Autoplay]}
                navigation
                pagination={{ clickable: true }}
                autoplay={{ delay: 3000, disableOnInteraction: false }}
                loop={safeMovies.length > 1}
                spaceBetween={20}
                slidesPerView={1}
                breakpoints={{
                    0: { slidesPerView: 1 },
                    640: { slidesPerView: 1 },
                    768: { slidesPerView: 1 },
                    1024: { slidesPerView: 1 },
                }}
            >
                {safeMovies.map((movie, index) => {
                    const ytId = getYouTubeId(movie.trailerLink);
                    const bg = (movie.backdrops && movie.backdrops[0]) || '';
                    return (
                        <SwiperSlide key={index}>
                            <div className="movie-card-container">
                                <div className="movie-card relative" style={{ "--img": `url(${bg})` }}>
                                    
                                    {/* Gradient overlay at bottom 20% */}
                                    <div className="hero-gradient-overlay"></div>

                                    {/* Bottom content row */}
                                    <div className="movie-detail z-0">
                                        <Link
                                            to={`/movie/${movie.imdbId || movie.id || ''}`}
                                            className="movie-poster"
                                            style={{ display: "block" }}
                                        >
                                            <img src={movie.poster} alt={movie.title} />
                                        </Link>
                                        <div className="movie-title-play">
                                            <a
                                                href={ytId ? `https://www.youtube.com/watch?v=${ytId}` : "#"}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="play-btn"
                                                title="Watch Trailer"
                                            >
                                                <FontAwesomeIcon icon={faCirclePlay} size="2x" color="#FFD700" />
                                            </a>
                                        </div>
                                        {/* Removed Details button */}
                                    </div>
                                </div>
                            </div>
                        </SwiperSlide>
                    );
                })}
            </Swiper>
            </div>
        </div>
    );
};

export default Hero;
