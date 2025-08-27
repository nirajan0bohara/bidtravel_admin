export interface Agency {
  id: number;
  name: string;
  email: string;
  location: string;
  role: string;
  // Optional fields that might be added later
  phone?: string;
  address?: string;
  dateJoined?: string;
  status?: "pending" | "approved" | "rejected";
  credits?: number;
  completedBids?: number;
  rating?: number;
  logo?: string;
  description?: string;
}

export interface ApiResponse {
  success: boolean;
  users: Agency[];
}
