import { useEffect, useState } from "react";
import api from "../../api";
import DashboardLayout from "../../components/layout/DashboardLayout";
import {
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer
} from "recharts";
import { 
  Target, 
  CheckCircle2, 
  Cpu, 
  Trophy, 
  Loader2, 
  BarChart as BarChartIcon 
} from "lucide-react";

export default function AnalyticsPage() {
  const [data, setData] = useState(null);
  const [score, setScore] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchAnalytics = async () => {
    try {
      const [analyticsRes, scoreRes] = await Promise.all([
        api.get("/analytics/student"),
        api.get("/placement/score")
      ]);
      setData(analyticsRes.data.data);
      setScore(scoreRes.data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchAnalytics(); }, []);

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex h-[60vh] items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
        </div>
      </DashboardLayout>
    );
  }

  // ─── DATA PREPARATION ────────────────────────────────────────
  // ─── DATA PREPARATION ────────────────────────────────────────
  
  const totalTasks = data?.taskSummary?.total ?? data?.taskSummary?.totalTasks ?? 0;
  
  const completed = data?.taskSummary?.completedTasks ?? data?.taskSummary?.completed ?? 0;
  
  const missed = data?.taskSummary?.missedTasks ?? data?.taskSummary?.missed ?? 0;
  
  const pending = data?.taskSummary?.pendingTasks ?? data?.taskSummary?.pending ?? Math.max(0, totalTasks - completed - missed);

  // Formatting Overall Progress to 1 decimal place (e.g. 12.5%)
  const overallProgress = Number(data?.taskSummary?.overallProgress || 0).toFixed(1);
  const completionPercentage = totalTasks > 0 ? Math.round((completed / totalTasks) * 100) : 0;

  // Filter out 0 values so the SVG donut doesn't break
  const rawTaskData = [
    { name: "Completed", value: completed, color: "#10b981" }, // Emerald
    { name: "Pending", value: pending, color: "#3b82f6" },     // Blue
    { name: "Missed", value: missed, color: "#ef4444" },       // Red
  ];
  const validTaskData = rawTaskData.filter(item => item.value > 0);

  const scoreChartData = [
    { name: "Academic", score: score?.academicScore || 0, max: 40 },
    { name: "Skills", score: score?.skillScore || 0, max: 30 },
    { name: "Projects", score: score?.projectScore || 0, max: 30 },
  ];

  // ─── CUSTOM TOOLTIP ──────────────────────────────────────────
  const CustomPieTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-zinc-900/95 backdrop-blur-md border border-zinc-700/50 p-3 rounded-xl shadow-2xl flex items-center gap-3 z-50">
          <div className="w-3 h-3 rounded-full" style={{ backgroundColor: payload[0].payload.color }} />
          <p className="text-white font-medium">
            {payload[0].name}: <span className="font-bold">{payload[0].value}</span>
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <DashboardLayout>
      {/* ─── HEADER ────────────────────────────────────────────── */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white tracking-tight">Analytics Overview</h1>
        <p className="text-zinc-400 mt-2">Track your academic progress and placement readiness in real-time.</p>
      </div>

      {/* ─── STATS ROW ─────────────────────────────────────────── */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-white/[0.02] border border-white/[0.05] p-6 rounded-2xl hover:bg-white/[0.04] transition-colors">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-zinc-800/50 rounded-lg"><Target className="w-4 h-4 text-zinc-400" /></div>
            <p className="text-sm font-medium text-zinc-400">Total Tasks</p>
          </div>
          <p className="text-3xl font-bold text-white">{totalTasks}</p>
        </div>

        <div className="bg-white/[0.02] border border-white/[0.05] p-6 rounded-2xl hover:bg-white/[0.04] transition-colors relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/10 rounded-full blur-2xl -mr-10 -mt-10"></div>
          <div className="flex items-center gap-3 mb-2 relative">
            <div className="p-2 bg-emerald-500/10 rounded-lg"><CheckCircle2 className="w-4 h-4 text-emerald-500" /></div>
            <p className="text-sm font-medium text-zinc-400">Completed</p>
          </div>
          <p className="text-3xl font-bold text-emerald-400 relative">{completed}</p>
        </div>

        <div className="bg-white/[0.02] border border-white/[0.05] p-6 rounded-2xl hover:bg-white/[0.04] transition-colors relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-blue-500/10 rounded-full blur-2xl -mr-10 -mt-10"></div>
          <div className="flex items-center gap-3 mb-2 relative">
            <div className="p-2 bg-blue-500/10 rounded-lg"><Cpu className="w-4 h-4 text-blue-500" /></div>
            <p className="text-sm font-medium text-zinc-400">Skills Added</p>
          </div>
          <p className="text-3xl font-bold text-blue-400 relative">{data?.skillsCount || 0}</p>
        </div>

        <div className="bg-white/[0.02] border border-white/[0.05] p-6 rounded-2xl hover:bg-white/[0.04] transition-colors relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-purple-500/10 rounded-full blur-2xl -mr-10 -mt-10"></div>
          <div className="flex items-center gap-3 mb-2 relative">
            <div className="p-2 bg-purple-500/10 rounded-lg"><Trophy className="w-4 h-4 text-purple-500" /></div>
            <p className="text-sm font-medium text-zinc-400">Readiness Score</p>
          </div>
          <p className="text-3xl font-bold text-purple-400 relative">
            {score?.totalScore || 0}<span className="text-lg text-purple-400/50 font-medium">/100</span>
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">

        {/* ─── TASK COMPLETION (DONUT CHART) ────────────────────── */}
        <div className="bg-white/[0.02] border border-white/[0.05] p-6 rounded-2xl flex flex-col">
          <h2 className="text-lg font-semibold text-white mb-6 flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-500" /> Task Completion
          </h2>
          
          <div className="flex-1 flex flex-col h-64">
            {totalTasks === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center text-zinc-500">
                <BarChartIcon className="w-12 h-12 mb-3 opacity-20" />
                <p className="text-sm">No task data available.</p>
              </div>
            ) : (
              <>
                <div className="flex-1 relative min-h-0">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={validTaskData}
                        dataKey="value"
                        cx="50%"
                        cy="50%"
                        innerRadius={55} // Shrunk to prevent vertical clipping
                        outerRadius={75} // Shrunk to prevent vertical clipping
                        stroke="none"
                      >
                        {validTaskData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip content={<CustomPieTooltip />} />
                    </PieChart>
                  </ResponsiveContainer>

                  {/* Center Text for Donut - Perfectly aligned */}
                  <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                    <span className="text-2xl font-bold text-white">{completionPercentage}%</span>
                    <span className="text-[9px] text-zinc-500 uppercase tracking-widest mt-1">Completed</span>
                  </div>
                </div>

                {/* ─── CUSTOM NATIVE LEGEND ─── */}
                <div className="flex items-center justify-center gap-5 mt-2 pt-4 border-t border-zinc-800/50 shrink-0">
                  <div className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]"></div>
                    <span className="text-xs text-zinc-400 font-medium">Completed</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-full bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.5)]"></div>
                    <span className="text-xs text-zinc-400 font-medium">Pending</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-full bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.5)]"></div>
                    <span className="text-xs text-zinc-400 font-medium">Missed</span>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>

        {/* ─── PLACEMENT SCORE BREAKDOWN (NATIVE CSS BARS) ──────── */}
        <div className="bg-white/[0.02] border border-white/[0.05] p-6 rounded-2xl flex flex-col">
          <h2 className="text-lg font-semibold text-white mb-6 flex items-center gap-2">
            <Trophy className="w-5 h-5 text-blue-500" /> Score Breakdown
          </h2>
          
          <div className="flex flex-col justify-center flex-1 space-y-7 pt-2 px-2">
            {scoreChartData.map((item) => {
              const percentage = Math.min(100, Math.max(0, (item.score / item.max) * 100));
              
              return (
                <div key={item.name}>
                  <div className="flex justify-between items-end mb-2.5">
                    <span className="text-sm font-medium text-zinc-300">{item.name}</span>
                    <span className="text-base font-bold text-white">
                      {item.score} <span className="text-xs text-zinc-500 font-medium tracking-wide">/ {item.max} pts</span>
                    </span>
                  </div>
                  
                  {/* Background Track */}
                  <div className="w-full bg-zinc-800/80 rounded-full h-3.5 border border-zinc-700/50 shadow-inner overflow-hidden">
                    {/* Foreground Bar */}
                    <div
                      className="bg-blue-500 h-full rounded-full transition-all duration-1000 ease-out shadow-[0_0_12px_rgba(59,130,246,0.6)]"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* ─── OVERALL ACADEMIC PROGRESS BAR ───────────────────── */}
      <div className="bg-white/[0.02] border border-white/[0.05] p-8 rounded-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-purple-500/5 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none"></div>
        
        <div className="flex justify-between items-end mb-5 relative">
          <div>
            <h2 className="text-lg font-semibold text-white">Overall Academic Progress</h2>
            <p className="text-sm text-zinc-400 mt-1">Based on your completed study plan tasks.</p>
          </div>
          <span className="text-4xl font-bold bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
            {overallProgress}%
          </span>
        </div>
        
        <div className="w-full bg-zinc-900 rounded-full h-4 border border-zinc-800 relative shadow-inner overflow-hidden">
          <div
            className="bg-gradient-to-r from-blue-500 to-purple-500 h-full rounded-full transition-all duration-1000 ease-out shadow-[0_0_15px_rgba(139,92,246,0.5)] relative"
            style={{ width: `${overallProgress}%` }}
          >
            <div className="absolute top-0 left-0 right-0 h-1 bg-white/20 rounded-t-full"></div>
          </div>
        </div>
      </div>

    </DashboardLayout>
  );
}