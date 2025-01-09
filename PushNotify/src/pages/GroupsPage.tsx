import React, { useState, useCallback, useRef, useEffect } from 'react';
import { UsersIcon, UserIcon } from 'lucide-react';
import { useFrappeGetCall } from 'frappe-react-sdk';
import { ScrollableContent } from '../components/Layout/ScrollableContent';
import { SearchInput } from '../components/Search/SearchInput';
import { Spinner } from '../components/ui/Spinner';
import { Modal } from '../components/Modal/Modal';

interface GroupsResponse {
  message: string[];
}

interface GroupUsersResponse {
  message: string[];
}

export const GroupsPage: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [start, setStart] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const observerRef = useRef<IntersectionObserver | null>(null);
  const [selectedGroup, setSelectedGroup] = useState<string | null>(null);

  // Fetch groups using SDK
  const { 
    data: groupsData, 
    error: groupsError, 
    isValidating: isLoadingGroups 
  } = useFrappeGetCall<GroupsResponse>('pushnotify.api.list.groups', {
    start,
    limit: 20,
    query: searchQuery || ''
  });

  // Fetch group users using SDK
  const {
    data: usersData,
    error: usersError,
    isValidating: isLoadingUsers
  } = useFrappeGetCall<GroupUsersResponse>(
    'pushnotify.api.group.get_users',
    { 
      group_name: selectedGroup || '',
      // Add cache busting to ensure fresh data
      _: Date.now()
    },
    { 
      enabled: !!selectedGroup,
      revalidateOnFocus: false // Prevent unnecessary revalidation
    }
  );

  const groups = groupsData?.message || [];
  const groupUsers = usersData?.message || [];

  const handleGroupClick = (groupName: string) => {
    setSelectedGroup(groupName);
  };

  const closeGroupUsersModal = () => {
    setSelectedGroup(null);
  };

  // Update hasMore when groups data changes
  useEffect(() => {
    if (groupsData?.message) {
      setHasMore(groupsData.message.length === 20);
    }
  }, [groupsData]);

  const lastItemRef = useCallback((node: HTMLDivElement | null) => {
    if (isLoadingGroups) return;
    
    if (observerRef.current) observerRef.current.disconnect();
    
    observerRef.current = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting && hasMore) {
        setStart(prev => prev + 20);
      }
    });
    
    if (node) observerRef.current.observe(node);
  }, [isLoadingGroups, hasMore]);

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    setStart(0);
    setHasMore(true);
  };

  const renderGroupsList = () => {
    if (groups.length === 0 && !isLoadingGroups) {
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
      <div 
        className={`
          fixed inset-0 z-50 flex items-center justify-center 
          bg-black bg-opacity-50 
          ${selectedGroup ? 'visible' : 'invisible'}
        `}
        onClick={closeGroupUsersModal}
      >
        <div 
          className="
            bg-white dark:bg-gray-800 
            rounded-lg 
            w-11/12 max-w-md 
            max-h-[90vh] 
            flex flex-col 
            relative
            overflow-hidden
            shadow-xl
          "
          onClick={(e) => e.stopPropagation()}
        >
          <div className="p-6 flex flex-col h-full">
            <h2 className="
              text-lg font-semibold 
              text-gray-900 dark:text-white 
              mb-4
            ">
              Users in Group: {selectedGroup}
            </h2>
            
            <div className="flex-1 overflow-y-auto">
            {isLoadingUsers ? (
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
          
            <div className="
              text-sm text-gray-500 dark:text-gray-400 
              mt-auto 
              pt-4 
              border-t border-gray-200 dark:border-gray-700
            ">
              {groupUsers.length} users
            </div>
          </div>
        </div>
      </div>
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
        
        {isLoadingGroups && (
          <div className="flex justify-center items-center p-4">
            <Spinner />
          </div>
        )}
      </ScrollableContent>

      {renderGroupUsersModal()}
    </div>
  );
};
