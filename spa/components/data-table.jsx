import { useState, useMemo } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Pencil, Trash2, Share2 } from "lucide-react";
import { toast } from "react-hot-toast";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

export default function DataTable({ data, columns, onEdit, onDelete }) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedRows, setSelectedRows] = useState(new Set());
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  const handleCopyShareLink = (id) => {
    try {
      const shareUrl = `${window.BOOK_BUDDY_CONFIG.siteUrl}/book-buddy/view/${id}`;
      navigator.clipboard.writeText(shareUrl);
      toast.success("Share link copied to clipboard", {
        duration: 3000,
        position: "bottom-right",
      });
    } catch (err) {
      console.error("Failed to copy share link", err);
      toast.error("Failed to copy share link", {
        duration: 3000,
        position: "bottom-right",
      });
    }
  };

  // Filter data based on search term
  const filteredData = useMemo(() => {
    return data.filter((row) =>
      columns.some((col) =>
        String(row[col.key]).toLowerCase().includes(searchTerm.toLowerCase()),
      ),
    );
  }, [data, searchTerm, columns]);

  // Toggle individual row selection
  const toggleRowSelection = (id) => {
    const newSelected = new Set(selectedRows);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedRows(newSelected);
  };

  // Toggle all rows selection
  const toggleAllSelection = () => {
    if (selectedRows.size === filteredData.length) {
      setSelectedRows(new Set());
    } else {
      setSelectedRows(new Set(filteredData.map((row) => row.id)));
    }
  };

  // Delete selected rows
  const deleteSelectedRows = () => {
    selectedRows.forEach((id) => onDelete(id));
    setSelectedRows(new Set());
  };

  const isAllSelected =
    filteredData.length > 0 && selectedRows.size === filteredData.length;
  const isSomeSelected =
    selectedRows.size > 0 && selectedRows.size < filteredData.length;

  return (
    <div className="space-y-4">
      {/* Search Bar */}
      <div className="flex gap-2">
        <Input
          placeholder="Search..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="max-w-sm"
        />
        {selectedRows.size > 0 && (
          <div className="flex items-center gap-2 ml-auto">
            <span className="text-sm text-muted-foreground">
              {selectedRows.size} selected
            </span>
            <Button
              variant="destructive"
              size="sm"
              onClick={deleteSelectedRows}
            >
              Delete Selected
            </Button>
          </div>
        )}
      </div>

      {/* Table */}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b bg-muted/50">
                <th className="px-4 py-3 text-left">
                  <Checkbox
                    checked={isAllSelected}
                    onCheckedChange={toggleAllSelection}
                    ref={(el) => {
                      if (el && isSomeSelected) {
                        el.indeterminate = true;
                      }
                    }}
                  />
                </th>
                {columns.map((col) => (
                  <th
                    key={col.key}
                    className="px-4 py-3 text-left font-semibold text-sm"
                  >
                    {col.label}
                  </th>
                ))}
                <th className="px-4 py-3 text-left font-semibold text-sm">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredData.map((row, index) => (
                <tr
                  key={row.id}
                  className={`border-b hover:bg-muted/30 transition-colors ${
                    index % 2 === 0 ? "bg-slate-100" : ""
                  }`}
                >
                  <td className="px-4 py-3">
                    <Checkbox
                      checked={selectedRows.has(row.id)}
                      onCheckedChange={() => toggleRowSelection(row.id)}
                    />
                  </td>
                  {columns.map((col) => {
                    const meetingType = String(
                      row.meeting_type || "",
                    ).toLowerCase();
                    const isPhone = meetingType === "phone";
                    const isLocation =
                      meetingType === "location" || meetingType === "in-person";
                    const hideFields = [
                      "meeting_date",
                      "duration",
                      "meeting_start_time",
                      "meeting_link",
                    ];

                    if (col.render) {
                      return (
                        <td
                          key={`${row.id}-${col.key}`}
                          className="px-4 py-3 text-sm"
                        >
                          {col.render(row)}
                        </td>
                      );
                    }

                    if (
                      (isPhone || isLocation) &&
                      hideFields.includes(col.key)
                    ) {
                      return (
                        <td
                          key={`${row.id}-${col.key}`}
                          className="px-4 py-3 text-sm"
                        ></td>
                      );
                    }

                    if (isPhone && col.key === "location") {
                      return (
                        <td
                          key={`${row.id}-${col.key}`}
                          className="px-4 py-3 text-sm"
                        ></td>
                      );
                    }

                    return (
                      <td
                        key={`${row.id}-${col.key}`}
                        className="px-4 py-3 text-sm"
                      >
                        {col.key === "meeting_link" ||
                        col.key === "location" ? (
                          <a
                            href={row[col.key]}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-blue-600 hover:underline"
                          >
                            {row[col.key]}
                          </a>
                        ) : (
                          row[col.key]
                        )}
                      </td>
                    );
                  })}
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleCopyShareLink(row.id)}
                        className="gap-1 text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                        title="Copy Share Link"
                      >
                        <Share2 className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => onEdit(row)}
                        className="gap-1"
                      >
                        <Pencil className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setDeleteConfirm(row.id)}
                        className="text-destructive hover:bg-destructive/10 gap-1"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Empty State */}
        {filteredData.length === 0 && (
          <div className="flex items-center justify-center py-12">
            <p className="text-muted-foreground">No results found</p>
          </div>
        )}
      </Card>

      {/* Delete Confirmation Dialog */}
      <AlertDialog
        open={deleteConfirm !== null}
        onOpenChange={() => setDeleteConfirm(null)}
      >
        <AlertDialogContent>
          <AlertDialogTitle>Delete Row</AlertDialogTitle>
          <AlertDialogDescription>
            Are you sure you want to delete this row? This action cannot be
            undone.
          </AlertDialogDescription>
          <div className="flex gap-3 justify-end">
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                onDelete(deleteConfirm);
                setDeleteConfirm(null);
              }}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </div>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
