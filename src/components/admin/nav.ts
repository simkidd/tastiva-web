import {
  Boxes,
  BadgePercent,
  ChartColumn,
  ClipboardList,
  History,
  LayoutDashboard,
  MessageSquare,
  Package,
  Store,
  Tags,
  TicketPercent,
  Truck,
  UserCog,
  Users,
  type LucideIcon,
} from "lucide-react";

export type NavItem = { label: string; section: string; icon: LucideIcon };

/** Sidebar links by group. `section` is the URL part after /admin and the permission name in `roles`. */
export const navGroups: { label?: string; items: NavItem[] }[] = [
  { items: [{ label: "Dashboard", section: "", icon: LayoutDashboard }] },
  {
    label: "Sell",
    items: [
      { label: "Orders", section: "orders", icon: ClipboardList },
      { label: "Customers", section: "customers", icon: Users },
      { label: "Enquiries", section: "enquiries", icon: MessageSquare },
      { label: "Discounts", section: "discounts", icon: TicketPercent },
    ],
  },
  {
    label: "Catalogue",
    items: [
      { label: "Products", section: "products", icon: Package },
      { label: "Deals", section: "deals", icon: BadgePercent },
      { label: "Inventory", section: "inventory", icon: Boxes },
      { label: "Categories", section: "categories", icon: Tags },
    ],
  },
  {
    label: "Insights",
    items: [
      { label: "Reports", section: "reports", icon: ChartColumn },
      { label: "Activity log", section: "audit", icon: History },
    ],
  },
  {
    label: "Settings",
    items: [
      { label: "Storefront", section: "storefront", icon: Store },
      { label: "Delivery and hours", section: "delivery", icon: Truck },
      { label: "Staff", section: "staff", icon: UserCog },
    ],
  },
];

export const sectionHref = (section: string) =>
  section ? `/admin/${section}` : "/admin";
