export const saveMeetingToDb = async (eventData) => {
  try {
    const response = await fetch(
      `${BOOK_BUDDY_CONFIG.apiRoot}/create-meeting`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-WP-Nonce": BOOK_BUDDY_CONFIG.nonce,
        },
        body: JSON.stringify(eventData),
      },
    );

    if (!response.ok) {
      throw new Error("Failed to save meeting to database");
    }

    return await response.json();
  } catch (error) {
    console.error("Error saving meeting:", error);
    throw error;
  }
};

export async function deleteMeeting(id) {
  return fetch(BOOK_BUDDY_CONFIG.apiRoot + "/delete-meeting", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-WP-Nonce": BOOK_BUDDY_CONFIG.nonce,
    },
    body: JSON.stringify({ id }),
  }).then((response) => response.json());
}

export async function updateMeeting(data) {
  return fetch(BOOK_BUDDY_CONFIG.apiRoot + "/update-meeting", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-WP-Nonce": BOOK_BUDDY_CONFIG.nonce,
    },
    body: JSON.stringify(data),
  }).then((response) => response.json());
}


export async function getCurrentUserMeetingData() {
  return fetch(BOOK_BUDDY_CONFIG.apiRoot + "/get-current-user-meeting-data", {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      "X-WP-Nonce": BOOK_BUDDY_CONFIG.nonce,
    },
  }).then((response) => response.json());
}

