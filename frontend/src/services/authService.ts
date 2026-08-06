import api from './api';
import { User, AuthResponse } from '../types';

export const AuthService = {
  async login(email: string, password: string): Promise<AuthResponse> {
    const response = await api.post<ApiResponse<{ user: User; token: string }>>('/auth/login', {
      email,
      password,
    });
    return {
      user: response.data.data.user,
      token: response.data.data.token,
    };
  },

  async register(name: string, email: string, password: string): Promise<AuthResponse> {
    const response = await api.post<ApiResponse<{ user: User; token: string }>>('/auth/register', {
      name,
      email,
      password,
    });
    return {
      user: response.data.data.user,
      token: response.data.data.token,
    };
  },

  async logout(): Promise<void> {
    await api.post('/auth/logout');
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },

  async getUser(): Promise<User | null> {
    const token = localStorage.getItem('token');
    if (!token) return null;

    try {
      const response = await api.get<ApiResponse<User>>('/auth/me');
      return response.data.data;
    } catch {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      return null;
    }
  },
};

interface ApiResponse<T> {
  data: T;
  message?: string;
  success: boolean;
}