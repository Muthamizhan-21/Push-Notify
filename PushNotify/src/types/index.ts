export type Theme = 'light' | 'dark';

export interface Recipient {
  id: string;
  name: string;
  type: 'user' | 'group';
}

export interface Notification {
  title: string;
  message: string;
  creation: string;
  redirect_url?: string;
}

export interface NotificationResponse {
  message: {
    session_user_email: string;
    notifications: Notification[];
    total_count: number;
    has_more: boolean;
    next_start: number | null;
    error?: string;
  };
  error?: string;
}
