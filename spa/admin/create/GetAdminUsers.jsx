import React, { useState, useEffect } from "react";
import { useCreateEventContext } from "@/context/CreateEventContext";

const GetAdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(true);
  const { eventData, updateEventData } = useCreateEventContext();

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const config = window.BOOK_BUDDY_CONFIG || {};
        if (!config.apiRoot) {
          console.error("BOOK_BUDDY_CONFIG not found");
          return;
        }

        const response = await fetch(`${config.apiRoot}/admin-users`, {
          headers: {
            "X-WP-Nonce": config.nonce,
          },
        });

        if (!response.ok) throw new Error("Failed to fetch users");
        const data = await response.json();
        setUsers(data);
      } catch (error) {
        console.error("Error fetching users:", error);
      } finally {
        setLoadingUsers(false);
      }
    };

    fetchUsers();
  }, []);

  const handleHostChange = (e) => {
    const userId = e.target.value;
    const user = users.find((u) => u.id == userId);
    // Storing display name for preview purposes
    updateEventData({ host: user ? user.nickname : "" });
  };

  const selectedUserId =
    users.find((u) => u.nickname === eventData.host)?.id || "";

  return (
    <div>
      <select
        className="mt-1! w-full! border! rounded-md! px-3! py-[11px]! text-sm! focus:outline-none! focus:ring-1! focus:ring-blue-300! max-w-full!"
        onChange={handleHostChange}
        value={selectedUserId}
      >
        <option value="">Select a host</option>
        {users.map((user) => (
          <option key={user.id} value={user.id}>
            {user.nickname}
          </option>
        ))}
      </select>
    </div>
  );
};

export default GetAdminUsers;
