import axios from 'axios';
import { useAuthStore } from '../store';
import toast from 'react-hot-toast';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = useAuthStore.getState().token;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      useAuthStore.getState().logout();
      toast.error('Session expired. Please login again.');
    } else if (error.response?.status >= 500) {
      toast.error('Server error. Please try again later.');
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  login: async (email: string, password: string) => {
    const response = await api.post('/auth/login', { email, password });
    return response.data;
  },
  
  register: async (email: string, username: string, password: string, role: string = 'user', department?: string) => {
    const response = await api.post('/auth/register', {
      email,
      username,
      password,
      role,
      department,
    });
    return response.data;
  },
};

// Chat API
export const chatAPI = {
  sendMessage: async (content: string, sessionId?: number) => {
    const response = await api.post('/chat/message', {
      content,
      session_id: sessionId,
    });
    return response.data;
  },
  
  getSessions: async () => {
    const response = await api.get('/chat/sessions');
    return response.data;
  },
  
  getSession: async (sessionId: number) => {
    const response = await api.get(`/chat/sessions/${sessionId}`);
    return response.data;
  },
  
  deleteSession: async (sessionId: number) => {
    const response = await api.delete(`/chat/sessions/${sessionId}`);
    return response.data;
  },
};

// Knowledge API
export const knowledgeAPI = {
  getPromptTemplates: async (category?: string) => {
    const params = category ? { category } : {};
    const response = await api.get('/knowledge/prompts', { params });
    return response.data;
  },
  
  createPromptTemplate: async (template: {
    title: string;
    description?: string;
    prompt_text: string;
    category: string;
    roles?: string;
  }) => {
    const response = await api.post('/knowledge/prompts', template);
    return response.data;
  },
  
  uploadFile: async (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    
    const response = await api.post('/knowledge/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },
  
  getKnowledgeFiles: async () => {
    const response = await api.get('/knowledge/files');
    return response.data;
  },
  
  deleteKnowledgeFile: async (fileId: number) => {
    const response = await api.delete(`/knowledge/files/${fileId}`);
    return response.data;
  },
};

// Admin API
export const adminAPI = {
  getUsers: async () => {
    const response = await api.get('/admin/users');
    return response.data;
  },
  
  updateUser: async (userId: number, updates: {
    role?: string;
    department?: string;
    is_active?: boolean;
  }) => {
    const response = await api.put(`/admin/users/${userId}`, updates);
    return response.data;
  },
  
  getUsageStats: async () => {
    const response = await api.get('/admin/usage-stats');
    return response.data;
  },
  
  getUsageLogs: async (limit: number = 100) => {
    const response = await api.get('/admin/usage-logs', { params: { limit } });
    return response.data;
  },
};

export default api;
