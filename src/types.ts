export type ViewMode = 'client' | 'admin';

export type MilestoneStatus = 'Selesai' | 'Dalam Proses' | 'Belum Dimulai';

export interface ProjectInfo {
  title: string;
  address: string;
  startDate: string;
  endDate: string;
  pm: string;
  pmPhone?: string;
}

export interface Milestone {
  icon: string;
  title: string;
  status: MilestoneStatus;
  progress: number;
  target: string;
  desc: string;
}

export interface DailyLog {
  id: string;
  date: string;
  title: string;
  desc: string;
  image: string | null;
  milestoneTitle?: string;
}

export type ToastType = 'success' | 'error' | 'info';

export interface ToastState {
  visible: boolean;
  message: string;
  type: ToastType;
}

export interface AdminCredentials {
  username: string;
  password: string;
}

export interface GitHubSyncConfig {
  owner: string;
  repo: string;
  branch: string;
  token: string;
}

export interface DatabasePayload {
  project: ProjectInfo;
  milestones: Milestone[];
  logs: DailyLog[];
}

export interface ProjectSummary {
  id: string;
  code: string;
  type: string;
  title: string;
  pm: string;
  updatedAt: string;
}

export interface ProjectDocument extends DatabasePayload {
  id: string;
  code: string;
  type: string;
}

export interface GalleryItem {
  id: string;
  title: string;
  location: string;
  category: string;
  description: string;
  image: string;
  instagramUrl?: string;
}

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  photo: string;
}

export interface AboutInfo {
  headline: string;
  description: string;
  address: string;
  instagram: string;
  whatsapp: string;
}

export interface SiteContent {
  gallery: GalleryItem[];
  about: AboutInfo;
  team: TeamMember[];
}
