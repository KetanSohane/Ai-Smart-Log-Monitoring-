const API_BASE_URL = "http://localhost:8080/api";

async function apiRequest(endpoint, options = {}) {
  const isFormData = options.body instanceof FormData;
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    credentials: "include",
    headers: {
      ...(isFormData ? {} : { "Content-Type": "application/json" }),
      ...options.headers,
    },
  });

  const responseText = await response.text();

  if (!response.ok) {
    let errorMessage = `API Error: ${response.status}`;

    if (responseText) {
      try {
        const errorData = JSON.parse(responseText);
        errorMessage = errorData.message || errorData.error || responseText;
      } catch {
        errorMessage = responseText;
      }
    }

    throw new Error(errorMessage);
  }

  if (!responseText.trim()) {
    return null;
  }

  try {
    return JSON.parse(responseText);
  } catch {
    return responseText;
  }
}

export async function getDashboardData() {
  return apiRequest("/dashboard");
}

export async function getLogs() {
  return apiRequest("/logs/recent");
}

export async function uploadLogFile(file) {
  const formData = new FormData();
  formData.append("file", file);

  return apiRequest("/logs/upload", {
    method: "POST",
    body: formData,
  });
}

export async function analyzeWithAI(payload) {
  return apiRequest("/ai/analyze", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function logoutUser() {
  return apiRequest("/users/logout", {
    method: "POST",
  });
}

export async function loginUser(payload) {
  return apiRequest("/users/login", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function registerUser(payload) {
  return apiRequest("/users/register", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function getRecentIncidents() {
  return apiRequest("/incidents/recent");
}

export async function getIncidentSummary() {
  return apiRequest("/incidents/summary");
}

export async function updateIncident(id, payload) {
  return apiRequest(`/incidents/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

export async function deleteIncident(id) {
  return apiRequest(`/incidents/${id}`, {
    method: "DELETE",
  });
}
