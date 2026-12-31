export const bloodGroups = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"] as const;
export type BloodGroup = (typeof bloodGroups)[number];

export type UserRole = "donor" | "volunteer" | "admin";
export type UserStatus = "active" | "blocked";
export type RequestStatus = "pending" | "inprogress" | "done" | "canceled";

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  bloodGroup: BloodGroup;
  district: string;
  upazila: string;
  avatarUrl?: string;
  createdAt: string;
}

export interface DonationRequest {
  id: string;
  requesterId: string;
  requesterName: string;
  requesterEmail: string;
  recipientName: string;
  recipientDistrict: string;
  recipientUpazila: string;
  hospital: string;
  address: string;
  bloodGroup: BloodGroup;
  donationDate: string;
  donationTime: string;
  requestMessage: string;
  status: RequestStatus;
  donorId?: string;
  donorName?: string;
  createdAt: string;
}

export interface Donor {
  id: string;
  name: string;
  bloodGroup: BloodGroup;
  district: string;
  upazila: string;
  avatarUrl?: string;
  phone?: string;
}

export interface FundingRecord {
  id: string;
  funderName: string;
  amount: number;
  createdAt: string;
}

export interface DashboardStats {
  totalUsers: number;
  totalDonors: number;
  totalFunding: number;
  totalRequests: number;
  pendingRequests: number;
  completedDonations: number;
  recentRequests: Array<{
    id: string;
    recipientName: string;
    requesterName: string;
    status: RequestStatus;
    updatedAt: string;
  }>;
}
