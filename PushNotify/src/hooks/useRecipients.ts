import { useState, useEffect } from 'react';
import type { Recipient } from '../types';

// Mock data - replace with actual API calls
const MOCK_USERS: Recipient[] = [
  { id: '1', name: 'John Doe', type: 'user' },
  { id: '2', name: 'Jane Smith', type: 'user' },
];

const MOCK_GROUPS: Recipient[] = [
  { id: '3', name: 'Marketing Team', type: 'group' },
  { id: '4', name: 'Development Team', type: 'group' },
];

export function useRecipients(type: 'users' | 'groups') {
  const [recipients, setRecipients] = useState<Recipient[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Simulate API call
    const fetchRecipients = async () => {
      try {
        setIsLoading(true);
        // Simulate network delay
        await new Promise(resolve => setTimeout(resolve, 500));
        
        setRecipients(type === 'users' ? MOCK_USERS : MOCK_GROUPS);
        setError(null);
      } catch (err) {
        setError('Failed to fetch recipients');
      } finally {
        setIsLoading(false);
      }
    };

    fetchRecipients();
  }, [type]);

  return { recipients, isLoading, error };
}