import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Plus, X } from "lucide-react";
import { toast } from "react-hot-toast";
import { Spinner } from "@/components/ui/spinner";
import { useCreateEventContext } from "@/context/CreateEventContext";
import {
  saveCurrentUserAvailability,
  getCurrentUserAvailability,
} from "../helper/availabilityActions";

const DAYS = [
  { key: "sunday", label: "Sunday", short: "S" },
  { key: "monday", label: "Monday", short: "M" },
  { key: "tuesday", label: "Tuesday", short: "T" },
  { key: "wednesday", label: "Wednesday", short: "W" },
  { key: "thursday", label: "Thursday", short: "T" },
  { key: "friday", label: "Friday", short: "F" },
  { key: "saturday", label: "Saturday", short: "S" },
];

export default function AvailabilityScheduler() {
  const [timezone, setTimezone] = useState("Asia/Dhaka");
  const [loading, setLoading] = useState(false);
  const { updateEventData } = useCreateEventContext();


  const [availability, setAvailability] = useState(() => {
    const initial = {};
    DAYS.forEach((day) => {
      initial[day.key] = {
        isAvailable: day.key !== "sunday" && day.key !== "saturday",
        intervals: [{ start: "09:00", end: "17:00" }],
      };
    });
    return initial;
  });

  useEffect(() => {
    const fetchAvailability = async () => {
      try {
        setLoading(true);
        const data = await getCurrentUserAvailability();
        if (data) {
          if (data.timezone) {
            setTimezone(data.timezone);
          }
          if (data.availability) {
            setAvailability(data.availability);
          }
        }
      } catch (error) {
        console.error("Failed to fetch availability:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchAvailability();
  }, []);

  const toggleDayAvailability = (dayKey) => {
    setAvailability((prev) => ({
      ...prev,
      [dayKey]: {
        ...prev[dayKey],
        isAvailable: !prev[dayKey].isAvailable,
        intervals: !prev[dayKey].isAvailable
          ? [{ start: "09:00", end: "17:00" }]
          : [],
      },
    }));
  };

  const updateInterval = (dayKey, intervalIndex, field, value) => {
    setAvailability((prev) => {
      const newIntervals = [...prev[dayKey].intervals];
      newIntervals[intervalIndex] = {
        ...newIntervals[intervalIndex],
        [field]: value,
      };
      return {
        ...prev,
        [dayKey]: {
          ...prev[dayKey],
          intervals: newIntervals,
        },
      };
    });
  };

  const addInterval = (dayKey) => {
    setAvailability((prev) => {
      const lastInterval =
        prev[dayKey].intervals[prev[dayKey].intervals.length - 1];
      const newIntervals = [
        ...prev[dayKey].intervals,
        { start: lastInterval?.end || "09:00", end: "17:00" },
      ];
      return {
        ...prev,
        [dayKey]: {
          ...prev[dayKey],
          intervals: newIntervals,
        },
      };
    });
  };

  const removeInterval = (dayKey, intervalIndex) => {
    setAvailability((prev) => {
      const newIntervals = prev[dayKey].intervals.filter(
        (_, i) => i !== intervalIndex,
      );
      return {
        ...prev,
        [dayKey]: {
          ...prev[dayKey],
          intervals:
            newIntervals.length > 0
              ? newIntervals
              : [{ start: "09:00", end: "17:00" }],
        },
      };
    });
  };

  const saveAvailability = async () => {
    try {
      setLoading(true);
      await saveCurrentUserAvailability({ timezone, availability });
      updateEventData({ timezone });
      toast.success("Availability saved successfully", {
        position: "bottom-right",
        duration: 3000,
      });
    } catch (error) {
      toast.error("Error saving availability", {
        position: "bottom-right",
        duration: 3000,
      });
      console.error("Error saving availability:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto p-6 lg:p-8 pt-0 pl-0 lg:pt-0 lg:pl-0">
      {/* Header */}
      <div className="mb-8">
        <h4 className="text-lg! font-medium!">
          Define your working hours and availability by day
        </h4>
      </div>

      {/* Loading Spinner */}
      {loading ? (
        <div className="flex justify-center items-center">
          <Spinner />
        </div>
      ) : (
        <>
          <div className="space-y-4 mb-8">
            {DAYS.map((day) => {
              const dayAvail = availability[day.key];
              return (
                <div key={day.key} className="flex items-start gap-4">
                  {/* Day Badge */}
                  <div className="shrink-0 w-10 h-10 rounded-full bg-blue-800 text-white flex items-center justify-center font-semibold text-sm">
                    {day.short}
                  </div>

                  {/* Content */}
                  <div className="flex-1">
                    {!dayAvail.isAvailable ? (
                      <div className="flex items-center gap-3">
                        <span className="text-muted-foreground">
                          Unavailable
                        </span>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => toggleDayAvailability(day.key)}
                          className="h-8 w-8 p-0"
                        >
                          <Plus className="w-4 h-4" />
                        </Button>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {dayAvail.intervals.map((interval, idx) => (
                          <div key={idx} className="flex items-center gap-3">
                            {/* Start Time */}
                            <div className="w-40">
                              <input
                                type="time"
                                value={interval.start}
                                onChange={(e) =>
                                  updateInterval(
                                    day.key,
                                    idx,
                                    "start",
                                    e.target.value,
                                  )
                                }
                                className="w-full px-3 py-2 border border-input rounded-md bg-background text-foreground text-sm"
                              />
                            </div>

                            {/* Separator */}
                            <span className="text-muted-foreground">-</span>

                            {/* End Time */}
                            <div className="flex-1 max-w-xs">
                              <input
                                type="time"
                                value={interval.end}
                                onChange={(e) =>
                                  updateInterval(
                                    day.key,
                                    idx,
                                    "end",
                                    e.target.value,
                                  )
                                }
                                className="w-full px-3 py-2 border border-input rounded-md bg-background text-foreground text-sm"
                              />
                            </div>

                            {/* Remove Interval Button */}
                            {dayAvail.intervals.length > 1 && (
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => removeInterval(day.key, idx)}
                                className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                              >
                                <X className="w-4 h-4" />
                              </Button>
                            )}

                            {/* Add Interval Button */}
                            {idx === dayAvail.intervals.length - 1 && (
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => addInterval(day.key)}
                                className="h-8 w-8 p-0"
                              >
                                <Plus className="w-4 h-4" />
                              </Button>
                            )}
                          </div>
                        ))}

                        {/* Mark Unavailable Button */}
                        {dayAvail.intervals.length > 0 && (
                          <div className="flex gap-2 mt-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => toggleDayAvailability(day.key)}
                              className="text-destructive hover:text-destructive"
                            >
                              <X className="w-4 h-4 mr-1" />
                              Mark Unavailable
                            </Button>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="border-t border-border pt-6">
            <div className="flex items-center gap-2">
              <label className="text-foreground font-medium">Timezone:</label>
              <select
                value={timezone}
                onChange={(e) => setTimezone(e.target.value)}
                className="px-3 py-2 border border-input rounded-md bg-background text-foreground text-sm cursor-pointer"
              >
                <option value="UTC">
                  (UTC+00:00) Coordinated Universal Time
                </option>
                <option value="CET">(UTC+01:00) Central European Time</option>
                <option value="America/New_York">
                  (UTC-05:00) Eastern Time (US & Canada)
                </option>
                <option value="America/Chicago">
                  (UTC-06:00) Central Time (US & Canada)
                </option>
                <option value="America/Denver">
                  (UTC-07:00) Mountain Time (US & Canada)
                </option>
                <option value="America/Los_Angeles">
                  (UTC-08:00) Pacific Time (US & Canada)
                </option>
                <option value="America/Anchorage">(UTC-09:00) Alaska</option>
                <option value="Pacific/Honolulu">(UTC-10:00) Hawaii</option>
                <option value="America/Phoenix">(UTC-07:00) Arizona</option>
                <option value="America/Toronto">
                  (UTC-05:00) Eastern Time - Toronto
                </option>
                <option value="America/Vancouver">
                  (UTC-08:00) Pacific Time - Vancouver
                </option>
                <option value="Europe/London">(UTC+00:00) London</option>
                <option value="Europe/Paris">(UTC+01:00) Paris</option>
                <option value="Europe/Berlin">(UTC+01:00) Berlin</option>
                <option value="Europe/Rome">(UTC+01:00) Rome</option>
                <option value="Europe/Madrid">(UTC+01:00) Madrid</option>
                <option value="Europe/Moscow">(UTC+03:00) Moscow</option>
                <option value="Asia/Dubai">(UTC+04:00) Dubai</option>
                <option value="Asia/Karachi">(UTC+05:00) Karachi</option>
                <option value="Asia/Kolkata">
                  (UTC+05:30) India Standard Time
                </option>
                <option value="Asia/Dhaka">(UTC+06:00) Dhaka</option>
                <option value="Asia/Bangkok">(UTC+07:00) Bangkok</option>
                <option value="Asia/Singapore">(UTC+08:00) Singapore</option>
                <option value="Asia/Hong_Kong">(UTC+08:00) Hong Kong</option>
                <option value="Asia/Shanghai">(UTC+08:00) Shanghai</option>
                <option value="Asia/Tokyo">(UTC+09:00) Tokyo</option>
                <option value="Asia/Seoul">(UTC+09:00) Seoul</option>
                <option value="Australia/Sydney">(UTC+10:00) Sydney</option>
                <option value="Australia/Melbourne">
                  (UTC+10:00) Melbourne
                </option>
                <option value="Pacific/Auckland">(UTC+12:00) Auckland</option>
                <option value="Atlantic/Azores">(UTC-01:00) Azores</option>
                <option value="Atlantic/Cape_Verde">
                  (UTC-01:00) Cape Verde Is.
                </option>
                <option value="America/Sao_Paulo">(UTC-03:00) Brasília</option>
                <option value="America/Buenos_Aires">
                  (UTC-03:00) Buenos Aires
                </option>
                <option value="America/Santiago">(UTC-03:00) Santiago</option>
                <option value="America/Mexico_City">
                  (UTC-06:00) Mexico City
                </option>
                <option value="America/Bogota">(UTC-05:00) Bogotá</option>
                <option value="America/Lima">(UTC-05:00) Lima</option>
                <option value="America/Caracas">(UTC-04:00) Caracas</option>
              </select>
            </div>
          </div>

          {/* Save to db */}

          <div className="mt-4 flex justify-start">
            <Button
              variant="primary"
              onClick={saveAvailability}
              className="p-6 text-sm font-medium bg-blue-700 text-white rounded-full my-5 cursor-pointer hover:bg-blue-600"
            >
              {loading ? (
                <div className="flex justify-center items-center">
                  <Spinner />
                </div>
              ) : (
                "Save Availability"
              )}
            </Button>
          </div>
        </>
      )}

      {/* Debug Info */}
      {/* <div className="mt-8 p-4 bg-muted rounded-lg border border-border">
        <details className="text-sm text-muted-foreground">
          <summary className="cursor-pointer font-medium">
            View Availability Data
          </summary>
          <pre className="mt-2 text-xs overflow-auto max-h-64">
            {JSON.stringify(
              {
                timezone,
                availability: Object.entries(availability).reduce(
                  (acc, [day, data]) => {
                    acc[day] = {
                      isAvailable: data.isAvailable,
                      intervals: data.intervals.map((int) => ({
                        start: formatTimeDisplay(int.start),
                        end: formatTimeDisplay(int.end),
                      })),
                    };
                    return acc;
                  },
                  {},
                ),
              },
              null,
              2,
            )}
          </pre>
        </details>
      </div> */}
    </div>
  );
}
