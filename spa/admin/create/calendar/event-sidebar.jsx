import {useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useCreateEventContext } from "@/context/CreateEventContext";
import { getCurrentUserAvailability } from "@/helper/availabilityActions";
import {Clock, Globe, MapPin} from "lucide-react"

export default function EventSidebar() {
  const { eventData, updateEventData } = useCreateEventContext();
  const [availability, setAvailability] = useState(null);

  useEffect(() => {
    getCurrentUserAvailability().then((availability) => {
      setAvailability(availability);
      updateEventData({ timezone: availability.timezone });
    });
  }, []);

  const displayData = {
    hostName: eventData.host || "Select host",
    eventName: eventData.title || "Enter title",
    description:
      eventData.description ||
      "Enter description",
    duration: eventData.meeting_duration || "Enter duration",
    timezone: eventData.timezone || "Enter timezone",
    availabilityRules: Object.keys(availability?.availability || {}).length === 0 ? "Set your availability" : "Availability already set",
  };

  return (
    <div className="space-y-4">
      {/* Time Interval Selector */}
      <Card className="border-0 shadow-lg gap-0 mb-5">
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Select meeting duration</CardTitle>
        </CardHeader>
        <CardContent>
          <Select
            value={String(eventData.meeting_duration)}
            onValueChange={(value) =>
              updateEventData({ meeting_duration: Number.parseInt(value) })
            }
          >
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Choose interval" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="15">15 minutes</SelectItem>
              <SelectItem value="30">30 minutes</SelectItem>
              <SelectItem value="45">45 minutes</SelectItem>
              <SelectItem value="60">60 minutes</SelectItem>
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {/* Event Info Card */}
      <Card className="border-0 shadow-lg gap-0">
        <CardHeader className="pb-0">
          <div>
            <p className="text-sm font-medium text-slate-500">Host</p>
            <p className="text-lg font-semibold text-slate-900 dark:text-slate-50">
              {displayData.hostName}
            </p>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <p className="text-sm font-medium text-slate-500">Title</p>
            <p className="text-sm font-semibold text-slate-900 dark:text-slate-50 mb-1">
              {displayData.eventName}
            </p>
            <p className="text-sm font-medium text-slate-500">Description</p>
            <p className="text-sm font-semibold text-slate-900 dark:text-slate-400">
              {displayData.description}
            </p>
          </div>

          <div className="space-y-3 pt-4 border-t border-slate-200 dark:border-slate-700">
            <div className="flex items-start gap-3">
              <Clock className="w-4 h-4 text-blue-600 dark:text-blue-400 mt-1" />
              <div className="flex-1">
                <p className="text-xs text-slate-500 mb-0! mt-0!">Duration</p>
                <p className="text-sm font-medium text-slate-900 dark:text-slate-50 mt-1!">
                  {displayData.duration} minutes
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Globe className="w-4 h-4 text-blue-600 dark:text-blue-400 mt-1" />
              <div className="flex-1">
                <p className="text-xs text-slate-500 mb-0! mt-0!">Timezone</p>
                <p className="text-sm font-medium text-slate-900 dark:text-slate-50 mt-1!">
                  {displayData.timezone}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <MapPin className="w-4 h-4 text-blue-600 dark:text-blue-400 mt-1" />
              <div className="flex-1">
                <p className="text-xs text-slate-500 mb-0! mt-0!">
                  Availability
                </p>
                <p className="text-sm font-medium text-slate-900 dark:text-slate-50 mt-1!">
                  {displayData.availabilityRules}
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
