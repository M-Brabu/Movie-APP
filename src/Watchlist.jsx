import { useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "./Navbar";
import MovieCard from "./MovieCard";
import { getWatchlist, toggleWatchlistItem } from "./api";

function Watchlist() {
  const [items, setItems] = useState(() => getWatchlist());

  const handleRemove = (item) => {
    const next = toggleWatchlistItem(item);
    setItems(next);
  };

  return (
    <div className="mh-page">
      <Navbar />

      <main className="mh-container">
        <div className="mh-page-head">
          <div>
            <span className="mh-eyebrow">Personal Collection</span>
            <h1 className="mh-page-title">Your Watchlist</h1>
          </div>
          {items.length > 0 && (
            <span className="mh-badge-muted">
              {items.length} {items.length === 1 ? "title" : "titles"} saved
            </span>
          )}
        </div>

        {items.length === 0 ? (
          <div className="mh-state-box">
            <h3>Your watchlist is empty</h3>
            <p>
              Save movies from Trending, Genre Discovery, or Search to keep track
              of what to watch next.
            </p>
            <div className="mh-hero-actions">
              <Link to="/" className="mh-btn mh-btn-primary">
                Browse Trending
              </Link>
              <Link to="/Search" className="mh-btn mh-btn-ghost">
                Search OMDb
              </Link>
            </div>
          </div>
        ) : (
          <div className="mh-grid">
            {items.map((item) => {
              const target =
                item.source === "omdb"
                  ? `/Detailer/${item.imdbID}`
                  : `/movie/${item.tmdbId}`;
              return (
                <MovieCard
                  key={item.id}
                  id={item.id}
                  title={item.title}
                  posterUrl={item.posterUrl}
                  rating={item.rating}
                  year={item.year}
                  to={target}
                  saved={true}
                  onToggleSave={() => handleRemove(item)}
                />
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}

export default Watchlist;
