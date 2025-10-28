// src/services/http-common.ts
import axios from "axios";

export const BASE_URL = `http://mulberrypis.net:8000`;

const apiClient = axios.create({
  baseURL: BASE_URL,
  headers: {
    "Content-Type": "application/json"
  },
  withCredentials: true,
});

export default apiClient;
