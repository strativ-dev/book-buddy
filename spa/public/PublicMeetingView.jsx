import React, { useEffect, useState } from "react";
import { useCreateEventContext } from "@/context/CreateEventContext";
import BookingConfirmation from "@/admin/create/calendar/booking-confirmation";
import { Spinner } from "@/components/ui/spinner";

export default function PublicMeetingView() {
  const { updateEventData } = useCreateEventContext();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchMeeting = async () => {
      try {
        const meetingId = window.BOOK_BUDDY_CONFIG?.meetingId;
        if (!meetingId) {
          throw new Error("No meeting ID provided");
        }

        const response = await fetch(
          `${window.BOOK_BUDDY_CONFIG.apiRoot}/get-meeting/${meetingId}`,
          {
            headers: {
              "X-WP-Nonce": window.BOOK_BUDDY_CONFIG.nonce,
            },
          }
        );

        if (!response.ok) {
          throw new Error("Failed to fetch meeting details");
        }

        const data = await response.json();
        
        const mappedData = {
            ...data,
            meetingLink: data.meeting_link,
        };

        updateEventData(mappedData);
      } catch (err) {
        console.error(err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchMeeting();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <Spinner size="lg" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex justify-center items-center min-h-screen text-red-500">
        Error: {error}
      </div>
    );
  }

  return <BookingConfirmation onClose={() => {}} isPublicView={true} />;
}
