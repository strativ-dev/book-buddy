import React, { useState, useEffect } from "react";
import PublicCalendarWidget from "./PublicCalendarWidget";
import BookingForm from "./BookingForm";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckCircle2 } from "lucide-react";
import toast, { Toaster } from "react-hot-toast";

export default function PublicCalendar() {
  const [step, setStep] = useState("calendar"); // calendar, form, success
  const [availabilityData, setAvailabilityData] = useState({
    bookings: [],
    availability: [],
    timezone: "UTC",
  });
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedTime, setSelectedTime] = useState(null);
  const [bookingDetails, setBookingDetails] = useState(null);
  const [loading, setLoading] = useState(true);

  // Fetch availability on mount
  useEffect(() => {
    const fetchAvailability = async () => {
      try {
        // BOOK_BUDDY_CONFIG.apiRoot is available globally via wp_localize_script
        const response = await fetch(
          `${BOOK_BUDDY_CONFIG.apiRoot}/public/get-availability`,
        );
        const data = await response.json();
        if (response.ok) {
          setAvailabilityData(data);
        } else {
          console.error("Failed to fetch availability", data);
          toast.error("Could not load calendar availability.");
        }
      } catch (error) {
        console.error("Error fetching availability", error);
      } finally {
        setLoading(false);
      }
    };

    fetchAvailability();
  }, []);

  const handleTimeSelect = (time) => {
    setSelectedTime(time);
    setStep("form");
  };

  const handleBookingSubmit = async (formData) => {
    try {
      const payload = {
        ...formData,
        date: selectedDate,
        time: selectedTime,
        duration: 30, // Default duration or fetch from settings
      };

      const response = await fetch(
        `${BOOK_BUDDY_CONFIG.apiRoot}/public/create-booking`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        },
      );

      const result = await response.json();

      if (response.ok) {
        setBookingDetails(payload);
        setStep("success");
        toast.success("Booking confirmed!");
      } else {
        toast.error(result.message || "Failed to create booking.");
      }
    } catch (error) {
      console.error("Error creating booking", error);
      toast.error("An error occurred. Please try again.");
    }
  };

  if (loading) {
    return <div className="p-8 text-center">Loading calendar...</div>;
  }

  if (step === "success") {
    const generateCalendarLink = () => {
      if (!bookingDetails) return "#";
      try {
        // Use space separator for better compatibility with 12h time (e.g. "2025-01-01 9:00 AM")
        const dateStr = `${bookingDetails.date} ${bookingDetails.time}`;
        const startDate = new Date(dateStr);

        if (isNaN(startDate.getTime())) {
          console.error("Invalid date parsed:", dateStr);
          return "#";
        }

        const endDate = new Date(
          startDate.getTime() + (bookingDetails.duration || 30) * 60000,
        );
        const formatDate = (date) =>
          date.toISOString().replace(/-|:|\.\d\d\d/g, "");

        const params = new URLSearchParams({
          action: "TEMPLATE",
          text: "Appointment",
          dates: `${formatDate(startDate)}/${formatDate(endDate)}`,
          details: bookingDetails.message || "",
        });
        return `https://calendar.google.com/calendar/render?${params.toString()}`;
      } catch (e) {
        console.error("Error generating calendar link", e);
        return "#";
      }
    };

    return (
      <Card className="border-0 shadow-lg text-center p-8">
        <CardContent className="space-y-4">
          <div className="flex justify-center">
            <CheckCircle2 className="h-16 w-16 text-green-500" />
          </div>
          <h2 className="text-2xl font-bold text-green-700">
            Booking Confirmed!
          </h2>
          <p className="text-gray-600">
            Your appointment has been scheduled for {selectedDate} at{" "}
            {selectedTime}.
          </p>
          <p className="text-sm text-gray-500">
            Check your email for the confirmation details.
          </p>
          <div className="flex flex-col gap-3 sm:flex-row sm:justify-center mt-4">
            <Button
              variant="outline"
              onClick={() => window.open(generateCalendarLink(), "_blank")}
            >
              Add to Google Calendar
            </Button>
            <Button onClick={() => window.location.reload()}>
              Book Another Slot
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (step === "form") {
    return (
      <BookingForm
        selectedDate={selectedDate}
        selectedTime={selectedTime}
        onSubmit={handleBookingSubmit}
        onBack={() => setStep("calendar")}
      />
    );
  }

  return (
    <PublicCalendarWidget
      selectedDate={selectedDate}
      selectedTime={selectedTime}
      onDateSelect={setSelectedDate}
      onTimeSelect={handleTimeSelect}
      meetings={availabilityData.bookings}
      // Pass other availability rules if needed
    />
  );
}
