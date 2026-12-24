import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Navbar from "./Navbar";
import noimage from "./assets/no image.svg";
import { fetchOmdb, getWatchlist, toggleWatchlistItem } from "./api";

function Detailer() {
  const { imdbId } = useParams();
  const navigate = useNavigate();
  const [watchlist, setWatchlist] = useState(() => getWatchlist());
  const [fetchState, setFetchState] = useState({
    id: "",
    movie: null,
    error: "",
  });

  const loading = fetchState.id !== imdbId;
  const moviedetail = fetchState.id === imdbId ? fetchState.movie : null;
  const error = fetchState.id === imdbId ? fetchState.error : "";

  useEffect(() => {
    const controller = new AbortController();

    fetchOmdb({ i: imdbId, plot: "full" }, controller.signal)
      .then((data) => {
        if (data.Response === "False") {
          setFetchState({
            id: imdbId,
            movie: null,
            error: data.Error || "Movie details not found.",
          });
        } else {
          setFetchState({ id: imdbId, movie: data, error: "" });
        }
      })
      .catch((err) => {
        if (err.name !== "AbortError") {
          setFetchState({
            id: imdbId,
            movie: null,
            error: err.message || "Could not load movie details.",
          });
        }
      });

    return () => controller.abort();
  }, [imdbId]);

  const isSaved = watchlist.some((item) => item.id === `omdb-${imdbId}`);

  const handleToggleWatchlist = () => {
    if (!moviedetail) return;
    const next = toggleWatchlistItem({
      id: `omdb-${moviedetail.imdbID}`,
      source: "omdb",
      imdbID: moviedetail.imdbID,
      title: moviedetail.Title,
      posterUrl:
        moviedetail.Poster && moviedetail.Poster !== "N/A"
          ? moviedetail.Poster
          : "",
      year: moviedetail.Year,
    });
    setWatchlist(next);
  };

  const genres =
    moviedetail?.Genre && moviedetail.Genre !== "N/A"
      ? moviedetail.Genre.split(",").map((g) => g.trim())
      : [];

  return (
    <div className="mh-page">
      <Navbar />

      <main className="mh-container">
        <button
          type="button"
          className="mh-back-btn"
          onClick={() => navigate(-1)}
        >
          ← Back
        </button>

        {loading && (
          <div className="mh-state-box" role="status">
            <div className="mh-spinner" aria-hidden="true" />
            <p>Loading title details...</p>
          </div>
        )}

        {error && (
          <div className="mh-state-box mh-state-error" role="alert">
            <p>{error}</p>
          </div>
        )}

        {!loading && !error && moviedetail && (
          <section className="mh-detail-hero">
            <div className="mh-detail-grid">
              <img
                src={
                  moviedetail.Poster && moviedetail.Poster !== "N/A"
                    ? moviedetail.Poster
                    : noimage
                }
                alt={moviedetail.Title}
                className="mh-detail-poster"
              />

              <div className="mh-detail-info">
                <div className="mh-detail-badges">
                  {moviedetail.imdbRating && moviedetail.imdbRating !== "N/A" && (
                    <span className="mh-badge-gold">
                      IMDb ★ {moviedetail.imdbRating}
                    </span>
                  )}
                  {moviedetail.Rated && moviedetail.Rated !== "N/A" && (
                    <span className="mh-badge-muted">{moviedetail.Rated}</span>
                  )}
                  {moviedetail.Runtime && moviedetail.Runtime !== "N/A" && (
                    <span className="mh-badge-muted">{moviedetail.Runtime}</span>
                  )}
                  {moviedetail.Year && (
                    <span className="mh-badge-muted">{moviedetail.Year}</span>
                  )}
                </div>

                <h1 className="mh-detail-title">{moviedetail.Title}</h1>

                {genres.length > 0 && (
                  <div className="mh-tag-row">
                    {genres.map((g) => (
                      <span key={g} className="mh-tag">
                        {g}
                      </span>
                    ))}
                  </div>
                )}

                {moviedetail.Plot && moviedetail.Plot !== "N/A" && (
                  <p className="mh-detail-overview">{moviedetail.Plot}</p>
                )}

                <div className="mh-hero-actions">
                  <button
                    type="button"
                    className="mh-btn mh-btn-primary"
                    onClick={handleToggleWatchlist}
                  >
                    {isSaved ? "✓ Saved in Watchlist" : "+ Add to Watchlist"}
                  </button>
                </div>

                {Array.isArray(moviedetail.Ratings) &&
                  moviedetail.Ratings.length > 0 && (
                    <div className="mh-ratings-strip">
                      {moviedetail.Ratings.map((r) => (
                        <div key={r.Source} className="mh-rating-box">
                          <span className="mh-rating-source">{r.Source}</span>
                          <span className="mh-rating-value">{r.Value}</span>
                        </div>
                      ))}
                    </div>
                  )}

                <dl className="mh-facts-grid">
                  <div>
                    <dt>Director</dt>
                    <dd>{moviedetail.Director || "N/A"}</dd>
                  </div>
                  <div>
                    <dt>Writer</dt>
                    <dd>{moviedetail.Writer || "N/A"}</dd>
                  </div>
                  <div>
                    <dt>Cast</dt>
                    <dd>{moviedetail.Actors || "N/A"}</dd>
                  </div>
                  <div>
                    <dt>Language</dt>
                    <dd>{moviedetail.Language || "N/A"}</dd>
                  </div>
                  <div>
                    <dt>Country</dt>
                    <dd>{moviedetail.Country || "N/A"}</dd>
                  </div>
                  <div>
                    <dt>Released</dt>
                    <dd>{moviedetail.Released || "N/A"}</dd>
                  </div>
                  {moviedetail.BoxOffice && moviedetail.BoxOffice !== "N/A" && (
                    <div>
                      <dt>Box Office</dt>
                      <dd>{moviedetail.BoxOffice}</dd>
                    </div>
                  )}
                  {moviedetail.Awards && moviedetail.Awards !== "N/A" && (
                    <div>
                      <dt>Awards</dt>
                      <dd>{moviedetail.Awards}</dd>
                    </div>
                  )}
                </dl>
              </div>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

export default Detailer;
