"use client";

import Image from "next/image";
import { useState } from "react";
import { Lock, Mail, ChevronRight, User, Cat, AlertCircle, Loader2, LockKeyhole } from "lucide-react";
import { loginStaff } from "@/lib/api/admin-api";
import { useRouter } from "next/navigation";

export default function AdminWelcomePage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!username || !password) {
      setError("Please enter both username and password.");
      return;
    }

    setLoading(true);
    try {
      await loginStaff({ username, password });
      router.push("/manage/admin/home");
    } catch (err: any) {
      setError(err.message || "Failed to login. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center text-white font-sans overflow-hidden relative">
      {/* Background Image */}
      <Image
        src="/wallpaper/2.jpg"
        alt="Virtual Space"
        fill
        className="object-cover blur-sm brightness-75 -z-10 scale-105"
        priority
        quality={100}
      />

      {/* Login Form Container */}
      <div className="w-full max-w-md flex flex-col justify-center px-8 sm:px-12 py-12 relative z-10 bg-black/40 backdrop-blur-sm rounded-3xl border border-white/10 shadow-2xl">
        {/* Top Logo */}
        <div className="flex justify-center mb-10">
          <Image
            src="/logo/wordmark.png"
            alt="Nook Logo"
            width={120}
            height={36}
            className="h-6 w-auto object-contain brightness-0 invert opacity-100"
            priority
          />
        </div>

        {/* Form */}
        <div className="flex flex-col w-full">
          <h1 className="text-3xl font-semibold mb-8 tracking-tight text-center">Sign In</h1>

          <form className="flex flex-col gap-6" onSubmit={handleLogin}>
            {error && (
              <div className="flex items-center gap-2 p-3 bg-teal-950 text-white rounded-lg text-sm">
                <AlertCircle className="w-4 h-4" />
                <span>{error}</span>
              </div>
            )}

            {/* Username Field */}
            <div className="flex flex-col gap-2">
              <label className="text-xs font-semibold text-gray-300">User Name</label>
              <div className="flex items-center bg-black/40 border-2 border-white/10 rounded-full px-4 py-3 shadow-inner transition-colors focus-within:border-white/50">
                <User className="w-5 h-5 text-white/80" />
                <div className="h-5 w-px bg-white/30 mx-3"></div>
                <input
                  type="text"
                  placeholder="Username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  disabled={loading}
                  className="flex-1 bg-transparent border-none font-semibold outline-none text-white placeholder:text-gray-500 text-sm disabled:opacity-50"
                />
              </div>
            </div>

            {/* Password Field */}
            <div className="flex flex-col gap-2">
              <label className="text-xs font-semibold text-gray-300">Password</label>
              <div className="flex items-center bg-black/40 border-2 border-white/10 rounded-full px-4 py-3 shadow-inner transition-colors focus-within:border-white/50">
                <LockKeyhole className="w-5 h-5 text-white/80" />
                <div className="h-5 w-px bg-white/30 mx-3"></div>
                <input
                  type="password"
                  placeholder="Enter Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={loading}
                  className="flex-1 bg-transparent border-none font-semibold outline-none text-white placeholder:text-gray-500 text-sm [&::-ms-reveal]:hidden [&::-webkit-reveal]:hidden disabled:opacity-50"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex justify-center items-center gap-2 w-full bg-white hover:bg-gray-200 text-black font-bold cursor-pointer rounded-full py-3.5 mt-4 transition-colors text-sm tracking-wide disabled:opacity-70 disabled:cursor-not-allowed shadow-lg"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              {loading ? "SIGNING IN..." : "SIGN IN"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
