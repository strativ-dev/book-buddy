import React, { useState, useEffect } from "react";
import {getCurrentUser} from "@/helper/currentUserActions";
import { Settings } from "lucide-react";
import { useCreateEventContext } from "@/context/CreateEventContext";

const Sidebar = () => {
  const [currentUser, setCurrentUser] = useState(null);
  const { eventData, updateEventData } = useCreateEventContext();



  const handleSwitchTab = (tab) => {
    updateEventData({ tab });
  };

  useEffect(() => {
    const fetchUser = async () => {
      const user = await getCurrentUser();
      setCurrentUser(user);
    };
    fetchUser();
  }, []);

  console.log(currentUser)

  return (
    <aside className="w-64 h-full bg-white border-r border-gray-200 flex flex-col font-sans">
      {/* Logo Area */}
      <div className="h-16 flex items-center px-6 border-b border-gray-100">
        <span className="text-xl font-bold text-blue-600 tracking-tight">
          Book Buddy
        </span>
      </div>

      {/* Create Button */}
      <div className="p-6">
        <button
          className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-4 rounded-full shadow-sm transition-all duration-200 hover:shadow-md"
          onClick={() => handleSwitchTab("create")}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={2.5}
            stroke="currentColor"
            className="w-5 h-5"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M12 4.5v15m7.5-7.5h-15"
            />
          </svg>
          <span>Create</span>
        </button>
      </div>

      {/* Navigation Menu */}
      <nav className="flex-1 px-3 space-y-1">
        <NavItem
          icon={
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={1.5}
              stroke="currentColor"
              className="w-5 h-5"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5"
              />
            </svg>
          }
          label="Meetings"
          active={eventData.tab === "meetings"}
          onClick={() => handleSwitchTab("meetings")}
        />

        <NavItem
          icon={
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={1.5}
              stroke="currentColor"
              className="w-5 h-5"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z"
              />
            </svg>
          }
          label="Contacts"
          active={eventData.tab === "contacts"}
          onClick={() => handleSwitchTab("contacts")}
        />

        <NavItem
          icon={
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={1.5}
              stroke="currentColor"
              className="w-5 h-5"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          }
          label="Availability"
          active={eventData.tab === "availability"}
          onClick={() => handleSwitchTab("availability")}
        />
      </nav>

      {/* User Profile Footer */}
      <div className="p-4 border-t border-gray-200 mt-auto">
        <button className="w-full flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-gray-50 transition-colors text-left">
          <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-bold text-sm">
            {currentUser
              ? currentUser.nickname?.charAt(0).toUpperCase()
              : ""}
          </div>
          <div className="flex-1 min-w-0">
            {currentUser ? (
              <p className="text-sm font-medium text-gray-900 truncate">
                {currentUser.nickname}
              </p>
            ) : (
              <div className="h-4 bg-gray-200 rounded w-24 animate-pulse"></div>
            )}
          </div>
        </button>
        <NavItem
          icon={<Settings />}
          label="Settings"
          active={eventData.tab === "adminSettings"}
          onClick={() => handleSwitchTab("adminSettings")}
          className="cursor-pointer"
        />
      </div>
    </aside>
  );
};

const NavItem = ({ icon, label, active = false, onClick }) => {
  return (
    <button
      className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors group w-full ${
        active
          ? "bg-blue-50 text-blue-600"
          : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
      }`}
      onClick={onClick}
    >
      <div
        className={`${
          active ? "text-blue-600" : "text-gray-400 group-hover:text-gray-500"
        }`}
      >
        {icon}
      </div>
      <span className="font-medium text-sm">{label}</span>
    </button>
  );
};

export default Sidebar;
