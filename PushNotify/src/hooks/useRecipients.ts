import { useMemo } from 'react';
import { useFrappeGetCall } from 'frappe-react-sdk';
import type { Recipient } from '../types';

interface UsersResponse {
  message: Array<{ email: string; status: string }>;
}

interface GroupsResponse {
  message: string[];
}

export function useRecipients(type: 'users' | 'groups') {
  // Use appropriate API endpoint based on type
  const endpoint = type === 'users' 
    ? 'pushnotify.api.list.users'
    : 'pushnotify.api.list.groups';

  const { data, error, isValidating } = useFrappeGetCall<UsersResponse | GroupsResponse>(
    endpoint,
    {
      start: 0,
      limit: 100 // Fetch more recipients at once since this is for selection
    }
  );

  // Transform the API response into Recipient[] format
  const recipients = useMemo(() => {
    if (!data?.message) return [];

    if (type === 'users') {
      const usersData = data as UsersResponse;
      return usersData.message.map(user => ({
        id: user.email,
        name: user.email,
        type: 'user' as const
      }));
    } else {
      const groupsData = data as GroupsResponse;
      return groupsData.message.map(group => ({
        id: group,
        name: group,
        type: 'group' as const
      }));
    }
  }, [data, type]);

  return { 
    recipients, 
    isLoading: isValidating, 
    error: error ? 'Failed to fetch recipients' : null 
  };
}
