import React, { useState, useCallback, useEffect } from 'react';
import { SearchInput } from '../../Search/SearchInput';
import { Spinner } from '../../ui/Spinner';

interface Recipient {
  id: string;
  label: string;
}

interface GroupUserResponse {
  data: {
    active_users_list: string;
  };
}

interface RecipientSelectorProps {
  type: 'users' | 'groups';
  selectedIds: string[];
  onToggle: (id: string) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  onRecipientsUpdate?: (recipients: Recipient[]) => void;
}

export function RecipientSelector({ 
  type, 
  selectedIds, 
  onToggle, 
  searchQuery, 
  onSearchChange,
  onRecipientsUpdate
}: RecipientSelectorProps) {
  const [recipients, setRecipients] = useState<Recipient[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [page, setPage] = useState(0);
  const [groupUserMap, setGroupUserMap] = useState<{[key: string]: string[]}>({});

  const fetchRecipients = useCallback(async (start = 0, query = '') => {
    setIsLoading(true);
    try {
      let endpoint = '';
      if (type === 'users') {
        // Add "All" option at the beginning of users list
        if (start === 0) {
          const initialRecipients = [{ id: 'all', label: 'All Users' }];
          setRecipients(initialRecipients);
          onRecipientsUpdate?.(initialRecipients);
        }

        // Fetch users from PushNotify User doctype
        endpoint = `/api/resource/PushNotify User?fields=["external_id"]&limit_page_length=20&limit_start=${start}`;
        
        // If search query is provided, add filter
        if (query) {
          endpoint += `&filters=[["external_id", "like", "%${query}%"]]`;
        }
      } else {
        // Fetch groups from PushNotify Group doctype
        endpoint = `/api/resource/PushNotify Group?fields=["name"]&limit_page_length=20&limit_start=${start}`;
        
        // If search query is provided, add filter
        if (query) {
          endpoint += `&filters=[["name", "like", "%${query}%"]]`;
        }
      }
      
      const response = await fetch(endpoint);
      const data = await response.json();
      const newRecipients = data.data || [];

      // Transform recipients 
      const transformedRecipients: Recipient[] = newRecipients.map((item: any) => ({
        id: type === 'users' ? item.external_id : item.name,
        label: type === 'users' ? item.external_id : item.name
      }));

      const finalRecipients = start === 0 
        ? (type === 'users' 
            ? [{ id: 'all', label: 'All Users' }, ...transformedRecipients] 
            : transformedRecipients)
        : [...recipients, ...transformedRecipients];

      setRecipients(finalRecipients);
      onRecipientsUpdate?.(finalRecipients);
      
      setHasMore(transformedRecipients.length === 20);
      setPage(start === 0 ? 1 : page + 1);
    } catch (error) {
      console.error(`Error fetching ${type}:`, error);
    } finally {
      setIsLoading(false);
    }
  }, [type, page, recipients, onRecipientsUpdate]);

  // Initial fetch and search-triggered fetch
  useEffect(() => {
    setRecipients([]);
    fetchRecipients(0, searchQuery);
  }, [searchQuery, type]);

  // Scroll handler for infinite scroll
  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const { scrollTop, clientHeight, scrollHeight } = e.currentTarget;
    if (scrollHeight - scrollTop === clientHeight && hasMore && !isLoading) {
      fetchRecipients(page * 20, searchQuery);
    }
  };

  // Fetch group users when a group is selected
  const fetchGroupUsers = useCallback(async (groupName: string): Promise<Recipient[]> => {
    // Check if group users are already cached
    if (groupUserMap[groupName]) {
      return groupUserMap[groupName].map(email => ({ id: email, label: email }));
    }

    try {
      const response = await fetch(`/api/resource/PushNotify Group/${encodeURIComponent(groupName)}`);
      const data: GroupUserResponse = await response.json();
      
      // Assuming active_users_list is a JSON field with user emails
      const activeUsersList: string[] = JSON.parse(data.data.active_users_list || '[]');
      
      // Cache group users
      setGroupUserMap(prev => ({
        ...prev,
        [groupName]: activeUsersList
      }));

      return activeUsersList.map((email: string) => ({
        id: email,
        label: email
      }));
    } catch (error) {
      console.error('Error fetching group users:', error);
      return [];
    }
  }, [groupUserMap]);

  // Handle recipient toggle with special handling for 'All Users'
  const handleToggle = (id: string) => {
    if (id === 'all') {
      // If 'All Users' is selected, either select all or deselect all
      const allUserIds = recipients
        .filter(r => r.id !== 'all')
        .map(r => r.id);
      
      const isCurrentlySelected = allUserIds.every(userId => selectedIds.includes(userId));
      
      if (isCurrentlySelected) {
        // Deselect all
        onToggle('all_deselect');
      } else {
        // Select all
        onToggle('all_select');
      }
    } else {
      onToggle(id);
    }
  };

  // Determine if a recipient is checked
  const isRecipientChecked = (recipient: Recipient): boolean => {
    if (recipient.id === 'all') {
      return recipients
        .filter(r => r.id !== 'all')
        .every(r => selectedIds.includes(r.id));
    }

    if (type === 'groups') {
      // For groups, we need to check if all users in the group are selected
      const groupUsers = groupUserMap[recipient.id] || [];
      return groupUsers.every(userId => selectedIds.includes(userId));
    }

    return selectedIds.includes(recipient.id);
  };

  return (
    <div className="border rounded-lg dark:border-gray-600 h-full min-h-[300px] max-h-[500px] overflow-hidden w-full">
      <div className="p-2 sticky top-0 bg-white dark:bg-gray-800 z-10">
        <SearchInput 
          value={searchQuery}
          onChange={onSearchChange}
          placeholder={`Search ${type}`}
        />
      </div>
      <div 
        className="overflow-y-auto scrollbar-hide max-h-[calc(100%-50px)] px-2" 
        onScroll={handleScroll}
      >
        {recipients.length === 0 && !isLoading ? (
          <div className="text-center text-gray-500 dark:text-gray-400 p-4">
            No {type} found
          </div>
        ) : (
          recipients.map((recipient) => (
            <div 
              key={recipient.id}
              className="flex items-center p-2 hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer rounded-md transition-colors duration-200"
              onClick={() => {
                if (type === 'groups') {
                  fetchGroupUsers(recipient.id).then((groupUsers: Recipient[]) => {
                    // Ensure group users are fetched before toggling
                    const isGroupSelected = groupUsers.every(user => selectedIds.includes(user.id));
                    
                    if (isGroupSelected) {
                      // Deselect all users in the group
                      groupUsers.forEach((user: Recipient) => {
                        if (selectedIds.includes(user.id)) {
                          handleToggle(user.id);
                        }
                      });
                    } else {
                      // Select all users in the group
                      groupUsers.forEach((user: Recipient) => {
                        if (!selectedIds.includes(user.id)) {
                          handleToggle(user.id);
                        }
                      });
                    }
                  });
                } else {
                  handleToggle(recipient.id);
                }
              }}
            >
              <input 
                type="checkbox" 
                checked={isRecipientChecked(recipient)}
                onChange={() => {
                  if (type === 'groups') {
                    fetchGroupUsers(recipient.id).then((groupUsers: Recipient[]) => {
                      const isGroupSelected = groupUsers.every(user => selectedIds.includes(user.id));
                      
                      if (isGroupSelected) {
                        // Deselect all users in the group
                        groupUsers.forEach((user: Recipient) => {
                          if (selectedIds.includes(user.id)) {
                            handleToggle(user.id);
                          }
                        });
                      } else {
                        // Select all users in the group
                        groupUsers.forEach((user: Recipient) => {
                          if (!selectedIds.includes(user.id)) {
                            handleToggle(user.id);
                          }
                        });
                      }
                    });
                  } else {
                    handleToggle(recipient.id);
                  }
                }}
                className="mr-2 rounded text-blue-600 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 w-4 h-4"
              />
              <span className="text-gray-900 dark:text-white text-sm sm:text-base flex-1 truncate">
                {recipient.label}
              </span>
            </div>
          ))
        )}
        
        {isLoading && (
          <div className="flex justify-center items-center p-4">
            <Spinner />
          </div>
        )}
      </div>
    </div>
  );
}
