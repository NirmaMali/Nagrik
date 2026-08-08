const baseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';

async function request(path, options = {}) {
  const response = await fetch(`${baseUrl}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    const message = payload?.message || `Request failed with status ${response.status}`;
    const error = new Error(message);
    error.status = response.status;
    error.payload = payload;
    throw error;
  }

  return payload;
}

export async function createCitizen(profile) {
  return request('/api/citizens', {
    method: 'POST',
    body: JSON.stringify(profile),
  });
}

export async function matchSchemes(payload) {
  return request('/api/match', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function getSchemes() {
  return request('/api/schemes');
}

export async function getApplications(citizenId) {
  return request(`/api/applications/${citizenId}`);
}

export async function createApplication(payload) {
  return request('/api/applications', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function updateApplicationStatus(applicationId, status) {
  return request(`/api/applications/${applicationId}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  });
}

export async function getSchemeById(id) {
  return request(`/api/schemes/${id}`);
}
