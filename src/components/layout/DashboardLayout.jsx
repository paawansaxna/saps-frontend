import React from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

import { 
  LayoutDashboard, 
  BookOpen, 
  Code2, 
  Cpu, 
  BarChart3, 
  LogOut,
  UserCircle,
  Zap // Added for the new logo design
} from "lucide-react";

export default function DashboardLayout({ children }) {
  const { user, logout } = useAuth();
  const location = useLocation();

  // Define navigation based on user role
  const navigation = {
    student: [
      { name: "Dashboard", href: "/student", icon: LayoutDashboard },
      { name: "Study Plans", href: "/study-plans", icon: BookOpen },
      { name: "Skills", href: "/skills", icon: Cpu },
      { name: "Projects", href: "/projects", icon: Code2 },
      { name: "Analytics", href: "/analytics", icon: BarChart3 },
    ],
    faculty: [
      { name: "Dashboard", href: "/faculty/dashboard", icon: LayoutDashboard },
    ],
    placement: [
      { name: "Dashboard", href: "/placement/dashboard", icon: LayoutDashboard },
    ]
  };

  const roleLinks = navigation[user?.role] || [];

  return (
    <div className="flex min-h-screen bg-zinc-950 text-zinc-100 font-sans selection:bg-blue-500/30">
      
      {/* Sidebar Panel */}
      <aside className="fixed left-0 top-0 h-full w-64 bg-[#131316] border-r border-zinc-800/60 z-40 flex flex-col transition-all duration-300">
        
        {/* Brand / Logo Area */}
        <div className="h-20 flex items-center px-6 border-b border-zinc-800/60">
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-9 h-9 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-900/20 group-hover:shadow-blue-900/40 transition-all duration-300">
              <Zap className="w-5 h-5 text-white fill-white/20" />
            </div>
            <h2 className="text-xl font-bold tracking-wide text-zinc-100 group-hover:text-white transition-colors">
              SAPS<span className="text-blue-500">.</span>
            </h2>
          </Link>
        </div>

        {/* User Profile Card */}
        <div className="p-4">
          <div className="flex items-center gap-3 p-3 rounded-2xl bg-zinc-900 border border-zinc-800/80 shadow-sm">
            <div className="relative">
              <UserCircle className="w-10 h-10 text-zinc-400" />
              {/* Online Status Dot */}
              <div className="absolute bottom-0.5 right-0.5 w-2.5 h-2.5 bg-emerald-500 border-2 border-zinc-900 rounded-full"></div>
            </div>
            <div className="overflow-hidden flex-1">
              <p className="text-sm font-semibold text-zinc-100 truncate">{user?.name || "User"}</p>
              <p className="text-[10px] font-medium text-zinc-500 uppercase tracking-wider">{user?.role || "Role"}</p>
            </div>
          </div>
        </div>

        {/* Navigation Menu */}
        <div className="flex-1 overflow-y-auto py-2 px-3">
          <p className="px-3 mb-2 text-[11px] font-semibold text-zinc-500 uppercase tracking-wider">Main Menu</p>
          <nav className="space-y-1">
            {roleLinks.map((item) => {
              const isActive = location.pathname === item.href;
              return (
                <Link
                  key={item.name}
                  to={item.href}
                  className={`group relative flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                    isActive 
                      ? "bg-blue-600/10 text-blue-400" 
                      : "text-zinc-400 hover:bg-zinc-900 hover:text-zinc-200"
                  }`}
                >
                  {/* Glowing Active Indicator */}
                  {isActive && (
                    <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-5 bg-blue-500 rounded-r-full shadow-[0_0_8px_rgba(59,130,246,0.6)]" />
                  )}
                  <item.icon className={`w-5 h-5 transition-colors ${isActive ? "text-blue-500" : "text-zinc-500 group-hover:text-zinc-300"}`} />
                  {item.name}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Bottom Actions */}
        <div className="p-4 border-t border-zinc-800/60">
          <button
            onClick={logout}
            className="flex items-center gap-3 w-full px-4 py-3 rounded-xl text-sm font-medium text-zinc-400 hover:text-red-400 hover:bg-red-500/10 transition-all duration-200 group"
          >
            <LogOut className="w-5 h-5 group-hover:-translate-x-1 transition-transform duration-200" />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 ml-64 flex flex-col min-h-screen">
        {/* Top Header */}
        <header className="flex justify-end items-center px-8 py-5 bg-zinc-950/80 backdrop-blur-md sticky top-0 z-30 border-b border-zinc-800/60">
          <div className="flex items-center gap-4">
            {/* Added a clean date pill to fill the empty header space */}
            <div className="text-xs font-semibold tracking-wider text-zinc-500 uppercase bg-zinc-900 px-3 py-1.5 rounded-full border border-zinc-800">
              {new Date().toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="p-8 flex-1 animate-in fade-in duration-500">
          {children}
        </main>
      </div>
    </div>
  );
}