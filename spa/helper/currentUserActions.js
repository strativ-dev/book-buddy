export async function getCurrentUser() {
  return fetch(BOOK_BUDDY_CONFIG.apiRoot + "/get-current-user", {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      "X-WP-Nonce": BOOK_BUDDY_CONFIG.nonce,
    },
  }).then((response) => response.json());
}

export async function getCurrentUserSettings() {
  return fetch(BOOK_BUDDY_CONFIG.apiRoot + "/get-admin-settings", {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      "X-WP-Nonce": BOOK_BUDDY_CONFIG.nonce,
    },
  }).then((response) => response.json());
}

export async function saveCurrentUserSettings(data) {
  return fetch(BOOK_BUDDY_CONFIG.apiRoot + "/save-admin-settings", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-WP-Nonce": BOOK_BUDDY_CONFIG.nonce,
    },
    body: JSON.stringify(data),
  }).then((response) => response.json());
}
