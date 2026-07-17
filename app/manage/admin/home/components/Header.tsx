"use client";

import { Search, ChevronDown, BadgeCheck, VerifiedIcon, Verified, Loader2 } from "lucide-react";
import Image from "next/image";
import { useEffect, useState } from "react";
import { getMe } from "@/lib/api/admin-api";
import { useRouter } from "next/navigation";

export default function Header() {
  const [user, setUser] = useState<any>(null);
  const router = useRouter();

  useEffect(() => {
    getMe()
      .then((data) => {
        if (data.success && data.user) {
          setUser(data.user);
        }
      })
      .catch((err) => {
        console.error("Failed to load user profile", err);
        // Redirect to login page if unauthenticated
        router.push("/manage/admin");
      });
  }, [router]);

  const displayName = user?.full_name || user?.username || "Admin User";
  const displayEmail = user?.email_id || user?.phone;
  const avatarUrl = user?.profile_picture_url || "/wallpaper/3.jpg";

  return (
    <header className="h-[72px] bg-black/90 backdrop-blur-sm border-b-[3px] border-white/5 flex items-center justify-between px-8 sticky top-0 z-50 shrink-0">

      {/* Left side: Logo */}
      <div className="flex items-center">
        <Image
          src="/logo/wordmark.png"
          alt="Nook Logo"
          width={80}
          height={24}
          className="h-6 w-auto object-contain brightness-0 invert"
          priority
        />
      </div>

      {/* Middle: Search */}
      <div className="flex-1 max-w-[480px] mx-8">
        <div className="relative flex items-center">
          <Search className="absolute left-4 w-4 h-4 text-[#444]" />
          <input
            type="text"
            placeholder="Search keyword here.."
            className="w-full bg-[#111111] text-white placeholder:text-[#444] text-[13px] rounded-full py-2.5 pl-11 pr-4 outline-none border border-transparent focus:border-[#222] transition-colors"
          />
        </div>
      </div>

      {/* Right side: User Profile */}
      <div className="flex items-center gap-3 cursor-pointer hover:opacity-80 transition-opacity">
        <div className="w-9 h-9 rounded-full overflow-hidden bg-[#000]">
          <Image
            src={avatarUrl}
            alt={displayName}
            width={36}
            height={36}
            className="w-full h-full object-cover"
          />
        </div>
        <div className="flex flex-col">
          <div className="flex items-center gap-1.5 mb-1">
            <span className="text-white text-sm font-semibold leading-none">{displayName}</span>
            {user?.role === 'superadmin' && (
              <Verified className="w-4 h-4 text-black" fill="#fff" />
            )}
          </div>
          {user ? (
            <span className="text-[#fff]/70 text-[10px] font-semibold leading-none">{displayEmail}</span>
          ) : (
            <Loader2 className="w-3.5 h-3.5 text-[#fff]/70 animate-spin mt-1" />
          )}
        </div>
        {/* <ChevronDown className="w-4 h-4 text-[#fff] ml-2 stroke-[3]" /> */}
      </div>

    </header>
  );
}
