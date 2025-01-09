import React, { useState, useCallback, useRef, useEffect } from 'react';
import { UsersIcon, UserIcon } from 'lucide-react';
import { ScrollableContent } from '../components/Layout/ScrollableContent';
import { SearchInput } from '../components/Search/SearchInput';
import { Spinner } from '../components/ui/Spinner';
import { Modal } from '../components/Modal/Modal';

export const GroupsPage: React.FC = () => {
  const [groups, setGroups] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const observerRef = useRef<IntersectionObserver | null>(null);

  // New state for group users modal
  const [selectedGroup, setSelectedGroup] = useState<string | null>(null);
  const [groupUsers, setGroupUsers] = useState<string[]>([]);
  const [isUsersLoading, setIsUsersLoading] = useState(false);

  // Initial fetch when component mounts
  useEffect(() => {
    fetchGroups(0, searchQuery);
  }, []);

  const fetchGroups = useCallback(async (start = 0, query = '') => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams({
        start: start.toString(),
        limit: '20',
        query: query || ''
      });
      
      const response = await fetch(`/api/method/pushnotify.api.list.groups?${params.toString()}`);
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

  const fetchGroupUsers = useCallback(async (groupName: string) => {
    setIsUsersLoading(true);
    try {
      const params = new URLSearchParams({ group_name: groupName });
      const response = await fetch(`/api/method/pushnotify.api.group.get_users?${params.toString()}`, {
        method: 'GET',
        credentials: 'include'
      });
      
      if (!response.ok) {
        throw new Error('Failed to fetch group users');
      }
      
      const data = await response.json();
      setGroupUsers(data.message || []);
    } catch (error) {
      console.error('Error fetching group users:', error);
      setGroupUsers([]);
    } finally {
      setIsUsersLoading(false);
    }
  }, []);

  const handleGroupClick = (groupName: string) => {
    setSelectedGroup(groupName);
    fetchGroupUsers(groupName);
  };

  const closeGroupUsersModal = () => {
    setSelectedGroup(null);
    setGroupUsers([]);
  };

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
        className="bg-white dark:bg-gray-800 rounded-lg shadow-sm mb-3 p-4 cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700"
        onClick={() => handleGroupClick(group)}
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

  const renderGroupUsersModal = () => {
    return (
      <Modal 
        isOpen={!!selectedGroup} 
        onClose={closeGroupUsersModal} 
        title={`Users in Group: ${selectedGroup}`}
        modalClassName="w-[95%] sm:w-[85%] md:w-[70%] lg:w-[400px] max-h-[90vh] mx-auto rounded-xl shadow-xl border border-gray-200 dark:border-gray-700"
      >
        <div className="flex flex-col h-full">
          <div className="flex-1 overflow-y-auto p-4 sm:p-6">
            {isUsersLoading ? (
              <div className="flex flex-col items-center justify-center h-full space-y-4">
                <Spinner />
                <p className="text-gray-500 dark:text-gray-400">Loading users...</p>
              </div>
            ) : groupUsers.length > 0 ? (
              <div className="space-y-2">
                {groupUsers.map((user, index) => (
                  <div 
                    key={index} 
                    className="flex items-center p-3 bg-white dark:bg-gray-800 rounded-lg shadow-sm hover:shadow-md transition-shadow"
                  >
                    <div className="flex items-center justify-center w-8 h-8 mr-3 bg-gray-100 dark:bg-gray-700 rounded-full">
                      <UserIcon className="w-5 h-5 text-gray-500 dark:text-gray-400" />
                    </div>
                    <p className="text-gray-900 dark:text-white font-medium flex-1 truncate">{user}</p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-full p-6">
                <div className="w-16 h-16 mb-4 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center">
                  <UsersIcon className="w-8 h-8 text-gray-400 dark:text-gray-500" />
                </div>
                <p className="text-gray-600 dark:text-gray-300 text-center">
                  No users found in this group
                </p>
              </div>
            )}
          </div>
          
          <div className="p-4 border-t border-gray-100 dark:border-gray-700"></div>
        </div>
      </Modal>
    );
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

      {renderGroupUsersModal()}
    </div>
  );
};
