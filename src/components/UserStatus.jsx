import Badge from "./ui/Badge";

export default function UserStatus({ user }) {
  if (user.deletedAt) return <Badge tone="red">Deleted</Badge>;
  if (!user.isActive) return <Badge tone="amber">Inactive</Badge>;
  return <Badge tone="green">Active</Badge>;
}
