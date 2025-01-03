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
}

export function RecipientSelector({ 
  type, 
  selectedIds, 
  onToggle, 
  searchQuery, 
  onSearchChange 
}: RecipientSelectorProps) {
  const [recipients, setRecipients] = useState<Recipient[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [page, setPage] = useState(0);

  const fetchRecipients = useCallback(async (start = 0, query = '') => {
    setIsLoading(true);
    try {
      let endpoint = '';
      if (type === 'users') {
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

      setRecipients(prev => 
        start === 0 ? transformedRecipients : [...prev, ...transformedRecipients]
      );
      setHasMore(transformedRecipients.length === 20);
      setPage(start === 0 ? 1 : page + 1);
    } catch (error) {
      console.error(`Error fetching ${type}:`, error);
    } finally {
      setIsLoading(false);
    }
  }, [type, page]);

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
    try {
      const response = await fetch(`/api/resource/PushNotify Group/${encodeURIComponent(groupName)}`);
      const data: GroupUserResponse = await response.json();
      
      // Assuming active_users_list is a JSON field with user emails
      const activeUsersList: string[] = JSON.parse(data.data.active_users_list || '[]');
      
      return activeUsersList.map((email: string) => ({
        id: email,
        label: email
      }));
    } catch (error) {
      console.error('Error fetching group users:', error);
      return [];
    }
  }, []);

  return (
    <div className="border rounded-lg dark:border-gray-600 h-64 overflow-hidden">
      <div className="p-2">
        <SearchInput 
          value={searchQuery}
          onChange={onSearchChange}
          placeholder={`Search ${type}`}
        />
      </div>
      <div 
        className="max-h-[calc(100%-50px)] overflow-y-auto scrollbar-hide" 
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
              className="flex items-center p-2 hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer"
              onClick={() => {
                // Special handling for groups to fetch their users
                if (type === 'groups') {
                  fetchGroupUsers(recipient.id).then((groupUsers: Recipient[]) => {
                    // Add all group users to selected IDs
                    groupUsers.forEach((user: Recipient) => onToggle(user.id));
                  });
                } else {
                  onToggle(recipient.id);
                }
              }}
            >
              <input 
                type="checkbox" 
                checked={selectedIds.includes(recipient.id)}
                onChange={() => {
                  if (type === 'groups') {
                    fetchGroupUsers(recipient.id).then((groupUsers: Recipient[]) => {
                      groupUsers.forEach((user: Recipient) => onToggle(user.id));
                    });
                  } else {
                    onToggle(recipient.id);
                  }
                }}
                className="mr-2 rounded text-blue-600 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600"
              />
              <span className="text-gray-900 dark:text-white">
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
