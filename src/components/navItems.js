import {
  Flag,
  LayoutGrid,
  ListClock,
  MessageCircleText,
  Settings,
  Settings2,
  UserRound,
} from "lucide-react";

// One list drives the desktop sidebar and the phone menu. Add an entry here
// (plus a route in App.jsx) to add a page to the navigation.
export const navItems = [
  { icon: LayoutGrid, label: "Overview", path: "/overview" },
  { icon: Flag, label: "Reports", path: "/reports" },
  { icon: UserRound, label: "Users", path: "/users" },
  { icon: ListClock, label: "Audit Logs", path: "/audit-logs" },
  { icon: Settings2, label: "Features", path: "/features" },
  { icon: MessageCircleText, label: "Feedbacks", path: "/feedbacks" },
  { icon: Settings, label: "Settings", path: "/settings" },
];
