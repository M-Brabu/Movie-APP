import { useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "./Navbar";
import errorimg from "./assets/errorimg.svg";
import noimage from "./assets/no image.svg";
import {
  addRecentSearch,
  clearRecentSearches,
  fetchOmdb,
  getRecentSearches,
  getWatchlist,
  toggleWatchlistItem,
} from "./api";

function Search() {
  const [query, setQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [yearFilter, setYearFilter] = useState("");
  const [page, setPage] = useState(1);
  const [totalResults, setTotalResults] = useState(0);
  const [movieList, setMovieList] = useState([]);
  const [notFoundMsg, setNotFoundMsg] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [recentSearches, setRecentSearches] = useState(() => getRecentSearches());
  const [watchlist, setWatchlist] = useState(() => getWatchlist());

  const runSearch = async (searchText, targetPage = 1, type = typeFilter, year = yearFilter) => {
    const clean = searchText.trim();
    if (!clean) {
      setError("Please enter a movie or series title to search.");
      return;
    }

    setLoading(true);
    setError("");
    setNotFoundMsg("");
    setHasSearched(true);
    setPage(targetPage);

    try {
      const data = await fetchOmdb({
        s: clean,
        type: type || undefined,
        y: year.trim() || undefined,
        page: targetPage,
      });

      if (data.Response === "False") {
        setMovieList([]);
        setTotalResults(0);
        setNotFoundMsg(data.Error || "Movie not found.");
      } else {
        setMovieList(Array.isArray(data.Search) ? data.Search : []);
        setTotalResults(Number(data.totalResults) || 0);
        setRecentSearches(addRecentSearch(clean));
      }
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
      setMovieList([]);
      setTotalResults(0);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    runSearch(query, 1);
  };

  const savedIds = new Set(watchlist.map((item) => String(item.id)));
  const totalPages = Math.ceil(totalResults / 10);

  const handleToggleWatchlist = (movie) => {
    const next = toggleWatchlistItem({
      id: `omdb-${movie.imdbID}`,
      source: "omdb",
      imdbID: movie.imdbID,
      title: movie.Title,
      posterUrl: movie.Poster && movie.Poster !== "N/A" ? movie.Poster : "",
      year: movie.Year,
    });
    setWatchlist(next);
  };

  return (
    <div className="mh-page">
      <Navbar />

      <main className="mh-container">
        <section className="mh-search-hero">
          <span className="mh-eyebrow">OMDb Archive</span>
          <h1 className="mh-page-title">Find Any Film or Series</h1>
          <p className="mh-subtitle">
            Search across movies, series, and episodes by title, type, and release year.
          </p>

          <form className="mh-search-form" onSubmit={handleSubmit}>
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search titles like Inception, Interstellar, Breaking Bad..."
              className="mh-input mh-search-input"
              aria-label="Movie title"
            />

            <select
              className="mh-select"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              aria-label="Media type"
            >
              <option value="">All Types</option>
              <option value="movie">Movies</option>
              <option value="series">Series</option>
              <option value="episode">Episodes</option>
            </select>

            <input
              type="number"
              min="1900"
              max="2030"
              value={yearFilter}
              onChange={(e) => setYearFilter(e.target.value)}
              placeholder="Year"
              className="mh-input mh-input-sm"
              aria-label="Release year"
            />

            <button type="submit" className="mh-btn mh-btn-primary">
              Search
            </button>
          </form>

          {recentSearches.length > 0 && (
            <div className="mh-recent-row">
              <span className="mh-recent-label">Recent:</span>
              {recentSearches.map((item) => (
                <button
                  key={item}
                  type="button"
                  className="mh-chip"
                  onClick={() => {
                    setQuery(item);
                    runSearch(item, 1);
                  }}
                >
                  {item}
                </button>
              ))}
              <button
                type="button"
                className="mh-chip-clear"
                onClick={() => setRecentSearches(clearRecentSearches())}
              >
                Clear
              </button>
            </div>
          )}
        </section>

        {loading && (
          <div className="mh-state-box" role="status">
            <div className="mh-spinner" aria-hidden="true" />
            <p>Searching OMDb archive...</p>
          </div>
        )}

        {error && (
          <div className="mh-state-box mh-state-error" role="alert">
            <p>{error}</p>
          </div>
        )}

        {!loading && !error && notFoundMsg && (
          <div className="mh-state-box">
            <img src={errorimg} alt="No results" className="mh-empty-img" />
            <h3>{notFoundMsg}</h3>
            <p>Check the spelling or try removing the year/type filter.</p>
          </div>
        )}

        {!loading && !error && hasSearched && movieList.length > 0 && (
          <>
            <p className="mh-results-count">
              Showing {movieList.length} of {totalResults} results
            </p>

            <div className="mh-grid">
              {movieList.map((movie) => {
                const isSaved = savedIds.has(`omdb-${movie.imdbID}`);
                return (
                  <article className="mh-card" key={movie.imdbID}>
                    <div className="mh-card-poster-wrap">
                      <Link to={`/Detailer/${movie.imdbID}`} className="mh-card-link">
                        <img
                          className="mh-card-poster"
                          src={movie.Poster === "N/A" ? noimage : movie.Poster}
                          alt={movie.Title}
                          loading="lazy"
                        />
                      </Link>
                      <span className="mh-rating-pill mh-type-pill">
                        {movie.Type}
                      </span>
                      <button
                        type="button"
                        className={`mh-save-btn ${isSaved ? "is-saved" : ""}`}
                        onClick={() => handleToggleWatchlist(movie)}
                      >
                        {isSaved ? "✓ Saved" : "+ Watchlist"}
                      </button>
                    </div>

                    <div className="mh-card-body">
                      <div className="mh-card-meta">
                        <span className="mh-card-year">{movie.Year}</span>
                        <span className="mh-imdb-tag">{movie.imdbID}</span>
                      </div>
                      <h2 className="mh-card-title">
                        <Link
                          to={`/Detailer/${movie.imdbID}`}
                          className="mh-card-title-link"
                        >
                          {movie.Title}
                        </Link>
                      </h2>
                      <Link
                        to={`/Detailer/${movie.imdbID}`}
                        className="mh-btn mh-btn-ghost mh-btn-sm"
                      >
                        View Details →
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>

            {totalPages > 1 && (
              <div className="mh-pagination">
                <button
                  type="button"
                  className="mh-btn mh-btn-ghost"
                  disabled={page <= 1}
                  onClick={() => runSearch(query, page - 1)}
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
                  onClick={() => runSearch(query, page + 1)}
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

export default Search;
