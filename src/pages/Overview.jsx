import { Link } from "react-router-dom";
import { Flag, ListClock, MessageSquare, ShieldCheck, UserPlus, Users, FileText } from "lucide-react";
import { getStats } from "../api/admin";
import useFetch from "../hooks/useFetch";
import Card from "../components/ui/Card";
import PageHeader from "../components/ui/PageHeader";
import { ErrorState, LoadingState } from "../components/ui/StateMessage";

function StatCard({ icon: Icon, label, value, hint, to }) {
  const content = (
    <Card className="h-full p-5 transition hover:border-indigo-300 dark:hover:border-indigo-500/40">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-neutral-500 dark:text-neutral-400">{label}</span>
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-300">
          <Icon className="h-5 w-5" />
        </span>
      </div>
      <p className="mt-3 text-3xl font-bold tracking-tight">{value.toLocaleString()}</p>
      {hint && <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">{hint}</p>}
    </Card>
  );

  return to ? <Link to={to}>{content}</Link> : content;
}

export default function Overview() {
  const { data, loading, error, reload } = useFetch(getStats);

  return (
    <>
      <PageHeader title="Overview" description="A snapshot of Yappa right now." />

      {!data && loading && <LoadingState />}
      {!data && error && <ErrorState message={error} onRetry={reload} />}

      {data && (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            icon={Users}
            label="Total users"
            value={data.totalUsers}
            hint={`${data.verifiedUsers.toLocaleString()} verified`}
            to="/users"
          />
          <StatCard
            icon={UserPlus}
            label="New users"
            value={data.newUsersLast7Days}
            hint="Last 7 days"
            to="/users"
          />
          <StatCard icon={FileText} label="Posts" value={data.totalPosts} />
          <StatCard icon={MessageSquare} label="Comments" value={data.totalComments} />
          <StatCard
            icon={Flag}
            label="Pending reports"
            value={data.pendingReports}
            hint={`${data.totalReports.toLocaleString()} reports in total`}
            to="/reports"
          />
          <StatCard
            icon={ListClock}
            label="Audit events"
            value={data.auditEventsLast24h}
            hint="Last 24 hours"
            to="/audit-logs"
          />
          <StatCard
            icon={ShieldCheck}
            label="Verified rate"
            value={
              data.totalUsers ? Math.round((data.verifiedUsers / data.totalUsers) * 100) : 0
            }
            hint="Percent of users with a verified email"
          />
        </div>
      )}
    </>
  );
}
