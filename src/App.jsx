import { createBrowserRouter, RouterProvider } from "react-router-dom";
import GenreMovies from "./GenreMovies";
import Search from "./Search";
import Trending from "./Trending";
import Notfound from "./Notfound";
import Detailer from "./Detailer";
import TmdbDetail from "./TmdbDetail";
import Watchlist from "./Watchlist";

function App() {
  const router = createBrowserRouter([
    { element: <Trending />, path: "/" },
    { element: <Search />, path: "/Search" },
    { element: <GenreMovies />, path: "/GenreMovies" },
    { element: <Watchlist />, path: "/Watchlist" },
    { element: <Detailer />, path: "/Detailer/:imdbId" },
    { element: <TmdbDetail />, path: "/movie/:tmdbId" },
    { element: <Notfound />, path: "*" },
  ]);

  return <RouterProvider router={router} />;
}

export default App;
