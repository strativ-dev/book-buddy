import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import MeetingType from "./MeetingType";
import GetAdminUsers from "./GetAdminUsers";
import { useCreateEventContext } from "@/context/CreateEventContext";
import { createGoogleMeeting } from "@/helper/googleMeetingActions";
import { getCurrentUserSettings } from "@/helper/currentUserActions";
import formatDateForGoogleMeet from "@/helper/formatDateForGoogleMeet";
import { saveMeetingToDb } from "@/helper/currentUserMeetingActions";
import BookingConfirmation from "./calendar/booking-confirmation";
import { toast } from "react-hot-toast";

const CreatePage = () => {
  const { eventData, updateEventData } = useCreateEventContext();
  const [isLoading, setIsLoading] = useState(false);
  const [userSettings, setUserSettings] = useState(null);
  const [showConfirmation, setShowConfirmation] = useState(false);

  useEffect(() => {
    getCurrentUserSettings().then((settings) => {
      setUserSettings(settings);
      updateEventData({
        timezone: settings.timezone || "Asia/Dhaka",
        admin_phone: settings.admin_phone || "",
        admin_email: settings.admin_email || "",
      });
    });
  }, []);

  const handleCreateEvent = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    const toastOpts = { position: "bottom-right", duration: 5000 };
    const stop = (msg) => {
      toast.error(msg, toastOpts);
      setIsLoading(false);
    };

    const { meeting_type, title, description } = eventData;

    // Common validation
    if (!title) return stop("Please enter a title for the meeting");
    if (!description) return stop("Please enter a description for the meeting");

    // Video-specific flow
    if (meeting_type === "video") {
      if (!eventData.meeting_date || !eventData.meeting_start_time)
        return stop("Please select date and time");

      try {
        const { startTime, endTime } = formatDateForGoogleMeet(eventData);
        const res = await createGoogleMeeting({
          title,
          description,
          startTime,
          endTime,
          timeZone: eventData.timezone,
          calendarId: "primary",
        });

        if (res.error) {
          const authFailed = res.error.code === 401 || res.error.code === 403;
          return stop(
            authFailed
              ? "Google Authorization failed. Please login again."
              : `Error: ${res.error.message}`,
          );
        }

        if (res?.status !== "confirmed")
          return stop("Google meeting creation failed");

        const dbRes = await saveMeetingToDb({
          ...eventData,
          meetingLink: res.hangoutLink || "",
          google_event_id: res.id || "",
        });
        updateEventData({
          meetingCreated: true,
          meetingLink: res.hangoutLink || "",
          id: dbRes.id,
        });

        toast.success("Google meeting created", toastOpts);
        setShowConfirmation(true);
      } catch (err) {
        console.error("Failed to create Google meeting", err);
        const msg =
          err.message === "Missing Google access token"
            ? "Please login to Google Calendar first"
            : err.message?.startsWith("Invalid Access Token")
              ? err.message
              : "Failed to create Google meeting";
        return stop(msg);
      }
      return;
    }

    // Phone-specific validation
    if (meeting_type === "phone" && !eventData.clientPhone)
      return stop("Please enter a phone number for the meeting");

    // In-person-specific validation
    if (meeting_type === "in-person" && !eventData.location)
      return stop("Please enter a location URL for the meeting");

    // Save non-video meetings
    try {
      const dbRes = await saveMeetingToDb(eventData);
      updateEventData({
        meetingCreated: true,
        id: dbRes.id,
      });
      setShowConfirmation(true);
    } catch {
      stop("Failed to save meeting to database");
    } finally {
      setIsLoading(false);
    }
  };

  console.log(eventData)

  const handleChange = (e) => {
    const { name, value } = e.target;
    updateEventData({
      [name]: value,
    });
  };

  return (
    <div className="space-y-6">
      <h3 className="text-lg font-medium text-gray-900">Create event</h3>
      <form className="space-y-4">
        <div>
          <label className="block font-semibold! text-lg! text-gray-700!">
            Title
          </label>
          <input
            type="text"
            className="mt-1! w-full border rounded-md! px-3! py-2! text-sm! focus:outline-none! focus:ring-1! focus:ring-blue-300!"
            placeholder="Meeting with..."
            name="title"
            required
            value={eventData.title}
            onChange={handleChange}
          />
        </div>

        <div>
          <label className="block font-semibold! text-lg! text-gray-700!">
            Description
          </label>
          <textarea
            className="mt-1! w-full border rounded-md! px-3! py-2! text-sm! focus:outline-none! focus:ring-1! focus:ring-blue-300!"
            rows={4}
            placeholder="Add a description..."
            required
            name="description"
            value={eventData.description}
            onChange={handleChange}
          />
        </div>

        <div>
          <label className="block font-semibold! text-lg! text-gray-700!">
            Host
          </label>
          <GetAdminUsers />
        </div>

        <div>
          <label className="block font-semibold! text-lg! text-gray-700!">
            Location
          </label>
          <div>
            <MeetingType />
          </div>
        </div>

        <div className="flex gap-3">
          {/* Shadcn Buttons */}
          <Button
            type="submit"
            variant="default"
            size="lg"
            className="bg-blue-600 hover:bg-blue-700 text-white font-lg outline-none cursor-pointer"
            onClick={handleCreateEvent}
            disabled={isLoading}
          >
            {isLoading ? <Spinner className="mr-2 h-5 w-5 animate-spin" /> : ""}
            Create
          </Button>
          <Button type="button" variant="outline" size="lg">
            Cancel
          </Button>
        </div>
      </form>

      {showConfirmation && (
        <BookingConfirmation
          onClose={() => {
            setShowConfirmation(false);
            window.location.reload();
          }}
        />
      )}
    </div>
  );
};

export default CreatePage;
