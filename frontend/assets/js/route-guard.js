export async function verifySession(meEndpoint = '/api/auth/me') {
  const res = await fetch(meEndpoint, { credentials: 'include' });
  if (!res.ok) return null;
  return await res.json();
}
