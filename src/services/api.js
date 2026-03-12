import axios from 'axios';
import { AWS_CONFIG } from '../config/aws';

const client = axios.create({ baseURL: AWS_CONFIG.api.baseURL });

// Inject Cognito JWT into every request
// Call setTokenGetter once from AuthContext
let _getToken = null;
export function setTokenGetter(fn) { _getToken = fn; }

// Called by AuthContext so a 401 from the server forces logout
let _onUnauthorized = null;
export function setOnUnauthorized(fn) { _onUnauthorized = fn; }

client.interceptors.request.use(async (config) => {
  if (_getToken) {
    try {
      const token = await _getToken();
      config.headers.Authorization = `Bearer ${token}`;
    } catch (_) {}
  }
  return config;
});

client.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && _onUnauthorized) {
      _onUnauthorized();
    }
    return Promise.reject(error);
  }
);

export const shopAPI = {
  getAll: (params)   => client.get('/shops', { params }),
  mine:   ()         => client.get('/shops/mine'),
  get:    (id)       => client.get(`/shops/${id}`),
  create: (data)     => client.post('/shops', data),
  update: (id, data) => client.patch(`/shops/${id}`, data),
  delete: (id)       => client.delete(`/shops/${id}`),
};

export const shiftAPI = {
  getByShop: (shopId, params) => client.get(`/shifts/shop/${shopId}`, { params }),
  get:       (id)             => client.get(`/shifts/${id}`),
  create:    (shopId, data)   => client.post(`/shifts?shop_id=${shopId}`, data),
  delete:    (id)             => client.delete(`/shifts/${id}`),
  cancel:    (id)             => client.patch(`/shifts/${id}/cancel`),
  complete:  (id)             => client.patch(`/shifts/${id}/complete`),
};

export const applicationAPI = {
  apply:        (shiftId, data) => client.post(`/applications/shift/${shiftId}`, data),
  myApplications: ()            => client.get('/applications/my'),
  shiftApplications: (shiftId) => client.get(`/applications/shift/${shiftId}`),
  updateStatus: (appId, status) => client.patch(`/applications/${appId}/status`, { status }),
};

export const baristaAPI = {
  setup:        (data)   => client.post('/baristas/setup', data),
  getMe:        ()       => client.get('/baristas/me'),
  updateMe:     (data)   => client.patch('/baristas/me', data),
  get:          (id)     => client.get(`/baristas/${id}`),
  getUploadUrl: (data)   => client.post('/baristas/upload-url', data),
};

export const rosterAPI = {
  apply:       (shopId, data) => client.post(`/roster/apply/${shopId}`, data),
  my:          ()             => client.get('/roster/my'),
  shopRoster:  (shopId)      => client.get(`/roster/shop/${shopId}`),
  updateStatus:(id, status)  => client.patch(`/roster/${id}/status`, { status }),
  check:       (shopId)      => client.get(`/roster/check/${shopId}`),
};

export const ratingAPI = {
  rate: (shiftId, baristaId, data) =>
    client.post(`/ratings/shift/${shiftId}/barista/${baristaId}`, data),
};
