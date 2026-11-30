import { useEffect } from "react";
import { X } from "lucide-react";
import Badge from "./ui/Badge";
import UserStatus from "./UserStatus";
import { formatDateTime } from "../utils/format";

function Fact({ label, children }) {
  return (
    <div className="rounded-xl bg-neutral-50 px-3 py-2.5 dark:bg-neutral-900">
      <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
        {label}
      </p>
      <div className="mt-0.5 break-words text-sm font-medium">{children}</div>
    </div>
  );
}

function Count({ label, value }) {
  return (
    <div className="text-center">
      <p className="text-lg font-bold">{(value ?? 0).toLocaleString()}</p>
      <p className="text-xs text-neutral-500 dark:text-neutral-400">{label}</p>
    </div>
  );
}

export default function UserModal({ user, onClose }) {
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`${user.name}'s profile`}
        onClick={(event) => event.stopPropagation()}
        className="relative max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-white shadow-xl dark:bg-neutral-950 sm:rounded-3xl"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute right-3 top-3 z-10 rounded-full bg-black/40 p-2 text-white backdrop-blur hover:bg-black/60"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="h-40 bg-gradient-to-br from-indigo-500/40 via-indigo-400/25 to-violet-500/40 sm:h-48">
          {user.bgUrl && (
            <img src={user.bgUrl} alt="" className="h-full w-full object-cover" />
          )}
        </div>

        <div className="px-5 pb-6">
          <span className="-mt-12 flex h-24 w-24 items-center justify-center overflow-hidden rounded-full bg-indigo-500 text-3xl font-bold text-white ring-4 ring-white dark:ring-neutral-950">
            {user.imageUrl ? (
              <img src={user.imageUrl} alt="" className="h-full w-full object-cover" />
            ) : (
              user.name?.charAt(0).toUpperCase()
            )}
          </span>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <h2 className="text-xl font-bold">{user.name}</h2>
            <Badge tone={user.role === "ADMIN" ? "indigo" : "neutral"}>
              {user.role === "ADMIN" ? "Admin" : "User"}
            </Badge>
          </div>
          <p className="text-sm text-neutral-500 dark:text-neutral-400">@{user.username}</p>

          <p className="mt-3 whitespace-pre-line text-sm text-neutral-700 dark:text-neutral-300">
            {user.bio || <span className="text-neutral-400">No bio yet.</span>}
          </p>

          <div className="mt-5 grid grid-cols-4 gap-2 rounded-2xl border border-black/10 py-3 dark:border-neutral-800">
            <Count label="Posts" value={user._count?.posts} />
            <Count label="Comments" value={user._count?.comments} />
            <Count label="Followers" value={user._count?.followers} />
            <Count label="Following" value={user._count?.followings} />
          </div>

          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            <Fact label="Email">{user.email}</Fact>
            <Fact label="Joined">{formatDateTime(user.createdAt)}</Fact>
            <Fact label="Email status">
              <Badge tone={user.isVerified ? "green" : "amber"}>
                {user.isVerified ? "Verified" : "Unverified"}
              </Badge>
            </Fact>
            <Fact label="Account">
              <UserStatus user={user} />
            </Fact>
            <div className="sm:col-span-2">
              <Fact label="User ID">
                <span className="font-mono text-xs">{user.id}</span>
              </Fact>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
