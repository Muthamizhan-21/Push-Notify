import React, { useState, useCallback, useRef, useEffect } from 'react';
import { UserIcon } from 'lucide-react';
import { ScrollableContent } from '../components/Layout/ScrollableContent';
import { SearchInput } from '../components/Search/SearchInput';
import { Spinner } from '../components/ui/Spinner';

interface User {
  email: string;
  status: 'Registered' | 'Not Registered';
}

export const UsersPage: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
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
      const endpoint = query 
        ? `/api/method/pushnotify.api.list.search_user?query=${encodeURIComponent(query)}&start=${start}&limit=20`
        : `/api/method/pushnotify.api.list.users?start=${start}&limit=20`;
      
      const response = await fetch(endpoint);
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
            <p className={`text-sm ${user.status === 'Registered' ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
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
