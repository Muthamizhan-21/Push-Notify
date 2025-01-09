import React, { useState, useCallback, useRef, useEffect } from 'react';
import { UserIcon } from 'lucide-react';
import { useFrappeGetCall } from 'frappe-react-sdk';
import { ScrollableContent } from '../components/Layout/ScrollableContent';
import { SearchInput } from '../components/Search/SearchInput';
import { Spinner } from '../components/ui/Spinner';

interface User {
  email: string;
  status: string;
}

interface UsersResponse {
  message: User[];
}

export const UsersPage: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [start, setStart] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const observerRef = useRef<IntersectionObserver | null>(null);

  const { data, error, isValidating } = useFrappeGetCall<UsersResponse>('pushnotify.api.list.users', {
    start: start,
    limit: 20,
    query: searchQuery || ''
  });

  const users = data?.message || [];
  const isLoading = isValidating && users.length === 0;
  const isFetchingMore = isValidating && users.length > 0;

  useEffect(() => {
    if (data?.message) {
      setHasMore(data.message.length === 20);
    }
  }, [data]);

  const lastItemRef = useCallback((node: HTMLDivElement | null) => {
    if (isValidating) return;
    
    if (observerRef.current) observerRef.current.disconnect();
    
    observerRef.current = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting && hasMore) {
        setStart(prev => prev + 20);
      }
    });
    
    if (node) observerRef.current.observe(node);
  }, [isValidating, hasMore]);

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    setStart(0);
    setHasMore(true);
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

    return users.map((user: User, index: number) => (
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
