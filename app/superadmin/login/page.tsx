"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Lock, AlertCircle, ShieldCheck } from "lucide-react";

export default function SuperAdminLogin() {
  const [pin, setPin] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  useEffect(() => {
    // If already has session, try to go to dashboard
    const session = localStorage.getItem("aot_admin_session");
    const expiresAt = Number(localStorage.getItem("aot_admin_session_expires_at") || "0");
    if (session === "active" && expiresAt > Date.now()) {
      router.replace("/superadmin");
    }
  }, [router]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/admin/verify-pin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pin }),
      });

      const data = await res.json();

      if (data.success) {
        // Set local session
        localStorage.setItem("aot_admin_session", "active");
        localStorage.setItem("aot_admin_session_expires_at", String(Date.now() + 24 * 60 * 60 * 1000)); // 24 hours
        
        // Use window.location for hard refresh to clear any stale states
        window.location.href = "/superadmin";
      } else {
        setError(data.message || "Invalid PIN. Please try again.");
        setPin("");
      }
    } catch {
      setError("An error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="font-kanit admin-theme min-h-screen bg-[#002D52] flex items-center justify-center p-6 antialiased overflow-hidden">
      
      {/* Background Decor */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-[10%] -right-[5%] w-[40%] h-[40%] bg-white/[0.03] rounded-full blur-[120px]"></div>
        <div className="absolute -bottom-[10%] -left-[5%] w-[40%] h-[40%] bg-[#D4AF37]/[0.05] rounded-full blur-[120px]"></div>
      </div>

      <div className="w-full max-w-[440px] relative z-10 animate-in fade-in zoom-in-95 duration-700">
        <div className="bg-white rounded-[2rem] p-8 md:p-12 shadow-[0_40px_100px_rgba(0,0,0,0.3)] border border-white/10 relative overflow-hidden text-[16px]">
          
          <div className="absolute top-0 left-0 w-full h-1.5 bg-[#D4AF37]"></div>

          <div className="flex flex-col items-center mb-10">
            <div className="w-16 h-16 bg-[#002D52] rounded-2xl flex items-center justify-center mb-6 shadow-xl shadow-[#002D52]/20 group">
              <Lock className="w-8 h-8 text-white transition-transform group-hover:scale-110" />
            </div>
            <h1 className="text-2xl font-bold text-[#002D52] uppercase tracking-[0.2em] mb-2">AOT Admin</h1>
            <p className="text-slate-400 font-medium text-xs uppercase tracking-[0.3em]">Access Management Panel</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-6">
            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400 ml-4">Superadmin PIN</label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-6 flex items-center text-slate-300 group-focus-within:text-[#002D52] transition-colors">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <input
                  type="password"
                  value={pin}
                  onChange={(e) => setPin(e.target.value.replace(/[^0-9]/g, ""))}
                  placeholder="••••••"
                  className="w-full h-16 bg-slate-50 border-none rounded-2xl pl-16 pr-6 font-mono text-2xl tracking-[0.5em] focus:ring-4 focus:ring-[#002D52]/5 transition-all"
                  maxLength={6}
                  required
                />
              </div>
            </div>

            {error && (
              <div className="flex items-center gap-3 p-4 bg-red-50 text-red-500 rounded-xl animate-shake">
                <AlertCircle className="w-5 h-5 shrink-0" />
                <p className="text-xs font-bold leading-tight">{error}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className={`w-full h-16 rounded-2xl font-black text-xs uppercase tracking-[0.4em] transition-all relative overflow-hidden group ${
                loading ? "bg-white/10 text-white/40 cursor-wait" : "bg-white text-[#002D52] hover:bg-[#D4AF37] hover:shadow-[#D4AF37]/30 active:scale-[0.98]"
              }`}
              style={{ border: loading ? 'none' : '2px solid #002D52' }}
            >
              {loading ? (
                <div className="flex items-center justify-center gap-3">
                  <div className="w-4 h-4 border-2 border-[#002D52]/10 border-t-white rounded-full animate-spin"></div>
                  <span className="opacity-60">Authenticating...</span>
                </div>
              ) : (
                "Authorize Access"
              )}
            </button>
          </form>

          <p className="mt-10 text-center text-[10px] font-bold text-slate-300 uppercase tracking-[0.2em] leading-relaxed">
            Secured Enterprise Management<br/>
            Asian Overseas Trading
          </p>
        </div>
      </div>
    </div>
  );
}
