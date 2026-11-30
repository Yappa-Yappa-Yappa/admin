import { useCallback, useState } from "react";
import toast from "react-hot-toast";
import { Check, FileText, Flag, MessageSquare, UserRound, X } from "lucide-react";
import { getReports, resolveReport } from "../api/admin";
import { getErrorMessage } from "../api/axiosInstance";
import useFetch from "../hooks/useFetch";
import ImageLightbox from "../components/ImageLightbox";
import Badge from "../components/ui/Badge";
import Card from "../components/ui/Card";
import PageHeader from "../components/ui/PageHeader";
import { EmptyState, ErrorState, LoadingState } from "../components/ui/StateMessage";
import { formatDateTime, formatLabel, truncate } from "../utils/format";

const FILTERS = [
  { value: "PENDING", label: "Pending" },
  { value: "RESOLVED", label: "Resolved" },
  { value: "DISMISSED", label: "Dismissed" },
  { value: "", label: "All" },
];

const STATUS_TONE = { PENDING: "amber", RESOLVED: "green", DISMISSED: "neutral" };

const REASON_TONE = {
  SPAM: "amber",
  HARASSMENT: "red",
  HATE_SPEECH: "red",
  INAPPROPRIATE: "amber",
  OTHER: "neutral",
};

const MAX_THUMBNAILS = 4;

const describeTarget = (report) => {
  if (report.post) {
    return {
      type: "Post",
      icon: FileText,
      text: report.post.content,
      images: report.post.images || [],
      exists: true,
    };
  }
  if (report.comment) {
    return {
      type: "Comment",
      icon: MessageSquare,
      text: report.comment.content,
      images: report.comment.images || [],
      exists: true,
    };
  }
  if (report.reportedUser) {
    return {
      type: "User",
      icon: UserRound,
      text: `${report.reportedUser.name} (@${report.reportedUser.username})`,
      images: [],
      exists: true,
    };
  }
  return { type: "Removed", icon: Flag, text: "", images: [], exists: false };
};

