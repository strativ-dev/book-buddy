import { useState, useEffect } from "react";
import { cn } from "@/lib/utils";
import useGoogleCalendar from "@/hooks/useGoogleCalendar";
import { CalendarCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCreateEventContext } from "@/context/CreateEventContext";
import { Spinner } from "@/components/ui/spinner";
import {toast} from 'react-hot-toast'
import {
  getCurrentUserSettings,
  saveCurrentUserSettings,
} from "@/helper/currentUserActions";

const AdminSettings = () => {
  const { isConnected, loading, error, login, disconnect } =
    useGoogleCalendar();

  const [eventsError, setEventsError] = useState(null);
  const [settings, setSettings] = useState({});
  const [isLoading, setIsLoading] = useState(false);

  const disconnectGoogle = async () => {
    try {
      await disconnect();
    } catch (e) {
      setEventsError(e);
    }
  };

  const { eventData, updateEventData } = useCreateEventContext();

  useEffect(() => {
    setIsLoading(true);
    getCurrentUserSettings().then((data) => {
      setSettings(data);
      setIsLoading(false);
      updateEventData(data);
    });
  }, []);

  const handleDataChange = (e) => {
    const { name, value } = e.target;
    setSettings({ ...settings, [name]: value });
    updateEventData({ [name]: value });
  };

  const saveAdminSettings = async () => {
    setIsLoading(true);
    try {
      await saveCurrentUserSettings(settings);
      setIsLoading(false);
      toast.success('Settings saved successfully', {
        position: "bottom-right",
        duration: 3000
      });
    } catch (e) {
      setIsLoading(false);
      setEventsError(e);
      toast.error('Error saving settings', {
        position: "bottom-right",
        duration: 3000
      });
    }
  };

  return (
    <div>
      {isLoading ? (
        <Spinner className="my-10 mx-auto text-center"/>
      ) : (
        <>
          <form className="space-y-4">
            <div>
              <label className="block font-semibold! text-md! text-gray-700!">
                Phone Number
              </label>
              <input
                type="tel"
                className="mt-1! w-full border rounded-md! px-3! py-2! text-sm! focus:outline-none! focus:ring-1! focus:ring-blue-300!"
                placeholder="Phone Number"
                name="admin_phone"
                value={eventData.admin_phone}
                onChange={handleDataChange}
              />
            </div>
            <div>
              <label className="block font-semibold! text-md! text-gray-700!">
                Email address
              </label>
              <input
                type="email"
                className="mt-1! w-full border rounded-md! px-3! py-2! text-sm! focus:outline-none! focus:ring-1! focus:ring-blue-300!"
                placeholder="Email address"
                name="admin_email"
                value={eventData.admin_email}
                onChange={handleDataChange}
              />
            </div>
          </form>

          <h2 className="text-xl! font-semibold text-gray-700 mt-6">
            Integrations
          </h2>

          {!isConnected && (
            <div className="mt-4 border border-yellow-300 bg-yellow-50 text-yellow-800 rounded-md p-3">
              <div className="flex items-center justify-between">
                <div className="text-sm">
                  You're not connected to Google. Please sign in.
                </div>
                <button
                  onClick={login}
                  disabled={loading}
                  className={cn(
                    "px-3 py-1.5 rounded-md text-sm font-medium",
                    "bg-blue-600 text-white hover:bg-blue-700",
                    loading && "opacity-70 cursor-not-allowed",
                  )}
                >
                  {loading ? "Signing in..." : "Login with Google"}
                </button>
              </div>
              {error && (
                <div className="mt-2 text-xs text-red-600">
                  {error.message || "Google login failed"}
                </div>
              )}
            </div>
          )}
          {isConnected && (
            <div className="flex justify-between items-center bg-green-50 text-green-700 p-5 rounded-md">
              <div className="flex items-center justify-start">
                <CalendarCheck className="inline-block w-7 h-7 text-green-700 mr-2" />
                <span className="text-sm text-green-700">
                  Connected to Google Calendar
                </span>
              </div>
              <div>
                <Button
                  onClick={disconnectGoogle}
                  className="bg-red-600 text-white hover:bg-red-700 cursor-pointer"
                >
                  Disconnect Google Calendar
                </Button>
              </div>
            </div>
          )}

          <div className="mt-6">
            <Button
              onClick={saveAdminSettings}
              className="bg-blue-600 text-white hover:bg-blue-700 cursor-pointer"
            >
              {isLoading ? 'Saving...' : 'Save Settings'}
            </Button>
          </div>
        </>
      )}
    </div>
  );
};

export default AdminSettings;
