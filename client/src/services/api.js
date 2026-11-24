export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

export async function requestApi(path, options) {
  const response = await fetch(`${API_URL}${path}`, options);
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body.error || 'The service could not complete your request');
  }
  return response.json();
}
