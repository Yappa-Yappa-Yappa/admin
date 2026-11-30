import { useState } from "react";
import { ListClock } from "lucide-react";
import { getAuditLogs } from "../api/admin";
import useFetch from "../hooks/useFetch";
import Badge from "../components/ui/Badge";
import Card from "../components/ui/Card";
import PageHeader from "../components/ui/PageHeader";
import Pagination from "../components/ui/Pagination";
import Select from "../components/ui/Select";
import { EmptyState, ErrorState, LoadingState } from "../components/ui/StateMessage";
import { Table, Td, Tr } from "../components/ui/Table";
import { formatDateTime, formatLabel, truncate } from "../utils/format";

const LIMIT = 20;

const actionTone = (action) => {
  if (action.includes("FAILED")) return "red";
  if (action.includes("DELETED")) return "amber";
  if (action.includes("SUCCESS")) return "green";
  return "indigo";
};

const describeActor = (log) => {
  if (log.user) return `@${log.user.username}`;
  if (log.metadata?.email) return log.metadata.email;
  return "Unknown";
};

export default function AuditLog() {
  const [page, setPage] = useState(1);
  const [action, setAction] = useState("");
  const { data, loading, error, reload } = useFetch(
    () => getAuditLogs({ page, limit: LIMIT, action }),
    [page, action],
  );

  const handleFilter = (value) => {
    setPage(1);
    setAction(value);
  };

  const actionOptions = [
    { value: "", label: "All actions" },
    ...(data?.actions || []).map((name) => ({ value: name, label: formatLabel(name) })),
  ];

  return (
    <>
      <PageHeader
        title="Audit Logs"
        description="Security-relevant events such as sign-ins, password changes and deletions."
        actions={
          <Select
            value={action}
            options={actionOptions}
            onChange={handleFilter}
            label="Filter by action"
          />
        }
      />

      <Card>
        {!data && loading && <LoadingState />}
        {error && <ErrorState message={error} onRetry={reload} />}
        {data && data.logs.length === 0 && !error && (
          <EmptyState icon={ListClock} title="No events yet" description="Nothing matches this filter." />
        )}

        {data && data.logs.length > 0 && (
          <>
            <div className={loading ? "opacity-60" : ""}>
              <Table headers={["When", "Action", "Who", "Target", "IP", "Device"]}>
                {data.logs.map((log) => (
                  <Tr key={log.id}>
                    <Td className="whitespace-nowrap text-neutral-500 dark:text-neutral-400">
                      {formatDateTime(log.createdAt)}
                    </Td>
                    <Td>
                      <Badge tone={actionTone(log.action)}>{formatLabel(log.action)}</Badge>
                    </Td>
                    <Td>{describeActor(log)}</Td>
                    <Td className="text-neutral-500 dark:text-neutral-400">
                      {log.entityType ? `${log.entityType} ${truncate(log.entityId || "", 8)}` : "-"}
                    </Td>
                    <Td className="whitespace-nowrap text-neutral-500 dark:text-neutral-400">
                      {log.ip || "-"}
                    </Td>
                    <Td className="max-w-[220px] truncate text-xs text-neutral-500 dark:text-neutral-400">
                      <span title={log.userAgent || ""}>{log.userAgent || "-"}</span>
                    </Td>
                  </Tr>
                ))}
              </Table>
            </div>
            <Pagination page={data.page} limit={data.limit} total={data.total} onChange={setPage} />
          </>
        )}
      </Card>
    </>
  );
}
