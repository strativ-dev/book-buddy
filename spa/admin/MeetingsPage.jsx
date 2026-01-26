import { useState, useEffect } from "react";
import DataTable from "@/components/data-table";
import { getCurrentUserMeetingData } from "@/helper/currentUserMeetingActions";
import { Spinner } from "@/components/ui/spinner";
import { deleteMeeting } from "@/helper/currentUserMeetingActions";
import { toast } from "react-hot-toast";
import AdminMeetingEditModal from "@/components/admin-meeting-edit-modal";
import { useCreateEventContext } from "@/context/CreateEventContext";
import { deleteGoogleMeeting } from "@/helper/googleMeetingActions";

const MeetingsPage = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { eventData, updateEventData } = useCreateEventContext();

  useEffect(() => {
    const fetchUserMeetingData = async () => {
      try {
        const userMeetingData = await getCurrentUserMeetingData();
        setData(userMeetingData);
      } catch (error) {
        console.error("Error fetching user meetings:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchUserMeetingData();
  }, []);

  console.log(data);

  console.log("event data", eventData);

  const [selectedRow, setSelectedRow] = useState(null);

  const handleEdit = (row) => {
    setSelectedRow(row);
    setIsModalOpen(true);
  };

  const handleUpdated = (updatedRow) => {
    setData((prev) =>
      prev.map((row) =>
        row.id === updatedRow.id ? { ...row, ...updatedRow } : row,
      ),
    );
  };

  const handleDelete = async (id) => {
    setLoading(true);
    // Ensure we match types (string vs number)
    const meeting = data.find((item) => String(item.id) === String(id));

    try {
      await deleteMeeting(id);

      if (meeting?.google_event_id) {
        console.log("Found google_event_id:", meeting.google_event_id);
        try {
          await deleteGoogleMeeting(meeting.google_event_id);
        } catch (googleError) {
          console.error("Error deleting Google event:", googleError);
        }
      } else {
        console.log("No google_event_id found for this meeting");
      }

      setData((prev) => prev.filter((item) => item.id !== id));
      toast.success("Meeting deleted successfully", {
        duration: 3000,
        position: "bottom-right",
      });
    } catch (error) {
      console.error("Error deleting meeting:", error);
      toast.error("Error deleting meeting", {
        duration: 3000,
        position: "bottom-right",
      });
    } finally {
      setLoading(false);
    }
  };

  const generateGoogleCalendarLink = (meeting) => {
    try {
      // Construct date string safely (YYYY-MM-DD HH:mm or YYYY-MM-DD h:mm A)
      // We use space instead of T to support "9:00 AM" format which is common in 12h time
      const dateStr = `${meeting.meeting_date} ${meeting.meeting_start_time}`;
      const startDate = new Date(dateStr);

      if (isNaN(startDate.getTime())) {
        console.error("Invalid date parsed:", dateStr);
        return "#";
      }

      const endDate = new Date(
        startDate.getTime() + (meeting.duration || 30) * 60000,
      );

      const formatDate = (date) => {
        return date.toISOString().replace(/-|:|\.\d\d\d/g, "");
      };

      const params = new URLSearchParams({
        action: "TEMPLATE",
        text: meeting.title || "Meeting",
        dates: `${formatDate(startDate)}/${formatDate(endDate)}`,
        details: meeting.description || "",
        location: meeting.location || "",
      });

      return `https://calendar.google.com/calendar/render?${params.toString()}`;
    } catch (e) {
      console.error("Error generating calendar link", e);
      return "#";
    }
  };

  const columns = [
    { key: "title", label: "Title" },
    { key: "description", label: "Description" },
    { key: "meeting_type", label: "Meeting Type" },
    { key: "client_phone", label: "Client Phone Number" },
    { key: "meeting_date", label: "Meeting Date" },
    { key: "duration", label: "Meeting Duration (minutes)" },
    { key: "meeting_start_time", label: "Meeting Time" },
    {
      key: "meeting_link",
      label: "Meeting Link",
      render: (row) => {
        if (row.meeting_link) {
          return (
            <a
              href={row.meeting_link}
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-600 hover:underline"
            >
              Join Meeting
            </a>
          );
        }
        return (
          <a
            href={generateGoogleCalendarLink(row)}
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-600 hover:underline text-xs"
          >
            Add to Calendar
          </a>
        );
      },
    },
    { key: "location", label: "Location" },
  ];
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-medium text-gray-900">Upcoming meetings</h3>
        <button className="bg-blue-600 text-white px-3 py-2 rounded-md hover:bg-blue-700">
          New Meeting
        </button>
      </div>
      {loading ? (
        <div className="flex justify-center items-center">
          <Spinner />
        </div>
      ) : (
        <DataTable
          data={data}
          columns={columns}
          onEdit={handleEdit}
          onDelete={handleDelete}
        />
      )}

      {isModalOpen && (
        <AdminMeetingEditModal
          data={selectedRow}
          setData={setSelectedRow}
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onUpdated={handleUpdated}
        />
      )}
    </div>
  );
};

export default MeetingsPage;
