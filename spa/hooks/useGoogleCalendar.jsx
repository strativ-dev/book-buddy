import { useCallback, useMemo } from "react";
import useGoogleAuth from "@/hooks/useGoogleAuth";

export default function useGoogleCalendar() {
  const { isConnected, accessToken, loading, error, login, logout } =
    useGoogleAuth(
      "openid email profile https://www.googleapis.com/auth/calendar.events"
    );

  const baseUrl = useMemo(() => "https://www.googleapis.com/calendar/v3", []);

  const getHeaders = useCallback(() => {
    if (!accessToken) {
      throw new Error("Missing Google access token");
    }
    return {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    };
  }, [accessToken]);

  const listEvents = useCallback(
    async (opts = {}) => {
      const {
        calendarId = "primary",
        timeMin,
        timeMax,
        q,
        maxResults = 10,
        singleEvents = true,
        orderBy = "startTime",
      } = opts;
      const params = new URLSearchParams();
      if (timeMin) params.set("timeMin", timeMin);
      if (timeMax) params.set("timeMax", timeMax);
      if (q) params.set("q", q);
      params.set("maxResults", String(maxResults));
      params.set("singleEvents", String(singleEvents));
      params.set("orderBy", orderBy);
      const res = await fetch(
        `${baseUrl}/calendars/${encodeURIComponent(
          calendarId
        )}/events?${params.toString()}`,
        {
          headers: { Authorization: `Bearer ${accessToken}` },
        }
      );
      if (!res.ok) throw new Error("Failed to list events");
      const json = await res.json();
      return Array.isArray(json.items) ? json.items : [];
    },
    [baseUrl, accessToken]
  );

  const createEvent = useCallback(
    async ({ calendarId = "primary", event }) => {
      const res = await fetch(
        `${baseUrl}/calendars/${encodeURIComponent(calendarId)}/events`,
        {
          method: "POST",
          headers: getHeaders(),
          body: JSON.stringify(event),
        }
      );
      if (!res.ok) throw new Error("Failed to create event");
      return res.json();
    },
    [baseUrl, getHeaders]
  );

  const updateEvent = useCallback(
    async ({ calendarId = "primary", eventId, updates }) => {
      const res = await fetch(
        `${baseUrl}/calendars/${encodeURIComponent(
          calendarId
        )}/events/${encodeURIComponent(eventId)}`,
        {
          method: "PATCH",
          headers: getHeaders(),
          body: JSON.stringify(updates),
        }
      );
      if (!res.ok) throw new Error("Failed to update event");
      return res.json();
    },
    [baseUrl, getHeaders]
  );

  const deleteEvent = useCallback(
    async ({ calendarId = "primary", eventId }) => {
      const res = await fetch(
        `${baseUrl}/calendars/${encodeURIComponent(
          calendarId
        )}/events/${encodeURIComponent(eventId)}`,
        {
          method: "DELETE",
          headers: { Authorization: `Bearer ${accessToken}` },
        }
      );
      if (!res.ok) throw new Error("Failed to delete event");
      return true;
    },
    [baseUrl, accessToken]
  );

  const disconnect = useCallback(async () => {
    await logout();
    return true;
  }, [logout]);

  return {
    isConnected,
    loading,
    error,
    login,
    logout,
    disconnect,
    listEvents,
    createEvent,
    updateEvent,
    deleteEvent,
  };
}
