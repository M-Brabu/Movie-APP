import { NavLink } from "react-router-dom";
import movieLogo from "./assets/movie.png";

function Navbar() {
  return (
    <header className="mh-navbar-wrap">
      <nav className="mh-navbar" aria-label="Main navigation">
        <NavLink to="/" className="mh-brand">
          <img className="mh-brand-logo" src={movieLogo} alt="Movie Hunt logo" />
          <span className="mh-brand-text">Movie Hunt</span>
        </NavLink>

        <div className="mh-nav-links">
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              `mh-nav-link ${isActive ? "is-active" : ""}`
            }
          >
            Home
          </NavLink>
          <NavLink
            to="/GenreMovies"
            className={({ isActive }) =>
              `mh-nav-link ${isActive ? "is-active" : ""}`
            }
          >
            Genres
          </NavLink>
          <NavLink
            to="/Search"
            className={({ isActive }) =>
              `mh-nav-link ${isActive ? "is-active" : ""}`
            }
          >
            Search
          </NavLink>
          <NavLink
            to="/Watchlist"
            className={({ isActive }) =>
              `mh-nav-link ${isActive ? "is-active" : ""}`
            }
          >
            Watchlist
          </NavLink>
        </div>
      </nav>
    </header>
  );
}

export default Navbar;
