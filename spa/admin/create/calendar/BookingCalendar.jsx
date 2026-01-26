import { useState } from "react";
import CalendarWidget from "@/admin/create/calendar/calendar-widget";
import EventSidebar from "@/admin/create/calendar/event-sidebar";
import BookingConfirmation from "@/admin/create/calendar/booking-confirmation";
import { useCreateEventContext } from "@/context/CreateEventContext";

export default function BookingCalendar() {
  const { eventData, updateEventData } = useCreateEventContext();
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [bookingData, setBookingData] = useState(null);

  const handleBooking = (date, time, guestName, guestEmail) => {
    updateEventData({
      meeting_date: date,
      meeting_start_time: time,
    });
    setBookingData({
      date,
      time,
      guestName,
      guestEmail,
    });
    setShowConfirmation(true);
    setTimeout(() => setShowConfirmation(false), 5000);
  };


  return (
    <div className="min-h-full bg-linear-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900 p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Sidebar */}
          <div className="lg:col-span-1">
            <EventSidebar />
          </div>

          {/* Calendar */}
          <div className="lg:col-span-2">
            <CalendarWidget
              selectedDate={eventData.meeting_date}
              selectedTime={eventData.meeting_start_time}
              onDateSelect={(date) => updateEventData({ meeting_date: date })}
              onTimeSelect={(time) =>
                updateEventData({ meeting_start_time: time })
              }
              timeInterval={eventData.meeting_duration}
              onBooking={handleBooking}
            />
          </div>
        </div>
      </div>

      {showConfirmation && bookingData && (
        <BookingConfirmation data={bookingData} />
      )}
    </div>
  );
}
