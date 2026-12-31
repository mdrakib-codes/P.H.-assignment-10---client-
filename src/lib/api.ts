import axios from "axios";
import type {
  DashboardStats,
  DonationRequest,
  Donor,
  FundingRecord,
  RequestStatus,
  User,
} from "@/lib/types";

export const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  timeout: 15000,
  withCredentials: true,
});

export function getApiError(error: unknown): string {
  if (axios.isAxiosError<{ error?: string; message?: string }>(error)) {
    return error.response?.data?.error ?? error.response?.data?.message ?? "Unable to reach LifeDrop. Check your connection and try again.";
  }
  return "Something went wrong. Please try again.";
}

export const services = {
  async getMe() {
    const { data } = await api.get<{ user: User }>("/auth/me");
    return data.user;
  },
  async login(input: { email: string; password: string }) {
    const { data } = await api.post<{ user: User }>("/auth/login", input);
    return data.user;
  },
  async startGoogleLogin() {
    const { data } = await api.post<{ url: string }>("/auth/google/start");
    return data.url;
  },
  async exchangeGoogleSession() {
    const { data } = await api.post<
      | { needsProfile: true; profile: { name: string; email: string } }
      | { needsProfile: false; user: User }
    >("/auth/google/exchange");
    return data;
  },
  async completeGoogleProfile(input: {
    name: string;
    bloodGroup: string;
    district: string;
    upazila: string;
    avatarUrl: string;
  }) {
    const { data } = await api.post<{ user: User }>("/auth/google/complete", input);
    return data.user;
  },
  async register(input: {
    name: string;
    email: string;
    password: string;
    bloodGroup: string;
    district: string;
    upazila: string;
    avatarUrl: string;
  }) {
    const { data } = await api.post<{ user: User }>("/auth/register", input);
    return data.user;
  },
  async logout() {
    await api.post("/auth/logout");
  },
  async updateProfile(input: Pick<User, "name" | "bloodGroup" | "district" | "upazila"> & { avatarUrl?: string }) {
    const { data } = await api.patch<{ user: User }>("/auth/me", input);
    return data.user;
  },
  async uploadAvatar(file: File) {
    const body = new FormData();
    body.append("file", file);
    const { data } = await api.post<{ url: string }>("/uploads/avatar", body);
    return data.url;
  },
  async searchDonors(input: { bloodGroup: string; district: string; upazila: string }) {
    const { data } = await api.get<{ donors: Donor[] }>("/donors/search", { params: input });
    return data.donors;
  },
  async getRequests(params: { status?: RequestStatus; mine?: boolean } = {}) {
    const endpoint = params.mine ? "/requests/mine" : "/requests";
    const { data } = await api.get<{ requests: DonationRequest[] }>(endpoint, {
      params: params.status ? { status: params.status } : undefined,
    });
    return data.requests;
  },
  async getRequest(id: string) {
    const { data } = await api.get<{ request: DonationRequest }>(`/requests/${encodeURIComponent(id)}`);
    return data.request;
  },
  async createRequest(input: Omit<DonationRequest, "id" | "requesterId" | "requesterName" | "requesterEmail" | "status" | "createdAt" | "donorId" | "donorName">) {
    const { data } = await api.post<{ request: DonationRequest }>("/requests", input);
    return data.request;
  },
  async updateRequest(id: string, input: Partial<Pick<DonationRequest, "recipientName" | "recipientDistrict" | "recipientUpazila" | "hospital" | "address" | "bloodGroup" | "donationDate" | "donationTime" | "requestMessage">>) {
    const { data } = await api.patch<{ request: DonationRequest }>(`/requests/${encodeURIComponent(id)}`, input);
    return data.request;
  },
  async updateRequestStatus(id: string, status: RequestStatus) {
    const { data } = await api.patch<{ request: DonationRequest }>(`/requests/${encodeURIComponent(id)}/status`, { status });
    return data.request;
  },
  async deleteRequest(id: string) {
    await api.delete(`/requests/${encodeURIComponent(id)}`);
  },
  async getAdminStats() {
    const { data } = await api.get<{ stats: DashboardStats }>("/admin/stats");
    return data.stats;
  },
  async getUsers(status?: "active" | "blocked") {
    const { data } = await api.get<{ users: User[] }>("/admin/users", { params: status ? { status } : undefined });
    return data.users;
  },
  async updateUser(id: string, input: { status?: User["status"]; role?: User["role"] }) {
    const { data } = await api.patch<{ user: User }>(`/admin/users/${encodeURIComponent(id)}`, input);
    return data.user;
  },
  async getFunding() {
    const { data } = await api.get<{ funds: FundingRecord[] }>("/funding");
    return data.funds;
  },
  async createFundingCheckout(amount: number) {
    const { data } = await api.post<{ checkoutUrl: string }>("/funding/checkout", { amount });
    return data.checkoutUrl;
  },
  async sendChatMessage(message: string) {
    const { data } = await api.post<{ reply: string; provider: "ai" | "faq" }>("/chatbot", { message });
    return data;
  },
};
