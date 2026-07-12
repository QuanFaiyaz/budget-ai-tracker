"use client";

import { useState, useRef } from "react";
import type { BudgetSession } from "@/app/types/budget";
import { exportBudgetAsJSON, importBudgetFromJSON } from "@/app/lib/export";

interface DataManagementProps {
  session: BudgetSession;
  onImport: (session: BudgetSession) => void;
}

export default function DataManagement({
  session,
  onImport,
}: DataManagementProps) {
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleExport = () => {
    setFeedback(null);
    try {
      exportBudgetAsJSON(session);
      setFeedback({ type: "success", message: "Budget exported successfully." });
    } catch {
      setFeedback({ type: "error", message: "Failed to export budget data." });
    }
  };

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    setFeedback(null);
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    const result = await importBudgetFromJSON(file);

    if (result) {
      onImport(result);
      setFeedback({ type: "success", message: "Budget imported successfully." });
    } else {
      setFeedback({
        type: "error",
        message: "Invalid file. Please upload a valid budget JSON file.",
      });
    }

    // Reset file input so the same file can be imported again
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <section aria-labelledby="data-management-heading" className="space-y-4">
      <header>
        <h2
          id="data-management-heading"
          className="text-lg font-semibold text-foreground"
        >
          Data Management
        </h2>
        <p className="mt-1 text-sm text-foreground/60">
          Export or import your budget data as JSON.
        </p>
      </header>

      <div className="flex flex-col gap-3 sm:flex-row">
        <button
          type="button"
          onClick={handleExport}
          aria-label="Export budget data as JSON file"
          className="flex-1 rounded-lg border border-foreground/20 px-4 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-foreground/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
        >
          Export JSON
        </button>
        <button
          type="button"
          onClick={handleImportClick}
          aria-label="Import budget data from JSON file"
          className="flex-1 rounded-lg border border-foreground/20 px-4 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-foreground/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
        >
          Import JSON
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept=".json,application/json"
          onChange={handleFileChange}
          className="hidden"
          aria-hidden="true"
          tabIndex={-1}
        />
      </div>

      {feedback && (
        <div
          role="status"
          aria-live="polite"
          className={`rounded-lg p-3 text-sm ${
            feedback.type === "success"
              ? "bg-green-50 text-green-700 dark:bg-green-900/20 dark:text-green-400"
              : "bg-red-50 text-red-700 dark:bg-red-900/20 dark:text-red-400"
          }`}
        >
          {feedback.message}
        </div>
      )}
    </section>
  );
}
