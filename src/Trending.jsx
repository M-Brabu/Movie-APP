import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "./Navbar";
import MovieCard from "./MovieCard";
import {
  fetchOmdbCategory,
  fetchTmdb,
  getWatchlist,
  OMDB_CATEGORY_QUERIES,
  TMDB_IMG_ORIGINAL,
  TMDB_IMG_W500,
  toggleWatchlistItem,
} from "./api";

const CATEGORIES = [
  { id: "trending", label: "Trending" },
  { id: "now_playing", label: "Now Playing" },
  { id: "popular", label: "Popular" },
  { id: "top_rated", label: "Top Rated" },
  { id: "upcoming", label: "Upcoming" },
];

function Trending() {
  const [category, setCategory] = useState("trending");
  const [timeWindow, setTimeWindow] = useState("week");
  const [watchlist, setWatchlist] = useState(() => getWatchlist());
  const [retryTick, setRetryTick] = useState(0);

  const requestKey = `${category}:${timeWindow}:${retryTick}`;
  const [fetchState, setFetchState] = useState({
    key: "",
    movies: [],
    source: "tmdb",
    error: "",
  });

  const loading = fetchState.key !== requestKey;
  const movies = fetchState.key === requestKey ? fetchState.movies : [];
  const source = fetchState.key === requestKey ? fetchState.source : "tmdb";
  const error = fetchState.key === requestKey ? fetchState.error : "";

  useEffect(() => {
    const controller = new AbortController();

    const path =
      category === "trending"
        ? `/trending/movie/${timeWindow}`
        : `/movie/${category}`;

    fetchTmdb(path, { page: 1 }, controller.signal)
      .then((data) => {
        const list = (Array.isArray(data.results) ? data.results : []).map((m) => ({
          id: m.id,
          title: m.title,
          posterUrl: m.poster_path ? `${TMDB_IMG_W500}${m.poster_path}` : "",
          backdropUrl: m.backdrop_path
            ? `${TMDB_IMG_ORIGINAL}${m.backdrop_path}`
            : "",
          rating: m.vote_average,
          year: m.release_date ? m.release_date.slice(0, 4) : "",
          overview: m.overview,
          source: "tmdb",
        }));
        setFetchState({
          key: requestKey,
          movies: list,
          source: "tmdb",
          error: "",
        });
      })
      .catch((tmdbErr) => {
        if (controller.signal.aborted) return;
        const fallbackQuery = OMDB_CATEGORY_QUERIES[category] || "Batman";
        fetchOmdbCategory(fallbackQuery, 1, controller.signal)
          .then(({ results }) => {
            setFetchState({
              key: requestKey,
              movies: results,
              source: "omdb",
              error: "",
            });
          })
          .catch((omdbErr) => {
            if (!controller.signal.aborted) {
              setFetchState({
                key: requestKey,
                movies: [],
                source: "tmdb",
                error: omdbErr.message || tmdbErr.message || "Could not load movies.",
              });
            }
          });
      });

    return () => controller.abort();
  }, [category, timeWindow, requestKey]);

  const savedIds = new Set(watchlist.map((item) => String(item.id)));

  const handleToggleWatchlist = (movie) => {
    const item =
      movie.source === "omdb"
        ? {
            id: `omdb-${movie.imdbID}`,
            source: "omdb",
            imdbID: movie.imdbID,
            title: movie.title,
            posterUrl: movie.posterUrl,
            year: movie.year,
          }
        : {
            id: `tmdb-${movie.id}`,
            source: "tmdb",
            tmdbId: movie.id,
            title: movie.title,
            posterUrl: movie.posterUrl,
            rating: movie.rating,
            year: movie.year,
          };
    setWatchlist(toggleWatchlistItem(item));
  };

  const heroMovie = movies[0];

  return (
    <div className="mh-page">
      <Navbar />

      <main className="mh-container">
        {!loading && !error && source === "omdb" && (
          <div className="mh-notice">
            TMDB is unreachable on this network — showing curated OMDb titles instead.
          </div>
        )}

        {!loading && !error && heroMovie && (
          <section
            className="mh-hero"
            style={
              heroMovie.backdropUrl
                ? {
                    backgroundImage: `linear-gradient(90deg, rgba(16,17,22,0.96) 0%, rgba(16,17,22,0.78) 55%, rgba(16,17,22,0.45) 100%), url(${heroMovie.backdropUrl})`,
                  }
                : undefined
            }
          >
            <div className="mh-hero-content">
              <span className="mh-eyebrow">Featured Spotlight</span>
              <h1 className="mh-hero-title">{heroMovie.title}</h1>
              <div className="mh-hero-meta">
                {heroMovie.rating > 0 && (
                  <span className="mh-badge-gold">
                    ★ {heroMovie.rating.toFixed(1)}
                  </span>
                )}
                {heroMovie.year && <span>{heroMovie.year}</span>}
              </div>
              {heroMovie.overview && (
                <p className="mh-hero-overview">{heroMovie.overview}</p>
              )}
              <div className="mh-hero-actions">
                <Link
                  to={
                    heroMovie.source === "omdb"
                      ? `/Detailer/${heroMovie.imdbID}`
                      : `/movie/${heroMovie.id}`
                  }
                  className="mh-btn mh-btn-primary"
                >
                  Explore Movie
                </Link>
                <button
                  type="button"
                  className="mh-btn mh-btn-ghost"
                  onClick={() => handleToggleWatchlist(heroMovie)}
                >
                  {savedIds.has(`${heroMovie.source}-${heroMovie.id}`)
                    ? "✓ In Watchlist"
                    : "+ Add to Watchlist"}
                </button>
              </div>
            </div>
          </section>
        )}

        <header className="mh-section-header">
          <div className="mh-tabs" role="tablist" aria-label="Movie categories">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={category === cat.id}
                className={`mh-tab ${category === cat.id ? "is-active" : ""}`}
                onClick={() => setCategory(cat.id)}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {category === "trending" && source === "tmdb" && (
            <div className="mh-segmented" role="group" aria-label="Trending window">
              <button
                type="button"
                className={`mh-seg-btn ${timeWindow === "day" ? "is-active" : ""}`}
                onClick={() => setTimeWindow("day")}
              >
                Today
              </button>
              <button
                type="button"
                className={`mh-seg-btn ${timeWindow === "week" ? "is-active" : ""}`}
                onClick={() => setTimeWindow("week")}
              >
                This Week
              </button>
            </div>
          )}
        </header>

        {loading && (
          <div className="mh-state-box" role="status">
            <div className="mh-spinner" aria-hidden="true" />
            <p>Loading movies...</p>
          </div>
        )}

        {error && (
          <div className="mh-state-box mh-state-error" role="alert">
            <p>{error}</p>
            <button
              type="button"
              className="mh-btn mh-btn-primary"
              onClick={() => setRetryTick((t) => t + 1)}
            >
              Try Again
            </button>
          </div>
        )}

        {!loading && !error && (
          <div className="mh-grid">
            {movies.map((movie) => {
              const keyId = `${movie.source}-${movie.id}`;
              return (
                <MovieCard
                  key={keyId}
                  title={movie.title}
                  posterUrl={movie.posterUrl}
                  rating={movie.rating}
                  year={movie.year}
                  overview={movie.overview}
                  to={
                    movie.source === "omdb"
                      ? `/Detailer/${movie.imdbID}`
                      : `/movie/${movie.id}`
                  }
                  saved={savedIds.has(keyId)}
                  onToggleSave={() => handleToggleWatchlist(movie)}
                />
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}

export default Trending;
