import React from "react";
import ReactDom from "react-dom/client";
import PublicMeetingView from "@/public/PublicMeetingView";
import PublicCalendar from "@/public/PublicCalendar";
import { CreateEventProvider } from "@/context/CreateEventContext";
import { Toaster } from "react-hot-toast";

const publicRoot = document.getElementById("book-buddy-public-view");
const publicCalendarRoot = document.getElementById(
  "book-buddy-public-calendar",
);

if (publicRoot) {
  console.log("Book Buddy: Rendering Public View");
  ReactDom.createRoot(publicRoot).render(
    <CreateEventProvider>
      <Toaster />
      <PublicMeetingView />
    </CreateEventProvider>,
  );
} else if (publicCalendarRoot) {
  console.log("Book Buddy: Rendering Public Calendar");
  ReactDom.createRoot(publicCalendarRoot).render(
    <>
      <Toaster />
      <PublicCalendar />
    </>,
  );
}
