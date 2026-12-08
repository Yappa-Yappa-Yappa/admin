import { useCallback, useState } from "react";
import { Search, UserRound } from "lucide-react";
import { getUsers } from "../api/admin";
import useFetch from "../hooks/useFetch";
import Badge from "../components/ui/Badge";
import Card from "../components/ui/Card";
import PageHeader from "../components/ui/PageHeader";
import Pagination from "../components/ui/Pagination";
import { EmptyState, ErrorState, LoadingState } from "../components/ui/StateMessage";
import UserModal from "../components/UserModal";
import UserStatus from "../components/UserStatus";
import { formatDate } from "../utils/format";

const LIMIT = 12;

function UserCard({ user, onOpen }) {
  return (
    <button
      type="button"
      onClick={() => onOpen(user)}
      className="group overflow-hidden rounded-2xl border border-black/10 bg-white text-left shadow-sm transition hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-md focus:outline-none focus-visible:ring-4 focus-visible:ring-indigo-500/20 dark:border-neutral-800 dark:bg-neutral-950 dark:hover:border-indigo-500/40"
    >
      <div className="h-24 overflow-hidden bg-gradient-to-br from-indigo-500/40 via-indigo-400/25 to-violet-500/40">
        {user.bgUrl && (
          <img
            src={user.bgUrl}
            alt=""
            loading="lazy"
            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
          />
        )}
      </div>

      <div className="flex flex-col items-center px-4 pb-5 text-center">
        <span className="relative z-10 -mt-10 flex h-20 w-20 items-center justify-center overflow-hidden rounded-full bg-indigo-500 text-2xl font-bold text-white ring-4 ring-white dark:ring-neutral-950">
          {user.imageUrl ? (
            <img src={user.imageUrl} alt="" loading="lazy" className="h-full w-full object-cover" />
          ) : (
            user.name?.charAt(0).toUpperCase()
          )}
        </span>

        <p className="mt-2 max-w-full truncate text-base font-bold">{user.name}</p>
        <p className="max-w-full truncate text-sm text-neutral-500 dark:text-neutral-400">
          @{user.username}
        </p>
        <p className="mt-1 max-w-full truncate text-xs text-neutral-500 dark:text-neutral-400">
          {user.email}
        </p>

        <div className="mt-3 flex flex-wrap justify-center gap-1.5">
          <Badge tone={user.role === "ADMIN" ? "indigo" : "neutral"}>
            {user.role === "ADMIN" ? "Admin" : "User"}
          </Badge>
          <Badge tone={user.isVerified ? "green" : "amber"}>
            {user.isVerified ? "Verified" : "Unverified"}
          </Badge>
          <UserStatus user={user} />
        </div>

        <p className="mt-3 text-xs text-neutral-400">Joined {formatDate(user.createdAt)}</p>
      </div>
    </button>
  );
}

export default function User() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(null);
  const { data, loading, error, reload } = useFetch(
    () => getUsers({ page, limit: LIMIT, search: query }),
    [page, query],
  );
  const closeModal = useCallback(() => setSelected(null), []);

  // Show the change in the open modal right away, then refresh the cards.
  const handleUpdated = (changes) => {
    setSelected((current) =>
      current?.id === changes.id ? { ...current, ...changes } : current,
    );
    reload();
  };

  const handleSearch = (event) => {
    event.preventDefault();
    setPage(1);
    setQuery(search.trim());
  };

  return (
    <>
      <PageHeader
        title="Users"
        description="Everyone who has signed up for Yappa. Select a card to see more."
      />

      <form onSubmit={handleSearch} className="relative mb-4 max-w-md">
        <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search name, username or email, then press Enter"
          className="w-full rounded-xl border border-black/10 bg-white py-2.5 pl-11 pr-4 text-sm outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 dark:border-neutral-800 dark:bg-neutral-950"
        />
      </form>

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
      {data && data.users.length === 0 && !error && (
        <Card>
          <EmptyState icon={UserRound} title="No users found" description="Try a different search." />
        </Card>
      )}

      {data && data.users.length > 0 && (
        <>
          <div
            className={`grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 ${
              loading ? "opacity-60" : ""
            }`}
          >
            {data.users.map((user) => (
              <UserCard key={user.id} user={user} onOpen={setSelected} />
            ))}
          </div>
          <Card className="mt-4">
            <Pagination page={data.page} limit={data.limit} total={data.total} onChange={setPage} />
          </Card>
        </>
      )}

      {selected && (
        <UserModal user={selected} onClose={closeModal} onUpdated={handleUpdated} />
      )}
    </>
  );
}
