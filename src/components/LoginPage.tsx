import React, { useState } from "react";
import { ShieldAlert, Lock, User, Eye, EyeOff, ArrowLeft } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface LoginPageProps {
  onLogin: (user: any) => void;
}

export default function LoginPage({ onLogin }: LoginPageProps) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [systemConfig, setSystemConfig] = useState<any>(null);

  React.useEffect(() => {
    fetch("/api/config")
      .then(res => res.json())
      .then(data => setSystemConfig(data))
      .catch(err => console.error("Config fetch error:", err));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      const response = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });

      const data = await response.json();

      if (data.success) {
        onLogin(data.user);
      } else {
        setError(data.message || "فشل تسجيل الدخول");
      }
    } catch (err) {
      setError("حدث خطأ في الاتصال بالسيرفر");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-bg-app flex items-center justify-center p-6 relative overflow-hidden font-sans" dir="rtl">
      {/* Background Decor */}
      <div className="absolute inset-0 z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary-main/10 blur-[120px] rounded-full" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-600/10 blur-[120px] rounded-full" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md relative z-10"
      >
        <div className="bg-bg-panel backdrop-blur-2xl border border-border-app rounded-[2.5rem] p-10 shadow-2xl">
          <div className="flex flex-col items-center text-center mb-10">
            <div className="w-20 h-20 bg-primary-main rounded-3xl flex items-center justify-center shadow-2xl shadow-primary-glow mb-6 group transition-transform hover:scale-110 overflow-hidden">
              {systemConfig?.logo ? (
                <img src={systemConfig.logo} alt="Logo" className="w-full h-full object-cover" />
              ) : (
                <ShieldAlert className="text-white w-10 h-10 group-hover:animate-pulse" />
              )}
            </div>
            <h1 className="text-3xl font-black tracking-tight text-text-app mb-2">{systemConfig?.title || "درع مكافحة المخدرات"}</h1>
            <p className="text-[10px] uppercase tracking-[0.4em] text-primary-main font-bold mb-4">{systemConfig?.subtitle || "Anti-Drug Shield v2.0"}</p>
            <div className="h-px w-20 bg-border-app" />
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <label className="block text-[11px] font-black text-text-dim uppercase tracking-widest pr-1">إسم المستخدم</label>
              <div className="relative group">
                <User className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-text-dim transition-colors group-focus-within:text-primary-main" />
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="أدخل إسم المستخدم..."
                  className="w-full h-14 bg-bg-app border border-border-app rounded-2xl pr-12 pl-4 text-sm text-text-app focus:border-primary-main outline-none transition-all shadow-inner"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-[11px] font-black text-text-dim uppercase tracking-widest pr-1">كلمة المرور</label>
              <div className="relative group">
                <Lock className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-text-dim transition-colors group-focus-within:text-primary-main" />
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full h-14 bg-bg-app border border-border-app rounded-2xl pr-12 pl-12 text-sm text-text-app focus:border-primary-main outline-none transition-all shadow-inner"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-text-dim hover:text-text-app transition-colors"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            <AnimatePresence>
              {error && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="bg-red-500/10 border border-red-500/20 text-red-500 text-xs py-3 px-4 rounded-xl font-bold flex items-center gap-3"
                >
                  <div className="w-1.5 h-1.5 bg-red-500 rounded-full animate-pulse" />
                  {error}
                </motion.div>
              )}
            </AnimatePresence>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full h-14 bg-primary-main hover:opacity-90 disabled:bg-bg-panel disabled:cursor-not-allowed text-white font-black rounded-2xl transition-all shadow-xl shadow-primary-glow flex items-center justify-center gap-3 active:scale-[0.98]"
            >
              {isLoading ? (
                <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <span>ولوج للمنظومة</span>
                  <ArrowLeft className="w-5 h-5" />
                </>
              )}
            </button>
          </form>

          <div className="mt-8 text-center">
            <p className="text-[10px] text-text-dim font-medium">نظام محمي بروتوكول AES-256 وتشفير طرف إلى طرف</p>
            <p className="text-[9px] text-text-dim mt-2">© إدارة مكافحة المخدرات - السجل الوطني المركزي</p>
          </div>
        </div>

        <div className="mt-6 flex justify-center gap-8">
            <div className="flex items-center gap-2 text-slate-500">
                <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-[10px] font-bold uppercase tracking-widest">Server Secure</span>
            </div>
            <div className="flex items-center gap-2 text-slate-500">
                <div className="w-2 h-2 rounded-full bg-blue-500" />
                <span className="text-[10px] font-bold uppercase tracking-widest">V2.4 Stable</span>
            </div>
        </div>
      </motion.div>
    </div>
  );
}