function ReportImages({ images, onOpen }) {
  const shown = images.slice(0, MAX_THUMBNAILS);
  const extra = images.length - shown.length;

  return (
    <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
      {shown.map((image, index) => {
        const isLast = index === shown.length - 1 && extra > 0;

        return (
          <button
            key={image.id}
            type="button"
            onClick={() => onOpen(image.url)}
            aria-label="View reported image"
            className="relative aspect-square overflow-hidden rounded-xl bg-neutral-200 focus:outline-none focus-visible:ring-4 focus-visible:ring-indigo-500/30 dark:bg-neutral-800"
          >
            <img
              src={image.url}
              alt=""
              loading="lazy"
              className="h-full w-full object-cover transition hover:opacity-90"
            />
            {isLast && (
              <span className="absolute inset-0 flex items-center justify-center bg-black/55 text-lg font-bold text-white">
                +{extra}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

function ReportCard({ report, busy, onResolve, onOpenImage }) {
  const target = describeTarget(report);
  const TargetIcon = target.icon;
  const pending = report.status === "PENDING";

  return (
    <Card className="flex flex-col p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-300">
            <TargetIcon className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <p className="text-sm font-bold">{target.type} reported</p>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              {formatDateTime(report.createdAt)}
            </p>
          </div>
        </div>
        <Badge tone={STATUS_TONE[report.status]}>{formatLabel(report.status)}</Badge>
      </div>

      <div className="mt-4">
        <Badge tone={REASON_TONE[report.reason] || "neutral"}>{formatLabel(report.reason)}</Badge>
      </div>

      <blockquote className="mt-3 rounded-xl border-l-4 border-indigo-400/60 bg-neutral-50 px-4 py-3 text-sm text-neutral-700 dark:bg-neutral-900 dark:text-neutral-200">
        {target.text ? (
          <span className="break-words">{truncate(target.text, 220)}</span>
        ) : !target.exists ? (
          <span className="italic text-neutral-400">The reported content no longer exists.</span>
        ) : target.images.length > 0 ? (
          <span className="italic text-neutral-400">
            No text, {target.images.length === 1 ? "image only" : `${target.images.length} images only`}
          </span>
        ) : (
          <span className="italic text-neutral-400">No text content.</span>
        )}

        {target.images.length > 0 && (
          <ReportImages images={target.images} onOpen={onOpenImage} />
        )}
      </blockquote>

      {report.description && (
        <p className="mt-3 text-sm italic text-neutral-500 dark:text-neutral-400">
          &ldquo;{truncate(report.description, 200)}&rdquo;
        </p>
      )}

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-black/5 pt-4 dark:border-neutral-800">
        <p className="text-sm text-neutral-500 dark:text-neutral-400">
          Reported by{" "}
          <span className="font-semibold text-neutral-800 dark:text-neutral-100">
            @{report.reporter?.username}
          </span>
        </p>

        {pending && (
          <div className="flex gap-2">
            <button
              type="button"
              disabled={busy}
              onClick={() => onResolve(report.id, "DISMISSED")}
              className="flex items-center gap-1.5 rounded-xl border border-black/10 px-3.5 py-2 text-sm font-semibold text-neutral-700 transition hover:bg-black/5 disabled:opacity-50 dark:border-neutral-700 dark:text-neutral-200 dark:hover:bg-white/5"
            >
              <X className="h-4 w-4" />
              Dismiss
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => onResolve(report.id, "RESOLVED")}
              className="flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-sm font-semibold text-white transition hover:bg-emerald-500 disabled:opacity-50"
            >
              <Check className="h-4 w-4" />
              Resolve
            </button>
          </div>
        )}
      </div>
    </Card>
  );
}

export default function Report() {
  const [status, setStatus] = useState("PENDING");
  const [busyId, setBusyId] = useState("");
  const [previewUrl, setPreviewUrl] = useState("");
  const closePreview = useCallback(() => setPreviewUrl(""), []);
  const { data, loading, error, reload } = useFetch(() => getReports({ status }), [status]);

  const handleResolve = async (reportId, nextStatus) => {
    setBusyId(reportId);
    try {
      await resolveReport(reportId, nextStatus);
      toast.success(nextStatus === "RESOLVED" ? "Report resolved" : "Report dismissed");
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not update the report."));
    } finally {
      setBusyId("");
      reload();
    }
  };

  return (
    <>
      <PageHeader
        title="Reports"
        description="Review what people flagged and resolve or dismiss each report."
      />

      <div className="mb-5 inline-flex max-w-full overflow-x-auto rounded-xl border border-black/10 bg-white p-1 shadow-sm dark:border-neutral-800 dark:bg-neutral-950">
        {FILTERS.map((filter) => (
          <button
            key={filter.label}
            type="button"
            onClick={() => setStatus(filter.value)}
            aria-pressed={status === filter.value}
            className={`whitespace-nowrap rounded-lg px-4 py-2 text-sm font-semibold transition ${
              status === filter.value
                ? "bg-indigo-600 text-white shadow-sm"
                : "text-neutral-600 hover:bg-black/5 dark:text-neutral-300 dark:hover:bg-white/5"
            }`}
          >
            {filter.label}
          </button>
        ))}
      </div>

      {!data && loading && (
        <Card>
          <LoadingState />
        </Card>
      )}
      {error && (
        <Card>
          <ErrorState message={error} onRetry={reload} />
        </Card>
      )}
      {data && data.length === 0 && !error && (
        <Card>
          <EmptyState
            icon={Flag}
            title="No reports here"
            description="Nothing matches this filter right now."
          />
        </Card>
      )}

      {data && data.length > 0 && (
        <div className={`grid gap-4 xl:grid-cols-2 ${loading ? "opacity-60" : ""}`}>
          {data.map((report) => (
            <ReportCard
              key={report.id}
              report={report}
              busy={busyId === report.id}
              onResolve={handleResolve}
              onOpenImage={setPreviewUrl}
            />
          ))}
        </div>
      )}

      {previewUrl && <ImageLightbox url={previewUrl} onClose={closePreview} />}
    </>
  );
}
