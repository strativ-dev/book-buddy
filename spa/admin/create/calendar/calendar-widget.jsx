import { useState, useMemo, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";
import TimeSlotSelector from "./time-slot-selector";
import { getCurrentUserMeetingData } from "@/helper/currentUserMeetingActions";

export default function CalendarWidget({
  selectedDate,
  selectedTime,
  onDateSelect,
  onTimeSelect,
  timeInterval,
}) {
  const [currentMonth, setCurrentMonth] = useState(new Date());

  const [currentUserMeetingData, setCurrentUserMeetingData] = useState([]);

  useEffect(() => {
    getCurrentUserMeetingData().then((data) => {
      // Ensure data is an array
      setCurrentUserMeetingData(Array.isArray(data) ? data : []);
    });
  }, []);

  console.log(currentUserMeetingData);

  const bookedDates = useMemo(() => {
    return currentUserMeetingData.map((meeting) => {
      // Assuming meeting_date is "YYYY-MM-DD"
      const [year, month, day] = meeting.meeting_date.split("-").map(Number);
      return new Date(year, month - 1, day);
    });
  }, [currentUserMeetingData]);

  // Get all dates in the current month
  const daysInMonth = (date) => {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  };

  const firstDayOfMonth = (date) => {
    return new Date(date.getFullYear(), date.getMonth(), 1).getDay();
  };

  const isDateBooked = (date) => {
    return bookedDates.some(
      (bookedDate) =>
        bookedDate.getDate() === date.getDate() &&
        bookedDate.getMonth() === date.getMonth() &&
        bookedDate.getFullYear() === date.getFullYear(),
    );
  };

  const isToday = (date) => {
    const today = new Date();
    return (
      date.getDate() === today.getDate() &&
      date.getMonth() === today.getMonth() &&
      date.getFullYear() === today.getFullYear()
    );
  };

  const formatDate = (date) => {
    if (!date) return "";
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  const isSelectedDate = (date) => {
    if (!selectedDate) return false;

    if (typeof selectedDate === "string") {
      return formatDate(date) === selectedDate;
    }

    return (
      selectedDate &&
      date.getDate() === selectedDate.getDate() &&
      date.getMonth() === selectedDate.getMonth() &&
      date.getFullYear() === selectedDate.getFullYear()
    );
  };

  const calendarDays = useMemo(() => {
    const days = [];
    const totalDays = daysInMonth(currentMonth);
    const firstDay = firstDayOfMonth(currentMonth);

    for (let i = 0; i < firstDay; i++) {
      days.push(null);
    }

    for (let i = 1; i <= totalDays; i++) {
      days.push(
        new Date(currentMonth.getFullYear(), currentMonth.getMonth(), i),
      );
    }

    return days;
  }, [currentMonth]);

  const handlePrevMonth = () => {
    setCurrentMonth(
      new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1),
    );
  };

  const handleNextMonth = () => {
    setCurrentMonth(
      new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1),
    );
  };

  const monthYear = currentMonth.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  return (
    <div className="space-y-4">
      {/* Calendar Card */}
      <Card className="border-0 shadow-lg">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle>Select a Date</CardTitle>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={handlePrevMonth}
                className="h-8 w-8 bg-transparent"
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <span className="text-sm font-semibold min-w-[150px] text-center">
                {monthYear}
              </span>
              <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={handleNextMonth}
                className="h-8 w-8 bg-transparent"
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardHeader>

        <CardContent>
          {/* Day labels */}
          <div className="grid grid-cols-7 gap-2 mb-4">
            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
              <div
                key={day}
                className="text-center text-xs font-semibold text-slate-600 dark:text-slate-400"
              >
                {day}
              </div>
            ))}
          </div>

          {/* Calendar grid */}
          <div className="grid grid-cols-7 gap-2">
            {calendarDays.map((date, index) => {
              if (!date) {
                return <div key={`empty-${index}`} />;
              }

              const hasBooking = isDateBooked(date);
              const isSelected = isSelectedDate(date);
              const today = isToday(date);

              return (
                <button
                  type="button"
                  key={date.toISOString()}
                  onClick={() => onDateSelect(formatDate(date))}
                  className={`
                    p-2 rounded-lg text-sm font-medium transition-all relative
                    ${
                      isSelected
                        ? "bg-blue-600 dark:bg-blue-500 text-white shadow-md"
                        : today
                          ? "bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300 border border-blue-300 dark:border-blue-700"
                          : "bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-50 hover:bg-slate-200 dark:hover:bg-slate-700"
                    }
                  `}
                >
                  {date.getDate()}
                  {hasBooking && (
                    <span
                      className={`absolute top-1 right-1 inline-block w-2 h-2 rounded-full ${
                        isSelected ? "bg-white" : "bg-blue-600"
                      }`}
                    ></span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Legend */}
          <div className="mt-6 pt-4 border-t border-slate-200 dark:border-slate-700">
            <div className="grid grid-cols-3 gap-4 text-xs">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded bg-blue-600 dark:bg-blue-500" />
                <span className="text-slate-600 dark:text-slate-400">
                  Has booking
                </span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded bg-blue-100 dark:bg-blue-900" />
                <span className="text-slate-600 dark:text-slate-400">
                  Today
                </span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Time Slot Selection */}
      {selectedDate && (
        <TimeSlotSelector
          selectedDate={selectedDate}
          selectedTime={selectedTime}
          onTimeSelect={onTimeSelect}
          timeInterval={timeInterval}
          bookedTimes={currentUserMeetingData
            .filter(
              (m) =>
                m.meeting_date ===
                (typeof selectedDate === "string"
                  ? selectedDate
                  : formatDate(selectedDate)),
            )
            .map((m) => m.meeting_start_time)}
        />
      )}
    </div>
  );
}
