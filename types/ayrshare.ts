export interface AyrshareUser {
  id: string;
  email?: string;
  profileKey?: string;
  linkedAccounts?: string[];
}

export interface AyrshareResponse {
  success: boolean;
  url?: string;
  error?: string;
  message?: string;
}

export interface SocialLinkingResult {
  success: boolean;
  profileKey?: string;
  linkedPlatforms?: string[];
  error?: string;
}

export interface AyrshareConfig {
  apiKey: string;
  baseUrl: string;
  redirectScheme: string;
}