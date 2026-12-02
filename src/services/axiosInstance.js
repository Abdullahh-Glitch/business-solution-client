import axios from 'axios';

const axiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000',
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

const getCookie = (name) => {
  const cookie = document.cookie
    .split('; ')
    .find((item) => item.startsWith(`${name}=`));

  return cookie ? cookie.substring(name.length + 1) : null;
};

// Automatically attach CSRF protection to write requests.
axiosInstance.interceptors.request.use(async (config) => {
  const method = (config.method || 'get').toLowerCase();

  if (['get', 'head', 'options'].includes(method)) {
    return config;
  }

  let csrfToken = getCookie('csrf_token');

  // Obtain a token if one doesn't exist.
  if (!csrfToken) {
    await axiosInstance.get('/auth/csrf');
    csrfToken = getCookie('csrf_token');
  }

  if (!csrfToken) {
    throw new Error('Unable to obtain CSRF token');
  }

  config.headers['X-CSRF-Token'] = csrfToken;

  return config;
});

export default axiosInstance;