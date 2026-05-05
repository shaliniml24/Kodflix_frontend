import React, { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  fetchTrending, fetchTopRated, fetchPopular,
  fetchAction, fetchComedy, fetchHorror, logout
} from '../services/api';

const IMG_BASE   = 'https://image.tmdb.org/t/p/w300';
const BACK_BASE  = 'https://image.tmdb.org/t/p/w1280';

const css = `
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { background: #0a0a0a; overflow-x: hidden; }
  ::-webkit-scrollbar { height: 4px; background: transparent; }
  ::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.2); border-radius: 2px; }

  @keyframes fadeUp {
    from { opacity: 0; transform: translateY(24px); }
    to   { opacity: 1; transform: translateY(0); }
  }
  @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
  @keyframes shimmer {
    0%   { background-position: -600px 0; }
    100% { background-position: 600px 0; }
  }

  .kodflix-root {
    min-height: 100vh;
    background: #0a0a0a;
    color: #fff;
    font-family: 'Georgia', 'Times New Roman', serif;
  }

  .nav {
    position: fixed; top: 0; left: 0; right: 0; z-index: 100;
    padding: 1rem 2rem;
    display: flex; align-items: center; justify-content: space-between;
    background: linear-gradient(to bottom, rgba(0,0,0,0.85) 0%, transparent 100%);
    transition: background 0.3s;
  }
  .nav.scrolled { background: rgba(10,10,10,0.97); }
  .nav-logo {
    font-size: 1.6rem; font-weight: 700; letter-spacing: 0.12em;
    color: #e50914; cursor: default; user-select: none;
  }
  .nav-right { display: flex; align-items: center; gap: 1rem; }
  .nav-user {
    font-size: 0.75rem; letter-spacing: 0.12em;
    text-transform: uppercase; color: rgba(255,255,255,0.55);
  }
  .nav-logout {
    background: transparent; border: 1px solid rgba(255,255,255,0.2);
    border-radius: 3px; padding: 0.4rem 0.9rem;
    color: rgba(255,255,255,0.7); font-size: 0.72rem;
    letter-spacing: 0.12em; text-transform: uppercase;
    cursor: pointer; font-family: 'Georgia', serif;
    transition: all 0.2s;
  }
  .nav-logout:hover { background: rgba(229,9,20,0.15); border-color: rgba(229,9,20,0.5); color: #fff; }

  .hero {
    position: relative; height: 90vh; min-height: 520px;
    display: flex; align-items: flex-end;
    overflow: hidden;
  }
  .hero-bg {
    position: absolute; inset: 0;
    background-size: cover; background-position: center top;
    transition: opacity 0.8s;
  }
  .hero-overlay {
    position: absolute; inset: 0;
    background: linear-gradient(to top, #0a0a0a 0%, rgba(10,10,10,0.5) 40%, rgba(10,10,10,0.1) 70%, transparent 100%);
  }
  .hero-content {
    position: relative; z-index: 2;
    padding: 0 3rem 4rem;
    animation: fadeUp 0.8s ease both;
    max-width: 600px;
  }
  .hero-badge {
    display: inline-block; font-size: 0.65rem; letter-spacing: 0.25em;
    text-transform: uppercase; color: #e50914;
    border: 1px solid rgba(229,9,20,0.4);
    padding: 0.3rem 0.7rem; border-radius: 2px; margin-bottom: 1rem;
  }
  .hero-title {
    font-size: clamp(2rem, 5vw, 3.5rem);
    font-weight: 700; line-height: 1.05;
    margin-bottom: 0.75rem; letter-spacing: -0.01em;
  }
  .hero-desc {
    font-size: 0.9rem; line-height: 1.6;
    color: rgba(255,255,255,0.7); margin-bottom: 1.5rem;
    font-family: 'Georgia', serif;
    display: -webkit-box; -webkit-line-clamp: 3;
    -webkit-box-orient: vertical; overflow: hidden;
  }
  .hero-meta {
    display: flex; gap: 1.5rem; margin-bottom: 1.5rem;
    font-size: 0.75rem; color: rgba(255,255,255,0.45);
    letter-spacing: 0.08em;
  }
  .hero-rating { color: #f5c518; }
  .hero-btns { display: flex; gap: 0.75rem; }
  .btn-play {
    background: #e50914; border: none; border-radius: 3px;
    padding: 0.65rem 1.6rem; color: #fff;
    font-size: 0.8rem; letter-spacing: 0.12em; text-transform: uppercase;
    cursor: pointer; font-family: 'Georgia', serif; font-weight: 700;
    transition: background 0.2s;
  }
  .btn-play:hover { background: #f40612; }
  .btn-info {
    background: rgba(255,255,255,0.1); border: 1px solid rgba(255,255,255,0.2);
    border-radius: 3px; padding: 0.65rem 1.4rem; color: #fff;
    font-size: 0.8rem; letter-spacing: 0.12em; text-transform: uppercase;
    cursor: pointer; font-family: 'Georgia', serif;
    transition: background 0.2s;
  }
  .btn-info:hover { background: rgba(255,255,255,0.2); }

  .rows { padding: 0 0 4rem; margin-top: -2rem; position: relative; z-index: 10; }
  .row-section { margin-bottom: 2rem; }
  .row-title {
    font-size: 0.75rem; letter-spacing: 0.2em; text-transform: uppercase;
    color: rgba(255,255,255,0.5); padding: 0 2rem 0.75rem;
    animation: fadeIn 0.6s ease both;
  }
  .row-scroll {
    display: flex; gap: 8px; overflow-x: auto; padding: 0.5rem 2rem;
    scrollbar-width: thin;
  }
  .movie-card {
    flex-shrink: 0; width: 140px; cursor: pointer;
    transition: transform 0.25s, box-shadow 0.25s;
    border-radius: 3px; overflow: hidden;
    animation: fadeIn 0.5s ease both;
  }
  .movie-card:hover {
    transform: scale(1.07) translateY(-4px);
    box-shadow: 0 12px 28px rgba(0,0,0,0.7);
    z-index: 2;
  }
  .movie-card img {
    width: 100%; display: block;
    background: rgba(255,255,255,0.05);
    min-height: 210px;
  }
  .movie-card-title {
    padding: 0.4rem 0.5rem;
    font-size: 0.68rem; letter-spacing: 0.05em;
    color: rgba(255,255,255,0.6);
    white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
    background: rgba(15,15,20,0.9);
  }

  .shimmer {
    background: linear-gradient(90deg, rgba(255,255,255,0.04) 0%, rgba(255,255,255,0.09) 50%, rgba(255,255,255,0.04) 100%);
    background-size: 600px 100%;
    animation: shimmer 1.4s infinite;
    border-radius: 3px;
  }

  .welcome-banner {
    text-align: center; padding: 6rem 2rem 2rem;
    animation: fadeUp 0.6s ease both;
  }
  .welcome-title {
    font-size: clamp(1.6rem, 4vw, 2.8rem);
    color: #fff; margin-bottom: 0.5rem;
    letter-spacing: 0.05em;
  }
  .welcome-sub {
    color: rgba(255,255,255,0.4); font-size: 0.85rem;
    letter-spacing: 0.15em; text-transform: uppercase;
  }
`;

