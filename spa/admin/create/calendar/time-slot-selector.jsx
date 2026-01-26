import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function TimeSlotSelector({
  selectedDate,
  selectedTime,
  onTimeSelect,
  timeInterval,
  bookedTimes = [],
}) {
  // Generate time slots
  const generateTimeSlots = () => {
    if (!timeInterval || timeInterval <= 0) return [];

    const slots = [];
    const startHour = 9;
    const endHour = 17;

    for (let hour = startHour; hour < endHour; hour++) {
      for (let minute = 0; minute < 60; minute += timeInterval) {
        const time = new Date(2025, 0, 1, hour, minute);
        const timeString = time.toLocaleTimeString("en-US", {
          hour: "numeric",
          minute: "2-digit",
          hour12: true,
        });
        slots.push(timeString);
      }
    }

    return slots;
  };

  const timeSlots = generateTimeSlots();

  const isTimeBooked = (time) => {
    return bookedTimes.includes(time);
  };

  const getDisplayDate = () => {
    if (typeof selectedDate === "string") {
      const [year, month, day] = selectedDate.split("-").map(Number);
      return new Date(year, month - 1, day);
    }
    return selectedDate;
  };

  return (
    <Card className="border-0 shadow-lg">
      <CardHeader>
        <CardTitle className="text-base">
          Available Times for{" "}
          {getDisplayDate().toLocaleDateString("en-US", {
            weekday: "short",
            month: "short",
            day: "numeric",
          })}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
          {timeSlots.map((time) => {
            const booked = isTimeBooked(time);
            const isSelected = selectedTime === time;

            return (
              <Button
                type="button"
                key={time}
                onClick={() => !booked && onTimeSelect(time)}
                disabled={booked}
                variant={isSelected ? "default" : "outline"}
                className={`
                  h-auto py-3 text-sm
                  ${
                    booked
                      ? "opacity-50 cursor-not-allowed bg-red-100 dark:bg-red-900 text-red-600 dark:text-red-400 border-red-300 dark:border-red-700 hover:bg-red-100 dark:hover:bg-red-900"
                      : isSelected
                        ? "bg-blue-600 dark:bg-blue-500 text-white border-blue-600 dark:border-blue-500 hover:bg-blue-700"
                        : "hover:bg-blue-50 dark:hover:bg-blue-950"
                  }
                `}
              >
                {time}
              </Button>
            );
          })}
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-4">
          Showing available slots at {timeInterval}-minute intervals
        </p>
      </CardContent>
    </Card>
  );
}
