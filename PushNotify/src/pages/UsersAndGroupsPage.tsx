import React, { useState, useCallback, useRef, useEffect } from 'react';
import { UserIcon, UsersIcon } from 'lucide-react';
import { ScrollableContent } from '../components/Layout/ScrollableContent';
import { SearchInput } from '../components/Search/SearchInput';
import { Spinner } from '../components/ui/Spinner';

interface User {
  email: string;
  status: 'Registered' | 'Not Registered';
}

interface Group {
  name: string;
}

export const UsersAndGroupsPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'users' | 'groups'>('users');
  const [users, setUsers] = useState<User[]>([]);
  const [groups, setGroups] = useState<Group[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const observerRef = useRef<IntersectionObserver | null>(null);

  // Initial fetch when component mounts or tab changes
  useEffect(() => {
    if (activeTab === 'users') {
      fetchUsers(0, searchQuery);
    } else {
      fetchGroups(0, searchQuery);
    }
  }, [activeTab]);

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
        const currentStart = activeTab === 'users' ? users.length : groups.length;
        activeTab === 'users' 
          ? fetchUsers(currentStart, searchQuery)
          : fetchGroups(currentStart, searchQuery);
      }
    });
    
    if (node) observerRef.current.observe(node);
  }, [activeTab, isLoading, hasMore, users.length, groups.length, searchQuery, fetchUsers, fetchGroups]);

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    setUsers([]);
    setGroups([]);
    
    if (activeTab === 'users') {
      fetchUsers(0, query);
    } else {
      fetchGroups(0, query);
    }
  };

  const renderUsersList = () => {
    if (users.length === 0 && !isLoading) {
      return (
        <div className="flex items-center justify-center h-full text-gray-500">
          No users found
        </div>
      );
    }

    return users.map((user, index) => (
      <div 
        key={user.email} 
        ref={index === users.length - 1 ? lastItemRef : null}
        className="flex items-center p-4 border-b border-gray-200"
      >
        <UserIcon className="w-8 h-8 mr-4 text-gray-500" />
        <div>
          <p>{user.email}</p>
          <p className={`text-sm ${user.status === 'Registered' ? 'text-green-500' : 'text-red-500'}`}>
            {user.status}
          </p>
        </div>
      </div>
    ));
  };

  const renderGroupsList = () => {
    if (groups.length === 0 && !isLoading) {
      return (
        <div className="flex items-center justify-center h-full text-gray-500">
          No groups found
        </div>
      );
    }

    return groups.map((group, index) => (
      <div 
        key={group.name} 
        ref={index === groups.length - 1 ? lastItemRef : null}
        className="flex items-center p-4 border-b border-gray-200"
      >
        <UsersIcon className="w-8 h-8 mr-4 text-gray-500" />
        <div>
          <p>{group.name}</p>
        </div>
      </div>
    ));
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex border-b">
        <button 
          className={`flex-1 p-4 ${activeTab === 'users' ? 'bg-blue-50 border-b-2 border-blue-500' : ''}`}
          onClick={() => setActiveTab('users')}
        >
          Users
        </button>
        <button 
          className={`flex-1 p-4 ${activeTab === 'groups' ? 'bg-blue-50 border-b-2 border-blue-500' : ''}`}
          onClick={() => setActiveTab('groups')}
        >
          Groups
        </button>
      </div>

      <SearchInput 
        value={searchQuery}
        onChange={handleSearch}
        placeholder={`Search ${activeTab === 'users' ? 'Users' : 'Groups'}...`}
      />

      <ScrollableContent>
        {activeTab === 'users' ? renderUsersList() : renderGroupsList()}
        
        {isLoading && (
          <div className="flex justify-center items-center p-4">
            <Spinner />
          </div>
        )}
      </ScrollableContent>
    </div>
  );
};
