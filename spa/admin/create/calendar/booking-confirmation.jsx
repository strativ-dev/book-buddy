import React, { useState } from "react";
import { Card } from "@/components/ui/card";
import { CheckCircle2 } from "lucide-react";
import { useCreateEventContext } from "@/context/CreateEventContext";
import { Button } from "@/components/ui/button";
import { toast } from "react-hot-toast";

export default function BookingConfirmation({ onClose, isPublicView = false }) {
  const [isCopied, setIsCopied] = useState(false);
  const [isShareCopied, setIsShareCopied] = useState(false);
  const { eventData } = useCreateEventContext();

  const handleClipBoardCopy = () => {
    try {
      navigator.clipboard.writeText(eventData.meetingLink || "");
      setIsCopied(true);
      toast.success("Meeting link copied to clipboard", {
        position: "bottom-right",
        duration: 5000,
      });
    } catch (err) {
      console.error("Failed to copy meeting link to clipboard", err);
      setIsCopied(false);
      toast.error("Failed to copy meeting link to clipboard", {
        position: "bottom-right",
        duration: 5000,
      });
    }
  };

  const handleShareLinkCopy = () => {
    try {
        const shareUrl = `${window.BOOK_BUDDY_CONFIG.siteUrl}/book-buddy/view/${eventData.id}`;
        navigator.clipboard.writeText(shareUrl);
        setIsShareCopied(true);
        toast.success("Share link copied to clipboard", {
            position: "bottom-right",
            duration: 5000,
        });
    } catch (err) {
        console.error("Failed to copy share link", err);
        setIsShareCopied(false);
        toast.error("Failed to copy share link", {
            position: "bottom-right",
            duration: 5000,
        });
    }
  };

  return (
    <div className={`fixed inset-0 flex items-center justify-center p-4 z-50 ${isPublicView ? 'bg-gray-50' : 'bg-black/50'}`}>
      <Card className="w-full max-w-md border-0 shadow-2xl">
        <div className="p-6 text-center">
          <CheckCircle2 className="w-12 h-12 text-green-600 dark:text-green-400 mx-auto mb-4" />
          <h2 className="text-xl! font-bold text-slate-900 dark:text-slate-50 mb-2">
            Booking Confirmed!
          </h2>

          <div className="bg-slate-100 dark:bg-slate-800 rounded-lg p-4 text-left space-y-3">
            <div>
              <p className="text-xs text-slate-500">Title</p>
              <p className="font-semibold text-slate-900 dark:text-slate-50">
                {eventData.title || "Meeting Title"}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Description</p>
              <p className="font-semibold text-slate-900 dark:text-slate-50">
                {eventData.description || "Meeting Description"}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Host</p>
              <p className="font-semibold text-slate-900 dark:text-slate-50">
                {eventData.host || "N/A"}
              </p>
            </div>

            {eventData.meeting_type == "video" && (
              <>
                <div>
                  <p className="text-xs text-slate-500">Meeting Date</p>
                  <p className="font-semibold text-slate-900 dark:text-slate-50">
                    {eventData.meeting_date || "N/A"}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-500">Meeting Start Time</p>
                  <p className="font-semibold text-slate-900 dark:text-slate-50">
                    {eventData.meeting_start_time || "N/A"}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Meeting Link</p>
                  <div className="flex items-center justify-between mt-1">
                    <p className="font-semibold text-slate-900 dark:text-slate-50 truncate flex-1 my-0!">
                      {eventData.meetingLink || ""}
                    </p>
                    <button
                      onClick={handleClipBoardCopy}
                      className="ml-2 text-xs text-blue-600 dark:text-blue-400 hover:underline"
                    >
                      {isCopied ? "Copied!" : "Copy"}
                    </button>
                  </div>
                </div>
              </>
            )}

            {eventData.meeting_type == "phone" && (
              <>
                <div>
                  <p className="text-xs text-slate-500">Host's Phone Number</p>
                  <p className="font-semibold text-slate-900 dark:text-slate-50">
                    {eventData.admin_phone || "N/A"}
                  </p>
                </div>
              </>
            )}

            {eventData.meeting_type == "in-person" && (
              <>
                <div>
                  <p className="text-xs text-slate-500">Meeting location</p>
                  <p className="font-semibold text-slate-900 dark:text-slate-50">
                    {eventData.location || "N/A"}
                  </p>
                </div>
              </>
            )}

            {!isPublicView && eventData.id && (
                <div className="pt-2 border-t border-slate-200 dark:border-slate-700">
                    <p className="text-xs text-slate-500">Share this meeting information</p>
                    <div className="flex items-center justify-between mt-1">
                        <p className="font-semibold text-slate-900 dark:text-slate-50 truncate flex-1 my-0! text-sm">
                            {`${window.BOOK_BUDDY_CONFIG.siteUrl}/book-buddy/view/${eventData.id}`}
                        </p>
                         <button
                            onClick={handleShareLinkCopy}
                            className="ml-2 text-xs text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1"
                        >
                            {isShareCopied ? "Copied!" : "Copy"}
                        </button>
                    </div>
                </div>
            )}
          </div>
        </div>
        
        {!isPublicView && (
            <div className="flex justify-center items-center pb-6">
            <Button
                type="submit"
                variant="default"
                size="lg"
                className="bg-blue-600 hover:bg-blue-700 text-white font-lg outline-none cursor-pointer text-center"
                onClick={onClose}
            >
                Close
            </Button>
            </div>
        )}
      </Card>
    </div>
  );
}
