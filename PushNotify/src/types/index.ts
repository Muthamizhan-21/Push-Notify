export type Theme = 'dark' | 'light';

export interface Notification {
  id: string;
  title: string;
  message: string;
  timestamp: Date;
  read: boolean;
}

export interface Recipient {
  id: string;
  name: string;
  type: 'user' | 'group';
}