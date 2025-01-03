import React, { useState, useCallback, useRef, useEffect } from 'react';
import { UsersIcon } from 'lucide-react';
import { ScrollableContent } from '../components/Layout/ScrollableContent';
import { SearchInput } from '../components/Search/SearchInput';
import { Spinner } from '../components/ui/Spinner';

export const GroupsPage: React.FC = () => {
  const [groups, setGroups] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const observerRef = useRef<IntersectionObserver | null>(null);

  // Initial fetch when component mounts
  useEffect(() => {
    fetchGroups(0, searchQuery);
  }, []);

  const fetchGroups = useCallback(async (start = 0, query = '') => {
    setIsLoading(true);
    try {
      const endpoint = query 
        ? `/api/method/pushnotify.api.list.search_group?query=${encodeURIComponent(query)}&start=${start}&limit=20`
        : `/api/method/pushnotify.api.list.groups?start=${start}&limit=20`;
      
      const response = await fetch(endpoint);
      const data = await response.json();
      const newGroups = data.message || [];

      setGroups(prev => 
        start === 0 ? newGroups : [...prev, ...newGroups]
      );
      setHasMore(newGroups.length === 20);
    } catch (error) {
      console.error('Error fetching groups:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const lastItemRef = useCallback((node: HTMLDivElement | null) => {
    if (isLoading) return;
    
    if (observerRef.current) observerRef.current.disconnect();
    
    observerRef.current = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting && hasMore) {
        const currentStart = groups.length;
        fetchGroups(currentStart, searchQuery);
      }
    });
    
    if (node) observerRef.current.observe(node);
  }, [isLoading, hasMore, groups.length, searchQuery, fetchGroups]);

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    setGroups([]);
    fetchGroups(0, query);
  };

  const renderGroupsList = () => {
    if (groups.length === 0 && !isLoading) {
      return (
        <div className="flex items-center justify-center h-full text-gray-500 dark:text-gray-400">
          No groups found
        </div>
      );
    }

    return groups.map((group, index) => (
      <div 
        key={group} 
        ref={index === groups.length - 1 ? lastItemRef : null}
        className="bg-white dark:bg-gray-800 rounded-lg shadow-sm mb-3 p-4"
      >
        <div className="flex items-center">
          <UsersIcon className="w-8 h-8 mr-4 text-gray-500 dark:text-gray-400" />
          <div className="flex-1">
            <p className="font-medium text-gray-900 dark:text-white">{group}</p>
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
          placeholder="Search Groups..."
        />
      </div>

      <ScrollableContent>
        {renderGroupsList()}
        
        {isLoading && (
          <div className="flex justify-center items-center p-4">
            <Spinner />
          </div>
        )}
      </ScrollableContent>
    </div>
  );
};
