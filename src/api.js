const TMDB_BASE = "https://api.themoviedb.org/3";
const OMDB_BASE = "https://www.omdbapi.com/";
export const TMDB_IMG_W500 = "https://image.tmdb.org/t/p/w500";
export const TMDB_IMG_ORIGINAL = "https://image.tmdb.org/t/p/original";

function getTmdbKey() {
  return import.meta.env.VITE_TMDB_API_KEY;
}

function getOmdbKey() {
  return import.meta.env.VITE_OMDB_API_KEY;
}

export async function fetchTmdb(path, params = {}, signal) {
  const apiKey = getTmdbKey();
  if (!apiKey) {
    throw new Error("Missing VITE_TMDB_API_KEY in environment.");
  }

  const url = new URL(`${TMDB_BASE}${path}`);
  url.searchParams.set("api_key", apiKey);
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      url.searchParams.set(key, String(value));
    }
  });

  const timeoutController = new AbortController();
  const timer = setTimeout(() => timeoutController.abort(), 5000);
  const onParentAbort = () => timeoutController.abort();
  if (signal) {
    if (signal.aborted) timeoutController.abort();
    else signal.addEventListener("abort", onParentAbort, { once: true });
  }

  try {
    const response = await fetch(url.toString(), {
      signal: timeoutController.signal,
    });
    if (!response.ok) {
      throw new Error(`TMDB request failed (${response.status})`);
    }
    return response.json();
  } finally {
    clearTimeout(timer);
    if (signal) {
      signal.removeEventListener("abort", onParentAbort);
    }
  }
}

export const OMDB_FALLBACK_GENRES = [
  { id: "action", name: "Action", query: "Avengers" },
  { id: "sci-fi", name: "Sci-Fi", query: "Interstellar" },
  { id: "drama", name: "Drama", query: "Godfather" },
  { id: "comedy", name: "Comedy", query: "Hangover" },
  { id: "thriller", name: "Thriller", query: "Inception" },
  { id: "horror", name: "Horror", query: "Conjuring" },
  { id: "animation", name: "Animation", query: "Toy Story" },
  { id: "crime", name: "Crime", query: "Batman" },
];

export const OMDB_CATEGORY_QUERIES = {
  trending: "Dune",
  now_playing: "2024",
  popular: "Spider-Man",
  top_rated: "Shawshank",
  upcoming: "2025",
};

export async function fetchOmdbCategory(query, page = 1, signal) {
  const data = await fetchOmdb({ s: query, type: "movie", page }, signal);
  if (data.Response === "False") {
    return { results: [], totalPages: 1 };
  }
  const results = (Array.isArray(data.Search) ? data.Search : []).map((m) => ({
    id: m.imdbID,
    imdbID: m.imdbID,
    title: m.Title,
    posterUrl: m.Poster && m.Poster !== "N/A" ? m.Poster : "",
    year: m.Year,
    source: "omdb",
  }));
  const total = Number(data.totalResults) || results.length;
  return { results, totalPages: Math.max(1, Math.ceil(total / 10)) };
}

export async function fetchOmdb(params = {}, signal) {
  const apiKey = getOmdbKey();
  if (!apiKey) {
    throw new Error("Missing VITE_OMDB_API_KEY in environment.");
  }

  const url = new URL(OMDB_BASE);
  url.searchParams.set("apikey", apiKey);
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      url.searchParams.set(key, String(value));
    }
  });

  const response = await fetch(url.toString(), { signal });
  if (!response.ok) {
    throw new Error(`OMDb request failed (${response.status})`);
  }
  return response.json();
}

const WATCHLIST_KEY = "movie_hunt_watchlist_v1";
const RECENT_SEARCH_KEY = "movie_hunt_recent_searches_v1";

export function getWatchlist() {
  try {
    const raw = localStorage.getItem(WATCHLIST_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function isInWatchlist(id) {
  return getWatchlist().some((item) => String(item.id) === String(id));
}

export function toggleWatchlistItem(movie) {
  const list = getWatchlist();
  const id = String(movie.id);
  const exists = list.some((item) => String(item.id) === id);
  const next = exists
    ? list.filter((item) => String(item.id) !== id)
    : [{ ...movie, savedAt: Date.now() }, ...list];
  try {
    localStorage.setItem(WATCHLIST_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors
  }
  return next;
}

export function getRecentSearches() {
  try {
    const raw = localStorage.getItem(RECENT_SEARCH_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function addRecentSearch(query) {
  const clean = query.trim();
  if (!clean) return getRecentSearches();
  const current = getRecentSearches().filter(
    (item) => item.toLowerCase() !== clean.toLowerCase()
  );
  const next = [clean, ...current].slice(0, 6);
  try {
    localStorage.setItem(RECENT_SEARCH_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors
  }
  return next;
}

export function clearRecentSearches() {
  try {
    localStorage.removeItem(RECENT_SEARCH_KEY);
  } catch {
    // Ignore storage errors
  }
  return [];
}
