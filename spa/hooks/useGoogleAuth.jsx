import { useCallback, useEffect, useMemo, useRef, useState } from "react";

function loadGis() {
  return new Promise((resolve, reject) => {
    if (window.google && window.google.accounts && window.google.accounts.oauth2) {
      resolve();
      return;
    }
    const script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Failed to load Google Identity Services"));
    document.head.appendChild(script);
  });
}

export default function useGoogleAuth(scopes = "openid email profile") {
  const [isConnected, setIsConnected] = useState(false);
  const [accessToken, setAccessToken] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const tokenClientRef = useRef(null);

  const clientId = useMemo(() => {
    return window.BOOK_BUDDY_CONFIG && window.BOOK_BUDDY_CONFIG.googleClientId
      ? window.BOOK_BUDDY_CONFIG.googleClientId
      : "";
  }, []);

  useEffect(() => {
    const stored = localStorage.getItem("bookBuddyGoogleAccessToken");
    if (stored) {
      setAccessToken(stored);
      setIsConnected(true);
    }
  }, []);

  const ensureClient = useCallback(async () => {
    if (!clientId) {
      throw new Error("Missing Google Client ID");
    }
    await loadGis();
    if (!tokenClientRef.current) {
      tokenClientRef.current = window.google.accounts.oauth2.initTokenClient({
        client_id: clientId,
        scope: scopes,
        prompt: "consent",
        callback: (response) => {
          if (response && response.access_token) {
            setAccessToken(response.access_token);
            localStorage.setItem("bookBuddyGoogleAccessToken", response.access_token);
            setIsConnected(true);
            setLoading(false);
            setError(null);
          } else {
            setLoading(false);
            setError(new Error("Google login failed"));
          }
        },
      });
    }
    return tokenClientRef.current;
  }, [clientId, scopes]);

  const login = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const client = await ensureClient();
      client.requestAccessToken();
    } catch (e) {
      setLoading(false);
      setError(e);
    }
  }, [ensureClient]);

  const logout = useCallback(async () => {
    try {
      if (accessToken && window.google && window.google.accounts && window.google.accounts.oauth2) {
        await window.google.accounts.oauth2.revoke(accessToken);
      }
    } catch (_) {}
    localStorage.removeItem("bookBuddyGoogleAccessToken");
    setAccessToken(null);
    setIsConnected(false);
  }, [accessToken]);

  return { isConnected, accessToken, loading, error, login, logout };
}

