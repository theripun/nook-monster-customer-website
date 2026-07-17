"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { logoutAll } from "@/lib/api/admin-api";
import {
  Home,
  Users,
  Package,
  FileText,
  BarChart3,
  Tag,
  Settings,
  HelpCircle,
  LogOut,
  Briefcase,
  ArrowRightLeft,
  History,
  ShieldAlert,
  Gamepad2,
  Contact,
  RotateCcw,
  MessageSquare,
  Headphones,
} from "lucide-react";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { icon: Home, href: "/manage/admin/home", label: "Dashboard" },
  { icon: FileText, href: "/manage/admin/home/orders", label: "Orders" },
  { icon: RotateCcw, href: "/manage/admin/home/returns", label: "Returns" },
  { icon: MessageSquare, href: "/manage/admin/home/feedbacks", label: "Feedbacks" },
  { icon: Headphones, href: "/manage/admin/home/customer-support", label: "Customer Support" },
  { icon: Package, href: "/manage/admin/home/products", label: "Products" },
  { icon: Briefcase, href: "/manage/admin/home/partners", label: "Partners" },
  { icon: Users, href: "/manage/admin/home/customers", label: "Customers" },
  { icon: ArrowRightLeft, href: "/manage/admin/home/settlements", label: "Settlements" },
  { icon: History, href: "/manage/admin/home/ledger-history", label: "Ledger History" },
  { icon: ShieldAlert, href: "/manage/admin/home/super-admin", label: "Super Admin Settings" },
  { icon: Gamepad2, href: "/manage/admin/home/game", label: "Arcade" },
];

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = async () => {
    try {
      await logoutAll();
      router.push('/manage/admin');
    } catch (error) {
      console.error("Failed to logout:", error);
      router.push('/manage/admin');
    }
  };

  return (
    <aside className="w-[80px] h-screen bg-black border-r-[3px] border-white/5 flex flex-col items-center py-6 sticky top-0 shrink-0 overflow-visible">

      {/* <div className="text-[#555] text-[11px] font-medium tracking-wide mb-4 w-full text-center">
        Menu
      </div> */}

      {/* Nav Links */}
      <nav className="flex flex-col items-center gap-3 flex-1 w-full">
        {NAV_ITEMS.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              aria-label={item.label}
              className={cn(
                "w-10 h-10 rounded-full flex items-center justify-center transition-all duration-200 group relative",
                isActive
                  ? "bg-white text-black shadow-[0_0_15px_rgba(255,255,255,0.3)]"
                  : "text-[#666] hover:text-white hover:bg-[#1a1a1a]"
              )}
            >
              <Icon className="w-[20px] h-[20px] stroke-[2.5]" />
              {item.href !== "/manage/admin/home" && (
                <span className="pointer-events-none absolute left-full top-1/2 z-50 ml-3 -translate-y-1/2 whitespace-nowrap rounded-none border-2 border-white/10 bg-[#111]/95 px-3 py-1.5 text-[11px] font-medium text-white/90 shadow-[0_8px_24px_rgba(0,0,0,0.35)] backdrop-blur-sm opacity-0 translate-x-1 transition-all duration-150 group-hover:opacity-100 group-hover:translate-x-0 group-focus-within:opacity-100 group-focus-within:translate-x-0">
                  {item.label}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Bottom Links */}
      <div className="flex flex-col items-center gap-3 mt-auto w-full pt-4">
        <Link
          href="/manage/admin/home/phone-book"
          aria-label="Phone Book"
          className={cn(
            "w-10 h-10 rounded-full flex items-center justify-center transition-all duration-200 group relative",
            pathname === "/manage/admin/home/phone-book"
              ? "bg-white text-black shadow-[0_0_15px_rgba(255,255,255,0.3)]"
              : "text-[#666] hover:text-white hover:bg-[#1a1a1a]"
          )}
        >
          <Contact className="w-[20px] h-[20px] stroke-[2.5]" />
          <span className="pointer-events-none absolute left-full top-1/2 z-50 ml-3 -translate-y-1/2 whitespace-nowrap rounded-full border border-white/10 bg-[#111]/95 px-3 py-1.5 text-[11px] font-medium text-white/90 shadow-[0_8px_24px_rgba(0,0,0,0.35)] backdrop-blur-sm opacity-0 translate-x-1 transition-all duration-150 group-hover:opacity-100 group-hover:translate-x-0 group-focus-within:opacity-100 group-focus-within:translate-x-0">
            Phone Book
          </span>
        </Link>
        <button
          onClick={handleLogout}
          aria-label="Logout"
          className="group relative w-10 h-10 cursor-pointer rounded-full flex items-center justify-center text-[#666] hover:text-[#ff4d4f] hover:bg-[#ff4d4f]/10 transition-colors"
        >
          <LogOut className="w-[20px] h-[20px] stroke-[2.5] translate-x-0.5" />
          <span className="pointer-events-none absolute left-full top-1/2 z-50 ml-3 -translate-y-1/2 whitespace-nowrap rounded-full border border-white/10 bg-[#111]/95 px-3 py-1.5 text-[11px] font-medium text-white/90 shadow-[0_8px_24px_rgba(0,0,0,0.35)] backdrop-blur-sm opacity-0 translate-x-1 transition-all duration-150 group-hover:opacity-100 group-hover:translate-x-0 group-focus-within:opacity-100 group-focus-within:translate-x-0">
            Logout
          </span>
        </button>
      </div>
    </aside>
  );
}
