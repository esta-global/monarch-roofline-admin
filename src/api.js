const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:9000';
export const SITE_URL =
  import.meta.env.VITE_SITE_URL || 'http://localhost:3000';

// Har request ke saath login token bhejta hai
async function request(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${localStorage.getItem('token')}`,
      ...options.headers,
    },
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.message);
  return data;
}

export async function login(email, password) {
  const data = await request('/api/admin/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  return data.token;
}

export async function getHomePage() {
  const data = await request('/api/home');
  return data.homePage;
}

export async function saveSection(section, values) {
  const data = await request(`/api/home/${section}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(values),
  });
  return data.homePage;
}

// Website ke quote form se aayi enquiries, nayi sabse upar
export async function getEnquiries() {
  const data = await request('/api/enquiry');
  return data.enquiries;
}

// status: 'new' ya 'contacted'
export async function updateEnquiryStatus(id, status) {
  const data = await request(`/api/enquiry/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status }),
  });
  return data.enquiry;
}

export async function deleteEnquiry(id) {
  await request(`/api/enquiry/${id}`, { method: 'DELETE' });
}

export async function uploadImage(file) {
  const formData = new FormData();
  formData.append('image', file);
  const data = await request('/api/admin/upload', {
    method: 'POST',
    body: formData,
  });
  return data.url;
}

// "/assets/..." wali purani images website (frontend) ke paas hain
export function imageSrc(path) {
  return path?.startsWith('/') ? SITE_URL + path : path;
}
