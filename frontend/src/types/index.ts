export interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'user' | 'moderator';
  avatar?: string;
}

export interface Complaint {
  id: string;
  title: string;
  description: string;
  category: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  status: 'open' | 'in-progress' | 'resolved' | 'closed';
  reportedBy: User;
  assignedTo?: User;
  createdAt: Date;
  updatedAt: Date;
  dueDate?: Date;
  tags?: string[];
  attachments?: Attachment[];
}

export interface Attachment {
  id: string;
  filename: string;
  url: string;
  type: string;
  size: number;
}

export interface Prediction {
  id: string;
  complaintId: string;
  predictedOutcome: 'resolved' | 'escalated' | 'pending';
  confidence: number;
  predictedAt: Date;
  model?: string;
}

export interface AnalyticsData {
  totalComplaints: number;
  resolvedComplaints: number;
  averageResolutionTime: number;
  categoryDistribution: { name: string; value: number }[];
  statusDistribution: { name: string; value: number }[];
  monthlyTrend: { month: string; complaints: number }[];
}

export interface ApiResponse<T> {
  data: T;
  message?: string;
  success: boolean;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
}