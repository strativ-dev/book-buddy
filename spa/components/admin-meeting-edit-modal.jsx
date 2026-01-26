import { useState, useRef } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "./ui/button";
import { Input } from "@/components/ui/input";
import { updateMeeting } from "@/helper/currentUserMeetingActions";
import { Spinner } from "@/components/ui/spinner";
import toast from "react-hot-toast";
import formatDateForGoogleMeet from "@/helper/formatDateForGoogleMeet";
import { updateGoogleMeeting } from "@/helper/googleMeetingActions";

export default function AdminMeetingEditModal({
  data,
  setData,
  onClose,
  isOpen,
  onUpdated,
}) {
  const [isLoading, setIsLoading] = useState(false);
  const initialDataRef = useRef(data);

  //convert "3:00 PM" to "15:00"
  function formatTime(time12h) {
    const [time, modifier] = time12h.split(" ");
    let [hours, minutes] = time.split(":");
    if (hours === "12") {
      hours = "00";
    }
    if (modifier === "PM") {
      hours = parseInt(hours, 10) + 12;
    }
    return `${hours}:${minutes}`;
  }

  //convert "21:00" to "9:00 PM"
  function reverseFormatTime(time24h) {
    let [hours, minutes] = time24h.split(":");
    hours = parseInt(hours, 10);
    const modifier = hours >= 12 ? "PM" : "AM";
    hours = hours % 12 || 12;
    return `${hours}:${minutes} ${modifier}`;
  }

  const getChangedFields = () => {
    const initial = initialDataRef.current || {};
    const current = data || {};
    const payload = { id: current.id };

    Object.keys(current).forEach((key) => {
      if (key === "id") {
        return;
      }
      if (current[key] !== initial[key]) {
        payload[key] = current[key];
      }
    });

    return payload;
  };

  const getGoogleMeetingPayload = () => {
    const { startTime, endTime } = formatDateForGoogleMeet(data);

    return {
      id: data.google_event_id,
      title: data.title,
      description: data.description,
      startTime,
      endTime,
      timeZone: data.timezone,
      calendarId: "primary",
    };
  };

  const updateGoogleMeetingData = async (payload) => {
    await updateGoogleMeeting(payload)
      .then((response) => {
        if (response && !response.error) {
          toast.success("Google Meeting updated successfully", {
            duration: 3000,
            position: "bottom-right",
          });
        } else {
          toast.error("Failed to update Google Meeting", {
            duration: 3000,
            position: "bottom-right",
          });
          console.error("Failed to update Google Meeting:", response);
        }
      })
      .catch((error) => {
        toast.error("Failed to update Google Meeting", {
          duration: 3000,
          position: "bottom-right",
        });
        console.error("Failed to update Google Meeting:", error);
      });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setIsLoading(true);
    const payload = getChangedFields();
    const isVideoMeeting = data?.meeting_type === "video";
    const hasGoogleEvent = Boolean(data?.google_event_id);
    const googlePayload =
      isVideoMeeting && hasGoogleEvent ? getGoogleMeetingPayload() : null;
    console.log("payload", payload);
    updateMeeting(payload).then((response) => {
      setIsLoading(false);
      if (response.success) {
        if (isVideoMeeting && googlePayload) {
          updateGoogleMeetingData(googlePayload);
        }
        if (typeof onUpdated === "function") {
          onUpdated(data);
        }
        toast.success("Meeting updated successfully", {
          duration: 3000,
          position: "bottom-right",
        });
        onClose();
      } else {
        toast.error("Failed to update meeting", {
          duration: 3000,
          position: "bottom-right",
        });
        console.error("Failed to update meeting:", response);
      }
    });
  };

  console.log(data);
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center py-0 px-4 z-50">
      <Card className="w-full max-w-md border-0 shadow-2xl">
        <div className="px-6 text-center">
          <h2 className="text-xl! font-bold text-slate-900 dark:text-slate-50 mb-2">
            Edit Meeting Details
          </h2>

          <div className="bg-slate-100 dark:bg-slate-800 rounded-lg p-4 text-left space-y-3">
            <div>
              <p className="text-xs text-slate-500">Title</p>
              <Input
                type="text"
                value={data?.title}
                onChange={(e) => setData({ ...data, title: e.target.value })}
                className="w-full p-2 border border-slate-300 dark:border-slate-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <p className="text-xs text-slate-500">Description</p>
              <Input
                type="text"
                value={data?.description}
                onChange={(e) =>
                  setData({ ...data, description: e.target.value })
                }
                className="w-full p-2 border border-slate-300 dark:border-slate-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {data?.meeting_type === "video" && (
              <>
                <div>
                  <p className="text-xs text-slate-500">Meeting Date</p>
                  <Input
                    type="date"
                    value={data?.meeting_date || "N/A"}
                    onChange={(e) =>
                      setData({ ...data, meeting_date: e.target.value })
                    }
                    className="w-full p-2 border border-slate-300 dark:border-slate-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <p className="text-xs text-slate-500">Meeting Start Time</p>
                  <Input
                    type="time"
                    value={formatTime(data?.meeting_start_time || "N/A")}
                    onChange={(e) =>
                      setData({
                        ...data,
                        meeting_start_time: reverseFormatTime(e.target.value),
                      })
                    }
                    className="w-full p-2 border border-slate-300 dark:border-slate-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </>
            )}

            {data?.meeting_type === "phone" && (
              <>
                <div>
                  <p className="text-xs text-slate-500">Client's Phone number</p>
                  <Input
                    type="text"
                    value={data?.client_phone}
                    onChange={(e) =>
                      setData({ ...data, client_phone: e.target.value })
                    }
                    className="w-full p-2 border border-slate-300 dark:border-slate-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </>
            )}

            {data?.meeting_type === "in-person" && (
              <>
                <div>
                  <p className="text-xs text-slate-500">Client's Location</p>
                  <Input
                    type="text"
                    value={data?.location}
                    onChange={(e) =>
                      setData({ ...data, location: e.target.value })
                    }
                    className="w-full p-2 border border-slate-300 dark:border-slate-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </>
            )}

          </div>
        </div>
        <div className="flex justify-center items-center gap-4">
          <Button
            type="submit"
            variant="default"
            size="lg"
            className="bg-blue-600 hover:bg-blue-700 text-white font-lg outline-none cursor-pointer text-center"
            onClick={handleSubmit}
            disabled={isLoading}
          >
            {isLoading ? <Spinner /> : "Update"}
          </Button>
          <Button variant="outline" size="lg" onClick={onClose}>
            Close
          </Button>
        </div>
      </Card>
    </div>
  );
}
