const API_BASE = 'http://20.244.56.144/evaluation-service';
let token = '';

export function setToken(newToken) {
  token = newToken;
}

export async function registerUser(data) {
  const res = await fetch(`${API_BASE}/register`, {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify(data),
  });
  return res.json();
}

export async function authenticateUser(data) {
  const res = await fetch(`${API_BASE}/auth`, {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify(data),
  });
  const json = await res.json();
  if (json.access_token) setToken(json.access_token);
  return json;
}

export async function shortenUrl(data) {
  const res = await fetch(`${API_BASE}/shorten`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify(data),
  });
  return res.json();
}

export async function logEvent(logData) {
  await fetch(`${API_BASE}/logs`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify(logData),
  });
}