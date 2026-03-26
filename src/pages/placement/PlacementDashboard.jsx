import { useEffect, useState } from "react";
import api from "../../api";
import { useAuth } from "../../context/AuthContext";
import {
  PieChart, Pie, Cell, Tooltip, Legend,
  ResponsiveContainer, BarChart, Bar,
  XAxis, YAxis, CartesianGrid
} from "recharts";
import { 
  Users, 
  TrendingUp, 
  ClipboardCheck, 
  LogOut,
  AlertTriangle,
  CheckCircle2,
  MinusCircle,
  Loader2
} from "lucide-react";

export default function PlacementDashboard() {
  const { logout, user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchDashboard = async () => {
    try {
      const res = await api.get("/analytics/placement");
      setData(res.data.data);
    } catch (err) {
      console.error("Failed to fetch placement analytics", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { 
    fetchDashboard(); 
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-zinc-950 text-white flex flex-col items-center justify-center">
        <Loader2 className="w-10 h-10 animate-spin text-blue-500 mb-4" />
        <p className="text-zinc-400 font-medium">Loading placement analytics...</p>
      </div>
    );
  }

  const rawPieData = [
    { name: "High (70+)", value: data?.readinessBreakdown?.high || 0, color: "#22c55e" },
    { name: "Medium (40-69)", value: data?.readinessBreakdown?.medium || 0, color: "#f59e0b" },
    { name: "Low (0-39)", value: data?.readinessBreakdown?.low || 0, color: "#ef4444" },
  ];
  const pieData = rawPieData.filter(d => d.value > 0);

  const barData = data?.topStudents?.map(s => ({
    name: s.name.split(" ")[0], 
    score: s.score,
  })) || [];

  return (
    <div className="min-h-screen bg-zinc-950 text-white pb-12">

      {/* Modern Top Navbar */}
      <div className="bg-zinc-900/80 backdrop-blur-md border-b border-zinc-800 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <div>
            <h1 className="text-xl font-bold bg-gradient-to-r from-white to-zinc-400 bg-clip-text text-transparent">
              SAPS Placement Cell
            </h1>
            <p className="text-xs text-zinc-400 mt-0.5">Logged in as {user?.name || "Officer"}</p>
          </div>
          <button
            onClick={logout}
            className="flex items-center gap-2 text-sm text-zinc-400 hover:text-white bg-zinc-800 hover:bg-zinc-700 px-4 py-2 rounded-lg transition-all"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </div>
      </div>

      <div className="p-6 max-w-7xl mx-auto mt-4">

        {/* Global KPIs */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-xl flex items-center gap-5 shadow-sm">
            <div className="w-12 h-12 rounded-full bg-blue-500/10 flex items-center justify-center shrink-0">
              <Users className="w-6 h-6 text-blue-500" />
            </div>
            <div>
              <p className="text-zinc-400 text-sm font-medium mb-1">Total Students</p>
              <p className="text-3xl font-bold text-white">{data?.totalStudents || 0}</p>
            </div>
          </div>
          
          <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-xl flex items-center gap-5 shadow-sm">
            <div className="w-12 h-12 rounded-full bg-green-500/10 flex items-center justify-center shrink-0">
              <TrendingUp className="w-6 h-6 text-green-500" />
            </div>
            <div>
              <p className="text-zinc-400 text-sm font-medium mb-1">Avg Readiness</p>
              <p className="text-3xl font-bold text-green-400">
                {data?.averageReadinessScore || 0}<span className="text-lg text-zinc-500 font-normal">/100</span>
              </p>
            </div>
          </div>

          <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-xl flex items-center gap-5 shadow-sm">
            <div className="w-12 h-12 rounded-full bg-purple-500/10 flex items-center justify-center shrink-0">
              <ClipboardCheck className="w-6 h-6 text-purple-500" />
            </div>
            <div>
              <p className="text-zinc-400 text-sm font-medium mb-1">Students Assessed</p>
              <p className="text-3xl font-bold text-white">
                <span className="text-purple-400">{data?.studentsWithScores || 0}</span>
                <span className="text-lg text-zinc-500 font-normal"> / {data?.totalStudents || 0}</span>
              </p>
            </div>
          </div>
        </div>

        {/* Cohort Breakdown Section */}
        <div className="mb-4">
          <h2 className="text-lg font-semibold text-white">Cohort Breakdown</h2>
          <p className="text-sm text-zinc-400 mt-1">Categorization of students based on their current technical and academic readiness tiers.</p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-green-500/5 border border-green-500/20 p-6 rounded-xl relative overflow-hidden group">
            <CheckCircle2 className="w-24 h-24 text-green-500/10 absolute -bottom-4 -right-4 transform group-hover:scale-110 transition-transform" />
            <p className="text-green-400 text-sm font-medium flex items-center gap-2">High Readiness</p>
            <p className="text-4xl font-bold text-white mt-2">{data?.readinessBreakdown?.high || 0}</p>
            <p className="text-zinc-400 text-xs mt-1">Students scored 70 and above</p>
          </div>
          
          <div className="bg-yellow-500/5 border border-yellow-500/20 p-6 rounded-xl relative overflow-hidden group">
            <MinusCircle className="w-24 h-24 text-yellow-500/10 absolute -bottom-4 -right-4 transform group-hover:scale-110 transition-transform" />
            <p className="text-yellow-400 text-sm font-medium">Medium Readiness</p>
            <p className="text-4xl font-bold text-white mt-2">{data?.readinessBreakdown?.medium || 0}</p>
            <p className="text-zinc-400 text-xs mt-1">Students scored between 40 and 69</p>
          </div>

          <div className="bg-red-500/5 border border-red-500/20 p-6 rounded-xl relative overflow-hidden group">
            <AlertTriangle className="w-24 h-24 text-red-500/10 absolute -bottom-4 -right-4 transform group-hover:scale-110 transition-transform" />
            <p className="text-red-400 text-sm font-medium">Low Readiness</p>
            <p className="text-4xl font-bold text-white mt-2">{data?.readinessBreakdown?.low || 0}</p>
            <p className="text-zinc-400 text-xs mt-1">Students scored below 40</p>
          </div>
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-xl shadow-sm">
            <h2 className="text-lg font-semibold text-white">Readiness Distribution</h2>
            <p className="text-sm text-zinc-500 mt-1 mb-6">Percentage breakdown of the student population across all readiness levels.</p>
            <div className="h-[300px]">
              {pieData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      dataKey="value"
                      cx="50%"
                      cy="45%"
                      innerRadius={60}
                      outerRadius={90}
                      paddingAngle={5}
                      stroke="none"
                    >
                      {pieData.map((entry, i) => (
                        <Cell key={i} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{ background: "#18181b", border: "1px solid #3f3f46", borderRadius: "8px", color: "#fff" }}
                      itemStyle={{ color: "#fff" }}
                    />
                    <Legend verticalAlign="bottom" height={36} iconType="circle" />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-zinc-500">No data available</div>
              )}
            </div>
          </div>

          <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-xl shadow-sm">
            <h2 className="text-lg font-semibold text-white">Top Performers</h2>
            <p className="text-sm text-zinc-500 mt-1 mb-6">Comparative view of students with the highest scores across the entire cohort.</p>
            <div className="h-[300px]">
              {barData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={barData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
                    <XAxis dataKey="name" stroke="#a1a1aa" fontSize={12} tickLine={false} axisLine={false} dy={10} />
                    <YAxis stroke="#a1a1aa" domain={[0, 100]} fontSize={12} tickLine={false} axisLine={false} />
                    <Tooltip
                      cursor={{ fill: '#27272a', opacity: 0.4 }}
                      contentStyle={{ background: "#18181b", border: "1px solid #3f3f46", borderRadius: "8px", color: "#fff" }}
                    />
                    <Bar dataKey="score" fill="#3b82f6" radius={[4, 4, 0, 0]} maxBarSize={50} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-zinc-500">No data available</div>
              )}
            </div>
          </div>
        </div>

        {/* Top Students Table */}
        <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-xl shadow-sm">
          <h2 className="text-lg font-semibold text-white">Leaderboard</h2>
          <p className="text-sm text-zinc-400 mt-1 mb-6">Detailed list of top-ranking students and their specific placement metrics.</p>
          
          {data?.topStudents?.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-sm whitespace-nowrap">
                <thead>
                  <tr className="text-zinc-400 border-b border-zinc-800">
                    <th className="text-left pb-4 px-4 font-medium">Rank</th>
                    <th className="text-left pb-4 px-4 font-medium">Name</th>
                    <th className="text-left pb-4 px-4 font-medium">Email</th>
                    <th className="text-left pb-4 px-4 font-medium">Branch</th>
                    <th className="text-left pb-4 px-4 font-medium">Score</th>
                  </tr>
                </thead>
                <tbody>
                  {data?.topStudents?.map((s, i) => {
                    const progressColor = s.score >= 70 ? "bg-green-500" : s.score >= 40 ? "bg-yellow-500" : "bg-red-500";
                    const textColor = s.score >= 70 ? "text-green-400" : s.score >= 40 ? "text-yellow-400" : "text-red-400";
                    
                    return (
                      <tr key={i} className="border-b border-zinc-800/50 hover:bg-zinc-800/30 transition-colors">
                        <td className="py-4 px-4 text-zinc-500 font-medium">#{i + 1}</td>
                        <td className="py-4 px-4 font-medium text-white">{s.name}</td>
                        <td className="py-4 px-4 text-zinc-400">{s.email}</td>
                        <td className="py-4 px-4 text-zinc-400">{s.branch || "—"}</td>
                        <td className="py-4 px-4 w-64">
                          <div className="flex items-center gap-3">
                            <div className="flex-1 bg-zinc-800 rounded-full h-2">
                              <div className={`${progressColor} h-2 rounded-full`} style={{ width: `${s.score}%` }} />
                            </div>
                            <span className={`font-semibold w-12 text-right ${textColor}`}>
                              {s.score}
                            </span>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-10 text-zinc-500 border border-dashed border-zinc-800 rounded-lg bg-zinc-950/50">
              <p>No student data available yet.</p>
            </div>
          )}
        </div>

      </div>
    </div> 
  );
}