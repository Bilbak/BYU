export type UserRole = "client" | "dev" | "admin";

export type ModuleKind =
  | "site" | "app" | "landing" | "shop"
  | "dash" | "ai" | "brand" | "api";

export type ProjectStatus =
  | "draft" | "quoting" | "quoted" | "paid"
  | "building" | "delivered" | "cancelled";

export type ModuleStatus =
  | "pending" | "offered" | "assigned" | "in_progress"
  | "submitted" | "revision" | "accepted" | "cancelled";

export type MissionStatus =
  | "pending" | "accepted" | "rejected" | "expired" | "cancelled";

export type PaymentStatus = "pending" | "held" | "released" | "refunded" | "failed";
export type PayoutStatus = "pending" | "paid" | "failed";

export interface Profile {
  id: string;
  role: UserRole;
  display_name: string;
  avatar_url: string | null;
  locale: string;
  phone: string | null;
  created_at: string;
  updated_at: string;
}

export interface DevProfile {
  profile_id: string;
  bio: string | null;
  portfolio_url: string | null;
  stack: string[];
  kinds: ModuleKind[];
  hourly_rate: number | null;
  rating: number;
  jobs_done: number;
  accepts_missions: boolean;
  stripe_account_id: string | null;
  verified_at: string | null;
  created_at: string;
}

export interface DevProfileWithProfile extends DevProfile {
  profile: Profile;
}

export interface Project {
  id: string;
  client_id: string;
  title: string;
  brief: string | null;
  detected_kinds: ModuleKind[] | null;
  status: ProjectStatus;
  total_price: number | null;
  service_fee: number | null;
  currency: string;
  is_custom: boolean;
  rush: boolean;
  eta_days: number | null;
  options: Record<string, unknown>;
  stripe_session_id: string | null;
  delivery_date: string | null;
  started_at: string | null;
  delivered_at: string | null;
  cancelled_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface Module {
  id: string;
  project_id: string;
  code: string;
  kind: ModuleKind;
  title: string;
  description: string | null;
  price: number | null;
  duration_days: number | null;
  order_index: number;
  status: ModuleStatus;
  assigned_dev_id: string | null;
  assigned_at: string | null;
  delivered_at: string | null;
  accepted_at: string | null;
  delivery_url: string | null;
  delivery_note: string | null;
  revision_note: string | null;
  revision_count: number;
  created_at: string;
  updated_at: string;
}

export interface Review {
  id: string;
  module_id: string;
  client_id: string;
  dev_id: string;
  rating: number;
  comment: string | null;
  created_at: string;
}
