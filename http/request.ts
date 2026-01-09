// request.js
import axios from 'axios';

const request = axios.create({
  baseURL: 'http://192.168.1.121:5000',
  timeout: 10000,
});

request.interceptors.request.use(config => {
  // 示例：统一加 token
  const token = 'your-token';
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default request;
