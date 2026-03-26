import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../../api";
import { Loader2, AlertCircle, ArrowRight, CheckCircle2 } from "lucide-react";

export default function RegisterPage() {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("student"); // Re-added Role
  const [semester, setSemester] = useState("");
  const [branch, setBranch] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");
    
    try {
      setLoading(true);
      await api.post("/auth/register", {
        name,
        email,
        password,
        role,
        semester: role === "student" ? semester : undefined, // Only send if student
        branch: role === "student" ? branch : undefined     // Only send if student
      });

      setShowSuccessModal(true);
      setTimeout(() => {
        navigate("/login");
      }, 4000);

    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || "Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center bg-zinc-950 text-white selection:bg-purple-500/30 p-4">
      
      {/* ─── SUCCESS MODAL ─── */}
      {showSuccessModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-in fade-in duration-300">
          <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-8 max-w-sm w-full shadow-2xl animate-in zoom-in-95 duration-300 text-center relative overflow-hidden">
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-32 bg-emerald-500/20 rounded-full blur-3xl"></div>
            
            <div className="relative">
              <div className="w-20 h-20 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center mx-auto mb-6">
                <CheckCircle2 className="w-10 h-10 text-emerald-500" />
              </div>
              <h3 className="text-2xl font-bold text-white mb-3">Account Created!</h3>
              <p className="text-sm text-zinc-400 mb-8 leading-relaxed">
                Your <span className="text-emerald-400 font-bold uppercase">{role}</span> profile is ready. You can now log in to the system.
              </p>
              <button
                onClick={() => navigate("/login")}
                className="w-full px-4 py-4 rounded-xl text-sm font-bold bg-emerald-600 hover:bg-emerald-500 text-white transition-all shadow-[0_0_20px_rgba(16,185,129,0.3)] flex items-center justify-center gap-2 group"
              >
                Proceed to Login
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ─── TWO-COLUMN CARD LAYOUT ─── */}
      <div className="relative w-full max-w-6xl h-[85vh] min-h-[700px] flex flex-col md:flex-row rounded-3xl bg-zinc-900 shadow-2xl shadow-black/50 border border-zinc-800 overflow-hidden z-10">
        
        {/* LEFT PANEL */}
        <div className="relative w-full md:w-2/5 p-10 md:p-12 bg-zinc-950 border-r border-zinc-800 flex flex-col justify-between hidden md:flex overflow-hidden">
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div className="absolute -top-1/4 -left-1/4 w-[150%] h-[150%] bg-gradient-to-br from-purple-600/20 via-blue-600/10 to-transparent rounded-full blur-3xl"></div>
          </div>

          <div className="animate-in slide-in-from-left fade-in duration-700 relative z-10">
            <h1 className="text-4xl font-black tracking-tighter text-white mb-1 italic">SAPS</h1>
            <p className="text-zinc-500 text-xs font-bold uppercase tracking-[0.2em]">Management System</p>
          </div>

          <div className="animate-in slide-in-from-bottom-4 fade-in duration-700 delay-300 relative z-10">
            <p className="text-sm font-semibold text-purple-400 mb-3 tracking-wide uppercase">Join the Ecosystem</p>
            <h2 className="text-3xl lg:text-4xl font-bold text-white leading-[1.2] mb-4">
              Streamlining Campus <br />
              <span className="bg-gradient-to-r from-purple-400 to-blue-400 bg-clip-text text-transparent">
                Intelligence.
              </span>
            </h2>
            <p className="text-zinc-400 text-sm leading-relaxed pr-6">
              A unified hub for students, faculty, and placement officers to collaborate on academic success and career placements.
            </p>
          </div>
        </div>

        {/* RIGHT PANEL (FORM) */}
        <div className="w-full md:w-3/5 p-8 md:p-12 flex flex-col justify-center bg-zinc-900 text-white relative overflow-y-auto">
          <div className="max-w-md w-full mx-auto py-8">
            <div className="mb-8 animate-in slide-in-from-bottom-4 fade-in duration-700 delay-150">
              <h1 className="text-[2rem] font-bold tracking-tight text-white mb-2">Create Account</h1>
              <p className="text-zinc-400 text-sm">Select your role and fill in your details.</p>
            </div>

            {error && (
              <div className="bg-red-500/10 border-l-4 border-red-500 text-red-400 text-sm p-4 rounded-r-xl flex items-start gap-3 animate-in shake mb-6">
                <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                <p>{error}</p>
              </div>
            )}

            <form onSubmit={handleRegister} className="space-y-4 animate-in zoom-in-[0.98] fade-in duration-500 delay-300">
              
              <div className="grid grid-cols-1 gap-4">
                
                {/* ROLE SELECTOR (FIXED & RESTORED) */}
                <div>
                  <label className="block text-[11px] font-bold text-purple-400 uppercase tracking-wider mb-1.5 ml-1">Account Role</label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    className="w-full py-3 px-4 rounded-xl bg-zinc-950 border border-zinc-800 text-white focus:outline-none focus:border-purple-500 transition-all appearance-none cursor-pointer"
                  >
                    <option value="student">Student</option>
                    <option value="faculty">Faculty Member</option>
                    <option value="placement">Placement Officer</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-zinc-400 uppercase tracking-wider mb-1.5 ml-1">Full Name</label>
                  <input
                    type="text"
                    placeholder="Enter your name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full py-3 px-4 rounded-xl bg-zinc-950 border border-zinc-800 text-white focus:outline-none focus:border-purple-500 transition-all"
                    required
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-zinc-400 uppercase tracking-wider mb-1.5 ml-1">Email Address</label>
                  <input
                    type="email"
                    placeholder="name@university.edu"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full py-3 px-4 rounded-xl bg-zinc-950 border border-zinc-800 text-white focus:outline-none focus:border-purple-500 transition-all"
                    required
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-zinc-400 uppercase tracking-wider mb-1.5 ml-1">Password</label>
                  <input
                    type="password"
                    placeholder="••••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full py-3 px-4 rounded-xl bg-zinc-950 border border-zinc-800 text-white focus:outline-none focus:border-purple-500 transition-all"
                    required
                  />
                </div>

                {/* Conditional Fields: Only show for Students */}
                {role === "student" && (
                  <div className="grid grid-cols-2 gap-4 animate-in slide-in-from-top-2 duration-300">
                    <div>
                      <label className="block text-[11px] font-bold text-zinc-400 uppercase tracking-wider mb-1.5 ml-1">Branch</label>
                      <select
                        value={branch}
                        onChange={(e) => setBranch(e.target.value)}
                        className="w-full py-3 px-4 rounded-xl bg-zinc-950 border border-zinc-800 text-white appearance-none focus:border-purple-500"
                        required
                      >
                        <option value="">Select</option>
                        {["CSE","IT","AI","ME","MT","IP","ECE","EE","Civil"].map(b => (
                          <option key={b} value={b}>{b}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-zinc-400 uppercase tracking-wider mb-1.5 ml-1">Semester</label>
                      <select
                        value={semester}
                        onChange={(e) => setSemester(e.target.value)}
                        className="w-full py-3 px-4 rounded-xl bg-zinc-950 border border-zinc-800 text-white appearance-none focus:border-purple-500"
                        required
                      >
                        <option value="">Select</option>
                        {[1,2,3,4,5,6,7,8].map(s => (
                          <option key={s} value={String(s)}>Semester {s}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                )}
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full relative group overflow-hidden rounded-xl mt-6 shadow-lg shadow-purple-900/20"
              >
                <div className="relative flex items-center justify-center gap-2 bg-gradient-to-r from-purple-600 to-blue-600 text-white py-3.5 px-6 rounded-xl font-semibold transition-all hover:scale-[0.99] active:scale-[0.97] disabled:opacity-70 border border-white/10">
                  {loading ? (
                    <><Loader2 className="w-5 h-5 animate-spin" /> Finalizing Profile...</>
                  ) : (
                    <>Complete Registration <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" /></>
                  )}
                </div>
              </button>
            </form>

            <p className="text-center text-[13px] text-zinc-500 mt-8">
              Already have an account?{" "}
              <Link to="/login" className="text-purple-400 font-semibold hover:underline">
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}