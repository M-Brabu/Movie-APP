import { useEffect, useState } from "react";
import Navbar from "./Navbar";
import MovieCard from "./MovieCard";
import {
  fetchOmdbCategory,
  fetchTmdb,
  getWatchlist,
  OMDB_FALLBACK_GENRES,
  TMDB_IMG_W500,
  toggleWatchlistItem,
} from "./api";

const SORT_OPTIONS = [
  { value: "popularity.desc", label: "Most Popular" },
  { value: "vote_average.desc", label: "Highest Rated" },
  { value: "primary_release_date.desc", label: "Newest Releases" },
  { value: "revenue.desc", label: "Top Box Office" },
];

function GenreMovies() {
  const [genres, setGenres] = useState([]);
  const [selectedGenre, setSelectedGenre] = useState("");
  const [genreSource, setGenreSource] = useState("tmdb");
  const [sortBy, setSortBy] = useState("popularity.desc");
  const [year, setYear] = useState("");
  const [page, setPage] = useState(1);
  const [watchlist, setWatchlist] = useState(() => getWatchlist());

  const requestKey = selectedGenre
    ? `${genreSource}:${selectedGenre}:${sortBy}:${year.trim()}:${page}`
    : "";
  const [fetchState, setFetchState] = useState({
    key: "",
    movies: [],
    totalPages: 1,
    error: "",
  });

  const loading = Boolean(requestKey) && fetchState.key !== requestKey;
  const movies = fetchState.key === requestKey ? fetchState.movies : [];
  const totalPages = fetchState.key === requestKey ? fetchState.totalPages : 1;
  const error = fetchState.key === requestKey ? fetchState.error : "";

  useEffect(() => {
    const controller = new AbortController();

    fetchTmdb("/genre/movie/list", {}, controller.signal)
      .then((data) => {
        const list = Array.isArray(data.genres) ? data.genres : [];
        setGenreSource("tmdb");
        setGenres(list);
        if (list.length > 0) {
          setSelectedGenre((prev) => prev || String(list[0].id));
        }
      })
      .catch(() => {
        if (controller.signal.aborted) return;
        setGenreSource("omdb");
        setGenres(OMDB_FALLBACK_GENRES);
        setSelectedGenre(OMDB_FALLBACK_GENRES[0].id);
      });

    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (!selectedGenre) return;
    const controller = new AbortController();

    if (genreSource === "omdb") {
      const genreObj = OMDB_FALLBACK_GENRES.find((g) => g.id === selectedGenre);
      const query = genreObj ? genreObj.query : "Action";

      fetchOmdbCategory(query, page, controller.signal)
        .then(({ results, totalPages: pages }) => {
          setFetchState({
            key: requestKey,
            movies: results,
            totalPages: pages,
            error: "",
          });
        })
        .catch((err) => {
          if (!controller.signal.aborted) {
            setFetchState({
              key: requestKey,
              movies: [],
              totalPages: 1,
              error: err.message || "Could not load movies.",
            });
          }
        });

      return () => controller.abort();
    }

    const params = {
      with_genres: selectedGenre,
      sort_by: sortBy,
      page,
    };
    if (sortBy === "vote_average.desc") {
      params["vote_count.gte"] = 200;
    }
    if (year.trim().length === 4) {
      params.primary_release_year = year.trim();
    }

    fetchTmdb("/discover/movie", params, controller.signal)
      .then((data) => {
        const list = (Array.isArray(data.results) ? data.results : []).map((m) => ({
          id: m.id,
          title: m.title,
          posterUrl: m.poster_path ? `${TMDB_IMG_W500}${m.poster_path}` : "",
          rating: m.vote_average,
          year: m.release_date ? m.release_date.slice(0, 4) : "",
          overview: m.overview,
          source: "tmdb",
        }));
        setFetchState({
          key: requestKey,
          movies: list,
          totalPages: Math.min(data.total_pages || 1, 500),
          error: "",
        });
      })
      .catch((err) => {
        if (!controller.signal.aborted) {
          setFetchState({
            key: requestKey,
            movies: [],
            totalPages: 1,
            error: err.message || "Could not load movies for this genre.",
          });
        }
      });

    return () => controller.abort();
  }, [selectedGenre, genreSource, sortBy, year, page, requestKey]);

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

  const activeGenreName =
    genres.find((g) => String(g.id) === String(selectedGenre))?.name || "Genre";

  return (
    <div className="mh-page">
      <Navbar />

      <main className="mh-container">
        {genreSource === "omdb" && (
          <div className="mh-notice">
            TMDB is unreachable on this network — showing curated OMDb genre collections instead.
          </div>
        )}

        <div className="mh-page-head">
          <div>
            <span className="mh-eyebrow">Curated Discovery</span>
            <h1 className="mh-page-title">Browse by Genre</h1>
          </div>

          {genreSource === "tmdb" && (
            <div className="mh-filter-bar">
              <label className="mh-field">
                <span className="mh-field-label">Sort by</span>
                <select
                  className="mh-select"
                  value={sortBy}
                  onChange={(e) => {
                    setSortBy(e.target.value);
                    setPage(1);
                  }}
                >
                  {SORT_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </label>

              <label className="mh-field">
                <span className="mh-field-label">Year</span>
                <input
                  type="number"
                  min="1900"
                  max="2030"
                  placeholder="e.g. 2024"
                  className="mh-input mh-input-sm"
                  value={year}
                  onChange={(e) => {
                    setYear(e.target.value);
                    setPage(1);
                  }}
                />
              </label>
            </div>
          )}
        </div>

        <div className="mh-genre-pills" role="group" aria-label="Movie genres">
          {genres.map((genre) => {
            const isActive = String(genre.id) === String(selectedGenre);
            return (
              <button
                key={genre.id}
                type="button"
                onClick={() => {
                  setSelectedGenre(String(genre.id));
                  setPage(1);
                }}
                className={`mh-pill ${isActive ? "is-active" : ""}`}
              >
                {genre.name}
              </button>
            );
          })}
        </div>

        {loading && (
          <div className="mh-state-box" role="status">
            <div className="mh-spinner" aria-hidden="true" />
            <p>Finding {activeGenreName} movies...</p>
          </div>
        )}

        {error && (
          <div className="mh-state-box mh-state-error" role="alert">
            <p>{error}</p>
          </div>
        )}

        {!loading && !error && movies.length === 0 && selectedGenre && (
          <div className="mh-state-box">
            <p>No movies matched those filters. Try clearing the year filter.</p>
          </div>
        )}

        {!loading && !error && movies.length > 0 && (
          <>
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

            {totalPages > 1 && (
              <div className="mh-pagination">
                <button
                  type="button"
                  className="mh-btn mh-btn-ghost"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  ← Previous
                </button>
                <span className="mh-page-indicator">
                  Page {page} of {totalPages}
                </span>
                <button
                  type="button"
                  className="mh-btn mh-btn-ghost"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                >
                  Next →
                </button>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}

export default GenreMovies;
