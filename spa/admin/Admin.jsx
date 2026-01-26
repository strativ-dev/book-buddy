import React, { useState } from "react";
import ReactDom from "react-dom/client";
import Sidebar from "./Sidebar";
import CreatePage from "./create/CreatePage";
import ContactsPage from "./ContactsPage";
import AvailabilityPage from "./AvailabilityPage";
import MeetingsPage from "./MeetingsPage";
import AdminSettings from "./AdminSettings";
import { Bell } from "lucide-react";
import { CreateEventProvider } from "@/context/CreateEventContext";
import { useCreateEventContext } from "@/context/CreateEventContext";
import { Toaster } from "react-hot-toast";

const Admin = () => {
  const { eventData, updateEventData } = useCreateEventContext();

  const handleSwitchTab = (tab) => {
    updateEventData({ tab });
  };

  const renderView = () => {
    switch (eventData.tab) {
      case "create":
        return <CreatePage />;
      case "availability":
        return <AvailabilityPage />;
      case "contacts":
        return <ContactsPage />;
      case "adminSettings":
        return <AdminSettings />;
      case "meetings":
      default:
        return <MeetingsPage />;
    }
  };

  return (
    <div className="flex bg-gray-50 h-[calc(100vh-32px)] overflow-hidden">
      <div>
        <Toaster />
      </div>
      <div className="h-full shrink-0">
        <Sidebar currentView={eventData.tab} onNavigate={handleSwitchTab} />
      </div>
      <main className="flex-1 flex flex-col h-full overflow-hidden">
        {/* Top Header */}
        <header className="bg-white border-b border-gray-200 h-16 px-8 flex items-center justify-between shrink-0">
          <h2 className="text-xl font-semibold text-gray-800">
            {eventData.tab === "meetings" && "Scheduled events"}
            {eventData.tab === "availability" && "Availability"}
            {eventData.tab === "contacts" && "Contacts"}
            {eventData.tab === "create" && "Create event"}
            {eventData.tab === "adminSettings" && "Admin Settings"}
          </h2>
          <div className="flex items-center gap-4">
            <div className="relative">
              <Bell />
              <div className="absolute top-0 right-0 w-2 h-2 bg-red-500 rounded-full"></div>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <div className="flex-1 overflow-y-auto p-8">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 min-h-[400px]">
            {renderView()}
          </div>
        </div>
      </main>
    </div>
  );
};

export default Admin;

const adminRoot = document.getElementById("book-buddy-admin");

if (adminRoot) {
  ReactDom.createRoot(adminRoot).render(
    <CreateEventProvider>
      <Admin />
    </CreateEventProvider>,
  );
} else {
  // console.log("Book Buddy: No admin root element found");
}