function MovieRow({ title, movies, delay = 0 }) {
  return (
    <div className="row-section" style={{ animationDelay: `${delay}ms` }}>
      <div className="row-title">{title}</div>
      <div className="row-scroll">
        {movies.length === 0
          ? Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="movie-card shimmer" style={{ height: 210, minHeight: 210 }} />
            ))
          : movies.map(m => (
              <div key={m.id} className="movie-card">
                {m.poster_path
                  ? <img src={IMG_BASE + m.poster_path} alt={m.title || m.name} loading="lazy" />
                  : <div style={{ height: 210, background: 'rgba(255,255,255,0.05)' }} />
                }
                <div className="movie-card-title">{m.title || m.name}</div>
              </div>
            ))
        }
      </div>
    </div>
  );
}

export default function Dashboard() {
  const navigate = useNavigate();
  const [username, setUsername]   = useState('');
  const [hero, setHero]           = useState(null);
  const [trending, setTrending]   = useState([]);
  const [topRated, setTopRated]   = useState([]);
  const [popular, setPopular]     = useState([]);
  const [action, setAction]       = useState([]);
  const [comedy, setComedy]       = useState([]);
  const [horror, setHorror]       = useState([]);
  const [scrolled, setScrolled]   = useState(false);
  const navRef = useRef(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const stored = localStorage.getItem('kodflix_user');
    if (stored) setUsername(stored);

    async function load() {
      try {
        const [t, tr, p, a, c, h] = await Promise.all([
          fetchTrending(), fetchTopRated(), fetchPopular(),
          fetchAction(), fetchComedy(), fetchHorror()
        ]);
        if (t.msg === 'Login required' || t.msg === 'Invalid or expired token') {
          navigate('/login'); return;
        }
        const tRes = t.results || [];
        if (tRes.length > 0) setHero(tRes[0]);
        setTrending(tRes.slice(1));
        setTopRated((tr.results || []).slice(0, 20));
        setPopular((p.results  || []).slice(0, 20));
        setAction((a.results   || []).slice(0, 20));
        setComedy((c.results   || []).slice(0, 20));
        setHorror((h.results   || []).slice(0, 20));
      } catch {
        navigate('/login');
      }
    }
    load();
  }, [navigate]);

  const handleLogout = async () => {
    await logout();
    localStorage.removeItem('kodflix_user');
    navigate('/login');
  };

  const rows = [
    { title: 'Trending this week',  movies: trending  },
    { title: 'Top rated',           movies: topRated  },
    { title: 'Popular now',         movies: popular   },
    { title: 'Action & adventure',  movies: action    },
    { title: 'Comedy',              movies: comedy    },
    { title: 'Horror',              movies: horror    },
  ];

  return (
    <>
      <style>{css}</style>
      <div className="kodflix-root">
        <nav ref={navRef} className={`nav${scrolled ? ' scrolled' : ''}`}>
          <div className="nav-logo">KODFLIX</div>
          <div className="nav-right">
            {username && <span className="nav-user">{username}</span>}
            <button className="nav-logout" onClick={handleLogout}>Sign out</button>
          </div>
        </nav>

        {hero ? (
          <div className="hero">
            <div
              className="hero-bg"
              style={{ backgroundImage: `url(${BACK_BASE}${hero.backdrop_path})` }}
            />
            <div className="hero-overlay" />
            <div className="hero-content">
              <div className="hero-badge">Now streaming</div>
              <h1 className="hero-title">{hero.title || hero.name}</h1>
              <p className="hero-desc">{hero.overview}</p>
              <div className="hero-meta">
                <span className="hero-rating">★ {hero.vote_average?.toFixed(1)}</span>
                <span>{new Date(hero.release_date).getFullYear()}</span>
              </div>
              <div className="hero-btns">
                <button className="btn-play">▶ Play</button>
                <button className="btn-info">More info</button>
              </div>
            </div>
          </div>
        ) : (
          <div className="welcome-banner">
            <h1 className="welcome-title">Welcome to KodNest Application</h1>
            <p className="welcome-sub">Loading your movies...</p>
          </div>
        )}

        <div className="rows">
          {rows.map((row, i) => (
            <MovieRow key={row.title} title={row.title} movies={row.movies} delay={i * 80} />
          ))}
        </div>
      </div>
    </>
  );
}
