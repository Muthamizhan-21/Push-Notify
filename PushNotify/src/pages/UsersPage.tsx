import React, { useState, useCallback, useRef, useEffect } from 'react';
import { UserIcon } from 'lucide-react';
import { ScrollableContent } from '../components/Layout/ScrollableContent';
import { SearchInput } from '../components/Search/SearchInput';
import { Spinner } from '../components/ui/Spinner';

export const UsersPage: React.FC = () => {
  const [users, setUsers] = useState<{email: string, status: string}[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const observerRef = useRef<IntersectionObserver | null>(null);

  // Initial fetch when component mounts
  useEffect(() => {
    fetchUsers(0, searchQuery);
  }, []);

  const fetchUsers = useCallback(async (start = 0, query = '') => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams({
        start: start.toString(),
        limit: '20',
        query: query || ''
      });
      
      const response = await fetch(`/api/method/pushnotify.api.list.users?${params.toString()}`);
      const data = await response.json();
      const newUsers = data.message || [];

      setUsers(prev => 
        start === 0 ? newUsers : [...prev, ...newUsers]
      );
      setHasMore(newUsers.length === 20);
    } catch (error) {
      console.error('Error fetching users:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const lastItemRef = useCallback((node: HTMLDivElement | null) => {
    if (isLoading) return;
    
    if (observerRef.current) observerRef.current.disconnect();
    
    observerRef.current = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting && hasMore) {
        const currentStart = users.length;
        fetchUsers(currentStart, searchQuery);
      }
    });
    
    if (node) observerRef.current.observe(node);
  }, [isLoading, hasMore, users.length, searchQuery, fetchUsers]);

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    setUsers([]);
    fetchUsers(0, query);
  };

  const getStatusColorClass = (status: string) => {
    switch(status) {
      case 'Registered':
        return 'text-green-600 dark:text-green-400';
      case 'Not Registered':
        return 'text-red-600 dark:text-red-400';
      default:
        return 'text-gray-500 dark:text-gray-400';
    }
  };

  const renderUsersList = () => {
    if (users.length === 0 && !isLoading) {
      return (
        <div className="flex items-center justify-center h-full text-gray-500 dark:text-gray-400">
          No users found
        </div>
      );
    }

    return users.map((user, index) => (
      <div 
        key={user.email} 
        ref={index === users.length - 1 ? lastItemRef : null}
        className="bg-white dark:bg-gray-800 rounded-lg shadow-sm mb-3 p-4"
      >
        <div className="flex items-center">
          <UserIcon className="w-8 h-8 mr-4 text-gray-500 dark:text-gray-400" />
          <div className="flex-1">
            <p className="font-medium text-gray-900 dark:text-white">{user.email}</p>
            <p className={`text-sm ${getStatusColorClass(user.status)}`}>
              {user.status}
            </p>
          </div>
        </div>
      </div>
    ));
  };

  return (
    <div className="flex flex-col h-full px-4 pt-2">
      <div className="mb-4">
        <SearchInput 
          value={searchQuery}
          onChange={handleSearch}
          placeholder="Search Users..."
        />
      </div>

      <ScrollableContent>
        {renderUsersList()}
        
        {isLoading && (
          <div className="flex justify-center items-center p-4">
            <Spinner />
          </div>
        )}
      </ScrollableContent>
    </div>
  );
};
