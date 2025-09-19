import { useEffect, useState } from "react";
import Hero from "../hero/Hero";
import api from "../../api/axiosConfig";

const Home = () => {
  const [movies, setMovies] = useState([]);

  useEffect(() => {
    api.get("/v1/movies")
      .then(response => setMovies(response.data))
      .catch(error => console.error("Error fetching movies:", error));
  }, []);

  return (
    <Hero movies={movies} />
  );
};

export default Home;
