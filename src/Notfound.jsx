import { Link } from "react-router-dom";
import Navbar from "./Navbar";
import ban from "./assets/ban.svg";

function Notfound() {
  return (
    <div className="mh-page">
      <Navbar />
      <main className="mh-container">
        <div className="mh-state-box mh-notfound-box">
          <img src={ban} alt="Page not found" className="mh-empty-img" />
          <span className="mh-eyebrow">Error 404</span>
          <h1 className="mh-page-title">Reel Not Found</h1>
          <p className="mh-subtitle">
            The page you are looking for does not exist or has been moved.
          </p>
          <Link to="/" className="mh-btn mh-btn-primary">
            Return Home
          </Link>
        </div>
      </main>
    </div>
  );
}

export default Notfound;
