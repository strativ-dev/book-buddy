export async function getCurrentUserAvailability() {
  return fetch(BOOK_BUDDY_CONFIG.apiRoot + "/get-availability", {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      "X-WP-Nonce": BOOK_BUDDY_CONFIG.nonce,
    },
  }).then((response) => response.json());
}

export async function saveCurrentUserAvailability({ timezone, availability }) {
  return fetch(BOOK_BUDDY_CONFIG.apiRoot + "/save-availability", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-WP-Nonce": BOOK_BUDDY_CONFIG.nonce,
    },
    body: JSON.stringify({ timezone, availability }),
  }).then((response) => response.json());
}
