import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { Loader2, AlertCircle } from "lucide-react";

export default function LoginPage() {
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    try {
      setLoading(true);
      await login(email, password);
    } catch (err) {
      setError(err.response?.data?.message || "Invalid credentials. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center bg-zinc-950 text-white selection:bg-purple-500/30 p-4">
      
      {/* ─── TWO-COLUMN CARD LAYOUT ─── */}
      <div className="relative w-full max-w-6xl h-[80vh] min-h-[600px] flex flex-col md:flex-row rounded-3xl bg-zinc-900 shadow-2xl shadow-black/50 border border-zinc-800 overflow-hidden z-10">
        
        {/* ─── COLUMN 1: BRANDING PANEL (LEFT) ─── */}
        <div className="relative w-full md:w-2/5 p-10 md:p-12 bg-zinc-950 border-r border-zinc-800 flex flex-col justify-between hidden md:flex overflow-hidden">
          
          {/* Ambient Purplish Glow Effect */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div className="absolute -top-1/4 -left-1/4 w-[150%] h-[150%] bg-gradient-to-br from-blue-600/20 via-purple-600/10 to-transparent rounded-full blur-3xl"></div>
          </div>

          {/* Logo Text at Top Left */}
          <div className="animate-in slide-in-from-left fade-in duration-700 relative z-10">
            <h1 className="text-4xl font-black tracking-tighter text-white mb-1 italic">SAPS</h1>
            <p className="text-zinc-500 text-xs font-bold uppercase tracking-[0.2em] italic">Student Academics & <br />Placement System</p>
          </div>

          {/* SAPS Specific Copy at Bottom Left */}
          <div className="animate-in slide-in-from-bottom-4 fade-in duration-700 delay-300 relative z-10">
            <p className="text-sm font-semibold text-purple-400 mb-3 tracking-wide uppercase">Your Academic Edge</p>
            <h2 className="text-3xl lg:text-4xl font-bold text-white leading-[1.2] mb-4">
              Master your academics. <br />
              <span className="bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                
              </span>
            </h2>
            <p className="text-zinc-400 text-sm leading-relaxed pr-6">
           
            </p>
          </div>
        </div>

        {/* ─── COLUMN 2: FORM PANEL (RIGHT) ─── */}
        <div className="w-full md:w-3/5 p-8 md:p-16 flex flex-col justify-center bg-zinc-900 text-white relative">
          
          <div className="max-w-md w-full mx-auto">
            
            {/* Header Area */}
            <div className="mb-10 animate-in slide-in-from-bottom-4 fade-in duration-700 delay-150">
              {/* Mobile Branding (Visible only on small screens) */}
              <div className="md:hidden mb-6">
                <h1 className="text-3xl font-black italic bg-gradient-to-r from-blue-500 to-purple-500 bg-clip-text text-transparent tracking-tighter">SAPS</h1>
              </div>
              <h1 className="text-[2rem] font-bold tracking-tight text-white mb-3">Welcome Back</h1>
              <p className="text-zinc-400 text-sm leading-relaxed pr-4">
                Sign in to your student dashboard to continue tracking your academic progress and placement readiness.
              </p>
            </div>

            {/* Error Message */}
            {error && (
              <div className="bg-red-500/10 border-l-4 border-red-500 text-red-400 text-sm p-4 rounded-r-xl flex items-start gap-3 animate-in shake mb-8">
                <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                <p>{error}</p>
              </div>
            )}

            {/* Form */}
            <form
              onSubmit={handleLogin}
              className="space-y-6 animate-in zoom-in-[0.98] fade-in duration-500 delay-300"
            >
              {/* Email Input */}
              <div>
                <label className="block text-[13px] font-bold text-zinc-300 mb-2">
                  Email Address
                </label>
                <input
                  type="email"
                  placeholder="student@university.edu"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full py-3.5 px-4 rounded-xl bg-zinc-950 border border-zinc-800 text-white placeholder:text-zinc-600 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-all shadow-inner"
                  required
                />
              </div>

              {/* Password Input */}
              <div>
                <label className="block text-[13px] font-bold text-zinc-300 mb-2">
                  Password
                </label>
                <input
                  type="password"
                  placeholder="••••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full py-3.5 px-4 rounded-xl bg-zinc-950 border border-zinc-800 text-white placeholder:text-zinc-600 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-all shadow-inner"
                  required
                />
              </div>

              {/* Submit Button with Purple Gradient */}
              <button
                type="submit"
                disabled={loading}
                className="w-full relative group overflow-hidden rounded-xl mt-8 shadow-lg shadow-purple-900/20"
              >
                <div className="relative flex items-center justify-center gap-2 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white py-3.5 px-6 rounded-xl font-medium transition-all hover:scale-[0.99] active:scale-[0.97] disabled:opacity-70 disabled:hover:scale-100 disabled:cursor-not-allowed border border-white/10">
                  {loading ? (
                    <><Loader2 className="w-5 h-5 animate-spin" /> Authenticating...</>
                  ) : (
                    "Sign In to Dashboard"
                  )}
                </div>
              </button>
            </form>

            {/* Footer Link */}
            <p className="text-center text-[13px] text-zinc-500 mt-10 animate-in fade-in duration-700 delay-500">
              New to SAPS?{" "}
              <Link 
                to="/register" 
                className="text-purple-400 font-semibold hover:text-purple-300 hover:underline transition-colors"
              >
                Create an account
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}