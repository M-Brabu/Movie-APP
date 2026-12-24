import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Navbar from "./Navbar";
import MovieCard from "./MovieCard";
import noimage from "./assets/no image.svg";
import {
  fetchTmdb,
  getWatchlist,
  TMDB_IMG_ORIGINAL,
  TMDB_IMG_W500,
  toggleWatchlistItem,
} from "./api";

function TmdbDetail() {
  const { tmdbId } = useParams();
  const navigate = useNavigate();
  const [showTrailer, setShowTrailer] = useState(false);
  const [watchlist, setWatchlist] = useState(() => getWatchlist());
  const [fetchState, setFetchState] = useState({
    id: "",
    movie: null,
    error: "",
  });

  const loading = fetchState.id !== tmdbId;
  const movie = fetchState.id === tmdbId ? fetchState.movie : null;
  const error = fetchState.id === tmdbId ? fetchState.error : "";

  useEffect(() => {
    const controller = new AbortController();

    fetchTmdb(
      `/movie/${tmdbId}`,
      { append_to_response: "videos,credits,recommendations,watch/providers" },
      controller.signal
    )
      .then((data) => {
        setShowTrailer(false);
        setFetchState({ id: tmdbId, movie: data, error: "" });
      })
      .catch((err) => {
        if (err.name !== "AbortError") {
          setFetchState({
            id: tmdbId,
            movie: null,
            error: err.message || "Could not load movie details.",
          });
        }
      });

    return () => controller.abort();
  }, [tmdbId]);

  const savedIds = new Set(watchlist.map((item) => String(item.id)));

  const handleToggleSave = (item) => {
    const next = toggleWatchlistItem({
      id: `tmdb-${item.id}`,
      source: "tmdb",
      tmdbId: item.id,
      title: item.title,
      posterUrl: item.poster_path ? `${TMDB_IMG_W500}${item.poster_path}` : "",
      rating: item.vote_average,
      year: item.release_date ? item.release_date.slice(0, 4) : "",
    });
    setWatchlist(next);
  };

  const trailer = movie?.videos?.results?.find(
    (v) => v.site === "YouTube" && (v.type === "Trailer" || v.type === "Teaser")
  );
  const cast = movie?.credits?.cast?.slice(0, 8) || [];
  const recommendations = movie?.recommendations?.results?.slice(0, 8) || [];
  const providersMap = movie?.["watch/providers"]?.results || {};
  const regionProviders = providersMap.IN || providersMap.US || null;
  const streamingList = regionProviders?.flatrate || regionProviders?.rent || [];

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
            <p>Loading movie details...</p>
          </div>
        )}

        {error && (
          <div className="mh-state-box mh-state-error" role="alert">
            <p>{error}</p>
          </div>
        )}

        {!loading && !error && movie && (
          <>
            <section
              className="mh-detail-hero"
              style={
                movie.backdrop_path
                  ? {
                      backgroundImage: `linear-gradient(180deg, rgba(16,17,22,0.72) 0%, rgba(16,17,22,0.96) 100%), url(${TMDB_IMG_ORIGINAL}${movie.backdrop_path})`,
                    }
                  : undefined
              }
            >
              <div className="mh-detail-grid">
                <img
                  src={
                    movie.poster_path
                      ? `${TMDB_IMG_W500}${movie.poster_path}`
                      : noimage
                  }
                  alt={movie.title}
                  className="mh-detail-poster"
                />

                <div className="mh-detail-info">
                  <div className="mh-detail-badges">
                    {movie.vote_average > 0 && (
                      <span className="mh-badge-gold">
                        ★ {movie.vote_average.toFixed(1)}
                      </span>
                    )}
                    {movie.release_date && (
                      <span className="mh-badge-muted">
                        {movie.release_date.slice(0, 4)}
                      </span>
                    )}
                    {movie.runtime > 0 && (
                      <span className="mh-badge-muted">{movie.runtime} min</span>
                    )}
                  </div>

                  <h1 className="mh-detail-title">{movie.title}</h1>
                  {movie.tagline && (
                    <p className="mh-detail-tagline">“{movie.tagline}”</p>
                  )}

                  {Array.isArray(movie.genres) && movie.genres.length > 0 && (
                    <div className="mh-tag-row">
                      {movie.genres.map((g) => (
                        <span key={g.id} className="mh-tag">
                          {g.name}
                        </span>
                      ))}
                    </div>
                  )}

                  {movie.overview && (
                    <p className="mh-detail-overview">{movie.overview}</p>
                  )}

                  <div className="mh-hero-actions">
                    {trailer && (
                      <button
                        type="button"
                        className="mh-btn mh-btn-primary"
                        onClick={() => setShowTrailer((prev) => !prev)}
                      >
                        {showTrailer ? "Hide Trailer" : "▶ Watch Trailer"}
                      </button>
                    )}

                    <button
                      type="button"
                      className="mh-btn mh-btn-ghost"
                      onClick={() => handleToggleSave(movie)}
                    >
                      {savedIds.has(`tmdb-${movie.id}`)
                        ? "✓ Saved in Watchlist"
                        : "+ Add to Watchlist"}
                    </button>
                  </div>

                  {streamingList.length > 0 && (
                    <div className="mh-providers">
                      <span className="mh-providers-label">
                        Available to stream / rent:
                      </span>
                      <div className="mh-providers-list">
                        {streamingList.map((prov) => (
                          <div key={prov.provider_id} className="mh-provider-chip">
                            {prov.logo_path && (
                              <img
                                src={`https://image.tmdb.org/t/p/w45${prov.logo_path}`}
                                alt={prov.provider_name}
                                className="mh-provider-logo"
                              />
                            )}
                            <span>{prov.provider_name}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </section>

            {showTrailer && trailer && (
              <section className="mh-trailer-box">
                <div className="mh-trailer-aspect">
                  <iframe
                    src={`https://www.youtube.com/embed/${trailer.key}`}
                    title={`${movie.title} Trailer`}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>
              </section>
            )}

            {cast.length > 0 && (
              <section className="mh-sub-section">
                <h2 className="mh-section-title">Top Cast</h2>
                <div className="mh-cast-grid">
                  {cast.map((person) => (
                    <div key={person.cast_id || person.id} className="mh-cast-card">
                      <img
                        src={
                          person.profile_path
                            ? `${TMDB_IMG_W500}${person.profile_path}`
                            : noimage
                        }
                        alt={person.name}
                        className="mh-cast-img"
                        loading="lazy"
                      />
                      <div className="mh-cast-info">
                        <div className="mh-cast-name">{person.name}</div>
                        <div className="mh-cast-role">{person.character}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {recommendations.length > 0 && (
              <section className="mh-sub-section">
                <h2 className="mh-section-title">More Like This</h2>
                <div className="mh-grid">
                  {recommendations.map((rec) => (
                    <MovieCard
                      key={rec.id}
                      id={rec.id}
                      title={rec.title}
                      posterUrl={
                        rec.poster_path
                          ? `${TMDB_IMG_W500}${rec.poster_path}`
                          : ""
                      }
                      rating={rec.vote_average}
                      year={rec.release_date ? rec.release_date.slice(0, 4) : ""}
                      overview={rec.overview}
                      to={`/movie/${rec.id}`}
                      saved={savedIds.has(`tmdb-${rec.id}`)}
                      onToggleSave={() => handleToggleSave(rec)}
                    />
                  ))}
                </div>
              </section>
            )}
          </>
        )}
      </main>
    </div>
  );
}

export default TmdbDetail;
