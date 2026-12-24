import { Link } from "react-router-dom";
import noimage from "./assets/no image.svg";

function MovieCard({
  title,
  posterUrl,
  rating,
  year,
  overview,
  to,
  saved,
  onToggleSave,
}) {
  const formattedRating =
    typeof rating === "number" && rating > 0 ? rating.toFixed(1) : null;

  return (
    <article className="mh-card">
      <div className="mh-card-poster-wrap">
        <Link to={to} className="mh-card-link" aria-label={`View details for ${title}`}>
          <img
            src={posterUrl || noimage}
            alt={title}
            className="mh-card-poster"
            loading="lazy"
          />
        </Link>

        {formattedRating && (
          <span className="mh-rating-pill" title="TMDB Rating">
            ★ {formattedRating}
          </span>
        )}

        {onToggleSave && (
          <button
            type="button"
            className={`mh-save-btn ${saved ? "is-saved" : ""}`}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onToggleSave();
            }}
            aria-label={saved ? `Remove ${title} from watchlist` : `Save ${title} to watchlist`}
            title={saved ? "Saved in Watchlist" : "Add to Watchlist"}
          >
            {saved ? "✓ Saved" : "+ Watchlist"}
          </button>
        )}
      </div>

      <div className="mh-card-body">
        <div className="mh-card-meta">
          {year && <span className="mh-card-year">{year}</span>}
        </div>
        <h2 className="mh-card-title">
          <Link to={to} className="mh-card-title-link">
            {title}
          </Link>
        </h2>
        {overview && <p className="mh-card-overview">{overview}</p>}
      </div>
    </article>
  );
}

export default MovieCard;
