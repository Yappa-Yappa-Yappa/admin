import { useState } from "react";
import toast from "react-hot-toast";
import { Eye, EyeOff, LogOut, Monitor, Moon, Sun } from "lucide-react";
import { changePassword, getHealth } from "../api/auth";
import { getErrorMessage } from "../api/axiosInstance";
import { useAuth } from "../hooks/useAuth";
import { useTheme } from "../hooks/useTheme";
import useFetch from "../hooks/useFetch";
import Badge from "../components/ui/Badge";
import Card from "../components/ui/Card";
import PageHeader from "../components/ui/PageHeader";
import packageInfo from "../../package.json";

const THEME_OPTIONS = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
  { value: "system", label: "System", icon: Monitor },
];

const PASSWORD_RULES = [
  { test: (value) => value.length >= 8, text: "At least 8 characters" },
  { test: (value) => /[a-zA-Z]/.test(value), text: "At least one letter" },
  { test: (value) => /[0-9]/.test(value), text: "At least one number" },
  { test: (value) => /[^a-zA-Z0-9]/.test(value), text: "At least one special character" },
];

const inputClass =
  "w-full rounded-xl border border-black/10 bg-white px-4 py-2.5 text-sm outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 dark:border-neutral-800 dark:bg-neutral-900";

function Section({ title, description, children }) {
  return (
    <Card className="p-6">
      <h2 className="text-lg font-bold">{title}</h2>
      {description && (
        <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">{description}</p>
      )}
      <div className="mt-5">{children}</div>
    </Card>
  );
}

function Row({ label, children }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-black/5 py-3 text-sm last:border-0 dark:border-neutral-800">
      <span className="text-neutral-500 dark:text-neutral-400">{label}</span>
      <span className="font-medium">{children}</span>
    </div>
  );
}

function ChangePasswordForm() {
  const [form, setForm] = useState({ currentPassword: "", newPassword: "", confirmPassword: "" });
  const [showPasswords, setShowPasswords] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const update = (field) => (event) => setForm({ ...form, [field]: event.target.value });
  const rulesPassed = PASSWORD_RULES.every((rule) => rule.test(form.newPassword));

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (!rulesPassed) {
      setError("The new password does not meet all the rules.");
      return;
    }
    if (form.newPassword !== form.confirmPassword) {
      setError("The new passwords do not match.");
      return;
    }

    setSubmitting(true);
    try {
      await changePassword({
        currentPassword: form.currentPassword,
        newPassword: form.newPassword,
      });
      toast.success("Password updated");
      setForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
    } catch (err) {
      setError(getErrorMessage(err, "Could not update your password."));
    } finally {
      setSubmitting(false);
    }
  };

  const type = showPasswords ? "text" : "password";

  return (
    <form onSubmit={handleSubmit} className="max-w-md space-y-4">
      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-600 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
          {error}
        </div>
      )}

      <label className="block text-sm font-medium">
        Current password
        <input
          type={type}
          required
          autoComplete="current-password"
          value={form.currentPassword}
          onChange={update("currentPassword")}
          className={`${inputClass} mt-1.5`}
        />
      </label>

      <label className="block text-sm font-medium">
        New password
        <input
          type={type}
          required
          autoComplete="new-password"
          value={form.newPassword}
          onChange={update("newPassword")}
          className={`${inputClass} mt-1.5`}
        />
      </label>

      <ul className="space-y-1 text-xs font-semibold text-neutral-500 dark:text-neutral-400">
        {PASSWORD_RULES.map((rule) => (
          <li
            key={rule.text}
            className={rule.test(form.newPassword) ? "text-emerald-600 dark:text-emerald-400" : ""}
          >
            {rule.test(form.newPassword) ? "✓" : "·"} {rule.text}
          </li>
        ))}
      </ul>

      <label className="block text-sm font-medium">
        Confirm new password
        <input
          type={type}
          required
          autoComplete="new-password"
          value={form.confirmPassword}
          onChange={update("confirmPassword")}
          className={`${inputClass} mt-1.5`}
        />
      </label>

      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={submitting}
          className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-indigo-500 disabled:opacity-60"
        >
          {submitting ? "Updating..." : "Update password"}
        </button>
        <button
          type="button"
          onClick={() => setShowPasswords(!showPasswords)}
          className="flex items-center gap-1.5 text-sm font-medium text-neutral-500 hover:text-neutral-800 dark:text-neutral-400 dark:hover:text-neutral-100"
        >
          {showPasswords ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          {showPasswords ? "Hide" : "Show"}
        </button>
      </div>
    </form>
  );
}

export default function Settings() {
  const { user, logout } = useAuth();
  const { theme, setTheme } = useTheme();
  const health = useFetch(getHealth);

  const handleLogout = async () => {
    try {
      await logout();
    } catch {
      toast.error("Could not sign out cleanly. You were signed out locally.");
    }
  };

  const serverStatus = health.loading ? (
    <Badge>Checking...</Badge>
  ) : health.error ? (
    <Badge tone="red">Unreachable</Badge>
  ) : (
    <Badge tone="green">Online</Badge>
  );

  return (
    <>
      <PageHeader title="Settings" description="Your account, appearance and server details." />

      <div className="grid max-w-3xl gap-6">
        <Section title="Profile" description="The account you are signed in with.">
          <Row label="Name">{user?.name}</Row>
          <Row label="Username">@{user?.username}</Row>
          <Row label="Email">{user?.email}</Row>
          <Row label="Role">
            <Badge tone="indigo">{user?.role === "ADMIN" ? "Admin" : "User"}</Badge>
          </Row>
          <button
            type="button"
            onClick={handleLogout}
            className="mt-4 flex items-center gap-2 rounded-xl border border-rose-200 px-4 py-2 text-sm font-bold text-rose-600 transition hover:bg-rose-50 dark:border-rose-500/30 dark:text-rose-300 dark:hover:bg-rose-500/10"
          >
            <LogOut className="h-4 w-4" />
            Sign out
          </button>
        </Section>

        <Section title="Appearance" description="Choose how the dashboard looks on this device.">
          <div className="inline-flex rounded-xl border border-black/10 p-1 dark:border-neutral-800">
            {THEME_OPTIONS.map(({ value, label, icon: Icon }) => (
              <button
                key={value}
                type="button"
                onClick={() => setTheme(value)}
                aria-pressed={theme === value}
                className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition ${
                  theme === value
                    ? "bg-indigo-600 text-white"
                    : "text-neutral-600 hover:bg-black/5 dark:text-neutral-300 dark:hover:bg-white/5"
                }`}
              >
                <Icon className="h-4 w-4" />
                {label}
              </button>
            ))}
          </div>
        </Section>

        <Section
          title="Change password"
          description="Use a strong password you do not use anywhere else."
        >
          <ChangePasswordForm />
        </Section>

        <Section title="Server" description="Where this dashboard is connected.">
          <Row label="API address">{import.meta.env.VITE_BACKEND_URL || "Not configured"}</Row>
          <Row label="Status">{serverStatus}</Row>
          <Row label="Dashboard version">{packageInfo.version}</Row>
        </Section>
      </div>
    </>
  );
}
