export interface UserProfile {
  id: string;
  username: string;
  email: string;
  created_at: string;
  updated_at: string;
}

export interface AuthSession {
  user: UserProfile;
  expires_at: string;
}

export interface LoginPayload {
  email?: string;
  username?: string;
  password: string;
}

export interface RegisterPayload {
  username: string;
  email: string;
  password: string;
}

export type ThemeMode = "light" | "dark";

export interface UserPreferences {
  theme_mode: ThemeMode;
  table_page_size: number;
}
