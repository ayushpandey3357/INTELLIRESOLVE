import api from './api';
import { Complaint } from '../types';

export const ComplaintService = {
  async getComplaints(params?: {
    page?: number;
    limit?: number;
    status?: string;
    category?: string;
    search?: string;
  }) {
    const response = await api.get<ApiResponse<{ complaints: Complaint[]; total: number }>>('/complaints', {
      params,
    });
    return response.data.data;
  },

  async getComplaintById(id: string) {
    const response = await api.get<ApiResponse<Complaint>>(`/complaints/${id}`);
    return response.data.data;
  },

  async createComplaint(data: FormData) {
    const response = await api.post<ApiResponse<Complaint>>('/complaints', data, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data.data;
  },

  async updateComplaint(id: string, data: Partial<Complaint>) {
    const response = await api.patch<ApiResponse<Complaint>>(`/complaints/${id}`, data);
    return response.data.data;
  },

  async deleteComplaint(id: string) {
    const response = await api.delete<ApiResponse<void>>(`/complaints/${id}`);
    return response.data;
  },
};

interface ApiResponse<T> {
  data: T;
  message?: string;
  success: boolean;
}