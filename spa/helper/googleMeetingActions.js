export async function createGoogleMeeting(payload) {
  const {
    title,
    description,
    startTime,
    endTime,
    timeZone,
    calendarId = "primary",
  } = payload;
  let token =
    typeof window !== "undefined"
      ? localStorage.getItem("bookBuddyGoogleAccessToken")
      : null;

  if (token) {
    token = token.trim();
    if (
      (token.startsWith('"') && token.endsWith('"')) ||
      (token.startsWith("'") && token.endsWith("'"))
    ) {
      token = token.substring(1, token.length - 1);
    }
  }

  if (!token) {
    throw new Error("Missing Google access token");
  }

  // Check if the user mistakenly stored the Client ID as the access token
  if (token.includes(".apps.googleusercontent.com")) {
    throw new Error(
      "Invalid Access Token: It looks like a Client ID was stored instead of an Access Token. Please logout and login again."
    );
  }

  console.log("Using Google Token (last 4 chars):", token.slice(-4));
  const requestId =
    "req-" +
    Math.random().toString(36).substring(2, 15) +
    Math.random().toString(36).substring(2, 15);

  const event = {
    summary: title,
    description,
    start: {
      dateTime: startTime,
      timeZone,
    },
    end: {
      dateTime: endTime,
      timeZone,
    },
    conferenceData: {
      createRequest: {
        requestId: requestId,
        conferenceSolutionKey: {
          type: "hangoutsMeet",
        },
      },
    },
  };
  const url = `https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(
    calendarId
  )}/events?conferenceDataVersion=1`;
  const response = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: "Bearer " + token,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(event),
  });
  const data = await response.json();
  return data;
}

export async function updateGoogleMeeting(payload) {
  const {
    id,
    title,
    description,
    startTime,
    endTime,
    timeZone,
    calendarId = "primary",
  } = payload;
  let token =
    typeof window !== "undefined"
      ? localStorage.getItem("bookBuddyGoogleAccessToken")
      : null;

  if (token) {
    token = token.trim();
    if (
      (token.startsWith('"') && token.endsWith('"')) ||
      (token.startsWith("'") && token.endsWith("'"))
    ) {
      token = token.substring(1, token.length - 1);
    }
  }

  if (!token) {
    throw new Error("Missing Google access token");
  }

  // Check if the user mistakenly stored the Client ID as the access token
  if (token.includes(".apps.googleusercontent.com")) {
    throw new Error(
      "Invalid Access Token: It looks like a Client ID was stored instead of an Access Token. Please logout and login again."
    );
  }

  console.log("Using Google Token (last 4 chars):", token.slice(-4));
  const requestId =
    "req-" +
    Math.random().toString(36).substring(2, 15) +
    Math.random().toString(36).substring(2, 15);

  const event = {
    summary: title,
    description,
    start: {
      dateTime: startTime,
      timeZone,
    },
    end: {
      dateTime: endTime,
      timeZone,
    },
    conferenceData: {
      createRequest: {
        requestId: requestId,
        conferenceSolutionKey: {
          type: "hangoutsMeet",
        },
      },
    },
  };
  const url = `https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(
    calendarId
  )}/events/${id}?conferenceDataVersion=1`;
  const response = await fetch(url, {
    method: "PUT",
    headers: {
      Authorization: "Bearer " + token,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(event),
  });
  const data = await response.json();
  return data;
}

export async function deleteGoogleMeeting(id) {
  let token =
    typeof window !== "undefined"
      ? localStorage.getItem("bookBuddyGoogleAccessToken")
      : null;

  if (token) {
    token = token.trim();
    if (
      (token.startsWith('"') && token.endsWith('"')) ||
      (token.startsWith("'") && token.endsWith("'"))
    ) {
      token = token.substring(1, token.length - 1);
    }
  }

  if (!token) {
    throw new Error("Missing Google access token");
  }

  // Check if the user mistakenly stored the Client ID as the access token
  if (token.includes(".apps.googleusercontent.com")) {
    throw new Error(
      "Invalid Access Token: It looks like a Client ID was stored instead of an Access Token. Please logout and login again."
    );
  }

  const url = `https://www.googleapis.com/calendar/v3/calendars/primary/events/${id}`;
  const response = await fetch(url, {
    method: "DELETE",
    headers: {
      Authorization: "Bearer " + token,
      "Content-Type": "application/json",
    },
  });

  if (response.status === 204) {
    return { success: true };
  }

  const text = await response.text();

  if (!text) {
    return { success: true };
  }

  const data = JSON.parse(text);

  if (!response.ok) {
    throw new Error(
      data?.error?.message || "Failed to delete Google Calendar event"
    );
  }

  return data;
}
