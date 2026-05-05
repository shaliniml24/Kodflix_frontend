const API = process.env.REACT_APP_API_URL || 'http://localhost:5000';

const req = (path, options = {}) =>
  fetch(`${API}${path}`, { credentials: 'include', ...options });

export const register = (data) =>
  req('/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });

export const login = (data) =>
  req('/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });

export const logout = () => req('/logout', { method: 'POST' });

export const getMe = () => req('/me');

export const fetchTrending  = () => req('/movies/trending').then(r => r.json());
export const fetchPopular   = () => req('/movies/popular').then(r => r.json());
export const fetchTopRated  = () => req('/movies/top-rated').then(r => r.json());
export const fetchUpcoming  = () => req('/movies/upcoming').then(r => r.json());
export const fetchAction    = () => req('/movies/genre/28').then(r => r.json());
export const fetchComedy    = () => req('/movies/genre/35').then(r => r.json());
export const fetchHorror    = () => req('/movies/genre/27').then(r => r.json());
