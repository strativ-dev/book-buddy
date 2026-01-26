import React, { useState } from "react";
import { Video, MapPin, Phone } from "lucide-react";
import { cn } from "@/lib/utils";
import useGoogleCalendar from "@/hooks/useGoogleCalendar";
import BookingCalendar from "./calendar/BookingCalendar";
import { useCreateEventContext } from "@/context/CreateEventContext";

const MeetingType = ({ userSettings }) => {
  const { eventData, updateEventData } = useCreateEventContext();
  const { isConnected, loading, error, login } = useGoogleCalendar();

  const handleMeetingTypeChange = (type) => {
    updateEventData({ meeting_type: type });
  };

  const options = [
    { id: "video", label: "Google meet", icon: Video },
    { id: "phone", label: "Phone call", icon: Phone },
    { id: "in-person", label: "In-person", icon: MapPin },
  ];


  return (
    <div className="mt-2">
      <div className="flex gap-4 items-center">
        {options.map((option) => (
          <div
            key={option.id}
            onClick={() => handleMeetingTypeChange(option.id)}
            className={cn(
              "flex flex-col items-center justify-center space-y-2 border rounded-md w-36 h-28 cursor-pointer transition-all duration-200 ease-in-out",
              eventData.meeting_type === option.id
                ? "border-blue-600 bg-blue-50"
                : "border-gray-300 bg-white hover:border-blue-400"
            )}
          >
            <option.icon
              className={cn(
                "w-7 h-7",
                eventData.meeting_type === option.id
                  ? "text-blue-600"
                  : "text-gray-500"
              )}
            />
            <p
              className={cn(
                "text-sm font-medium",
                eventData.meeting_type === option.id
                  ? "text-blue-600"
                  : "text-gray-700"
              )}
            >
              {option.label}
            </p>
          </div>
        ))}
      </div>
      {eventData.meeting_type === "video" && !isConnected ? (
        <div className="mt-4 border border-yellow-300 bg-yellow-50 text-yellow-800 rounded-md p-3">
          <div className="flex items-center justify-between">
            <div className="text-sm">
              Google Meet requires a connected Google calendar. Please sign in.
            </div>
            <button
              onClick={login}
              disabled={loading}
              className={cn(
                "px-3 py-1.5 rounded-md text-sm font-medium",
                "bg-blue-600 text-white hover:bg-blue-700",
                loading && "opacity-70 cursor-not-allowed"
              )}
            >
              {loading ? "Signing in..." : "Login with Google"}
            </button>
          </div>
          {error && (
            <div className="mt-2 text-xs text-red-600">
              {error.message || "Google login failed"}
            </div>
          )}
        </div>
      ) : eventData.meeting_type === "video" && isConnected ? (
        <div className="mt-4 border border-blue-300 bg-blue-50 text-blue-800 rounded-md p-3">
          <BookingCalendar />
        </div>
      ) : null}

      {eventData.meeting_type == "phone" && (
        <div className="mt-4 border border-blue-300 bg-blue-50 text-blue-800 rounded-md p-3">
          {!eventData?.admin_phone && (
            <div className="text-sm">
              Your phone number isn't set, please update it in your profile under settings.
            </div>
          )}
          <input
            type="text"
            className="mt-1! w-full border rounded-md! px-3! py-2! text-sm! focus:outline-none! focus:ring-1! focus:ring-blue-300!"
            placeholder="Client's Phone Number"
            value={eventData.clientPhone}
            onChange={(e) => updateEventData({ clientPhone: e.target.value })}
          />
        </div>
      )}

      {eventData.meeting_type == "in-person" && (
        <div className="mt-4 border border-black-400 bg-blue-50 rounded-md p-3">
          <div className="text-sm mb-3">
            In-person meeting requires a physical location. Please add the map
            location below.
          </div>
          <input
            type="text"
            className="mt-1! w-full border rounded-md! px-3! py-2! text-sm! focus:outline-none! focus:ring-1! focus:ring-blue-300!"
            placeholder="Map URL"
            value={eventData.location}
            onChange={(e) => updateEventData({ location: e.target.value })}
          />
        </div>
      )}
    </div>
  );
};

export default MeetingType;
