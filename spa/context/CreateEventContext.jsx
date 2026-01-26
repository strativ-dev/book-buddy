import React, { createContext, useContext, useState } from "react";

const CreateEventContext = createContext();

export const CreateEventProvider = ({ children }) => {
  const [eventData, setEventData] = useState({
    title: "",
    description: "",
    location: "",
    phone: "",
    host: "",
    timezone: "Asia/Dhaka",
    meeting_type: "video",
    meeting_duration: 30,
    meeting_date: null,
    meeting_start_time: null,
    admin_phone: "",
    admin_email: "",
    tab: "create",
    clientPhone: "",
    meetingCreated: false,
    meetingLink: "",
  });

  const updateEventData = (newData) => {
    setEventData((prevData) => ({ ...prevData, ...newData }));
  };

  return (
    <CreateEventContext.Provider value={{ eventData, updateEventData }}>
      {children}
    </CreateEventContext.Provider>
  );
};

export const useCreateEventContext = () => {
  return useContext(CreateEventContext);
};
