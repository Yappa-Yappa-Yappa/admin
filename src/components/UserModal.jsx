import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { BadgeCheck, ShieldCheck, ShieldOff, X } from "lucide-react";
import { updateUserRole, verifyUser } from "../api/admin";
import { getErrorMessage } from "../api/axiosInstance";
import { useAuth } from "../hooks/useAuth";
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

function UserActions({ user, onUpdated }) {
  const { user: currentAdmin } = useAuth();
  const [busy, setBusy] = useState(false);
  const [confirmingRole, setConfirmingRole] = useState(false);

  const isSelf = user.id === currentAdmin?.id;
  const isAdmin = user.role === "ADMIN";
  const RoleIcon = isAdmin ? ShieldOff : ShieldCheck;

  // The server refuses self role changes, so there is nothing to offer.
  if (isSelf && user.isVerified) return null;

  const run = async (request, successMessage) => {
    setBusy(true);
    try {
      onUpdated(await request());
      toast.success(successMessage);
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not update the user."));
    } finally {
      setBusy(false);
      setConfirmingRole(false);
    }
  };

  const changeRole = () =>
    run(
      () => updateUserRole(user.id, isAdmin ? "USER" : "ADMIN"),
      isAdmin ? "Admin access removed" : "User is now an admin",
    );

  const secondaryButton =
    "flex items-center gap-1.5 rounded-xl border border-black/10 px-3.5 py-2 text-sm font-semibold text-neutral-700 transition hover:bg-black/5 disabled:opacity-50 dark:border-neutral-700 dark:text-neutral-200 dark:hover:bg-white/5";

  return (
    <div className="mt-5 border-t border-black/5 pt-4 dark:border-neutral-800">
      {confirmingRole ? (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-neutral-700 dark:text-neutral-300">
            {isAdmin
              ? `Remove admin access from @${user.username}?`
              : `Give @${user.username} full admin access?`}
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={busy}
              onClick={() => setConfirmingRole(false)}
              className={secondaryButton}
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={changeRole}
              className="rounded-xl bg-indigo-600 px-3.5 py-2 text-sm font-semibold text-white transition hover:bg-indigo-500 disabled:opacity-50"
            >
              Confirm
            </button>
          </div>
        </div>
      ) : (
        <div className="flex flex-wrap justify-end gap-2">
          {!user.isVerified && (
            <button
              type="button"
              disabled={busy}
              onClick={() => run(() => verifyUser(user.id), "User verified")}
              className={secondaryButton}
            >
              <BadgeCheck className="h-4 w-4" />
              Mark as verified
            </button>
          )}
          {!isSelf && (
            <button
              type="button"
              disabled={busy}
              onClick={() => setConfirmingRole(true)}
              className={secondaryButton}
            >
              <RoleIcon className="h-4 w-4" />
              {isAdmin ? "Remove admin" : "Make admin"}
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export default function UserModal({ user, onClose, onUpdated }) {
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

          <UserActions user={user} onUpdated={onUpdated} />
        </div>
      </div>
    </div>
  );
}
