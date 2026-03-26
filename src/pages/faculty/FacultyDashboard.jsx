import { useEffect, useState, useMemo } from "react";
import api from "../../api";
import { useAuth } from "../../context/AuthContext";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer
} from "recharts";
import { 
  Users, 
  TrendingUp, 
  BookOpen, 
  LogOut, 
  Plus, 
  Trash2, 
  Loader2, 
  CheckCircle2, 
  XCircle,
  X
} from "lucide-react";

export default function FacultyDashboard() {
  const { logout, user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  
  // Toast Popup States
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  // Form state
  const [subjectName, setSubjectName] = useState("");
  const [subjectCode, setSubjectCode] = useState("");
  const [semester, setSemester] = useState("");
  const [branch, setBranch] = useState("");
  const [units, setUnits] = useState([
    { title: "", totalTopics: 1 }
  ]);

  const fetchDashboard = async () => {
    try {
      const res = await api.get("/analytics/faculty");
      setData(res.data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const addUnit = () => {
    setUnits([...units, { title: "", totalTopics: 1 }]);
  };

  const removeUnit = (index) => {
    if (units.length === 1) return;
    setUnits(units.filter((_, i) => i !== index));
  };

  const updateUnit = (index, field, value) => {
    const updated = [...units];
    updated[index][field] = value;
    setUnits(updated);
  };

  const showToast = (message, type = "success") => {
    if (type === "success") setSuccess(message);
    if (type === "error") setError(message);
    
    setTimeout(() => {
      setSuccess("");
      setError("");
    }, 4000);
  };

  const uploadSubject = async () => {
    setError("");
    setSuccess("");
    
    if (!subjectName || !semester || !branch) {
      showToast("Subject name, semester, and branch are required", "error");
      return;
    }
    
    if (units.some(u => !u.title.trim())) {
      showToast("Please provide a title for all units", "error");
      return;
    }
    
    try {
      setUploading(true);
      const formattedUnits = units.map(u => ({ ...u, weightage: 0 }));

      await api.post("/academic/subject", {
        name: subjectName,
        code: subjectCode,
        semester,
        branch,
        units: formattedUnits
      });
      
      showToast("Subject successfully added to curriculum!");
      
      setSubjectName("");
      setSubjectCode("");
      setSemester("");
      setBranch("");
      setUnits([{ title: "", totalTopics: 1 }]);
      setShowForm(false);
      
      fetchDashboard();
    } catch (err) {
      showToast(err.response?.data?.message || "Upload failed. Please try again.", "error");
    } finally {
      setUploading(false);
    }
  };

  useEffect(() => { 
    fetchDashboard(); 
  }, []);

  // -------------------------------------------------------------
  // Solution 3: Cohort Distribution Histogram Logic
  // Automatically groups 1 to 1000+ students into clean buckets
  // -------------------------------------------------------------
  const histogramData = useMemo(() => {
    if (!data?.studentProgress || data.studentProgress.length === 0) return [];

    const buckets = {
      "0-20%": 0,
      "21-40%": 0,
      "41-60%": 0,
      "61-80%": 0,
      "81-100%": 0,
    };

    data.studentProgress.forEach((s) => {
      const p = s.progressPercentage || 0;
      if (p <= 20) buckets["0-20%"]++;
      else if (p <= 40) buckets["21-40%"]++;
      else if (p <= 60) buckets["41-60%"]++;
      else if (p <= 80) buckets["61-80%"]++;
      else buckets["81-100%"]++;
    });

    return Object.keys(buckets).map(key => ({
      range: key,
      count: buckets[key]
    }));
  }, [data?.studentProgress]);

  if (loading) {
    return (
      <div className="min-h-screen bg-zinc-950 text-white flex flex-col items-center justify-center">
        <Loader2 className="w-10 h-10 animate-spin text-blue-500 mb-4" />
        <p className="text-zinc-400 font-medium">Loading faculty dashboard...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-white pb-12 relative">

      {/* Floating Toast Notifications */}
      <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-3">
        {success && (
          <div className="bg-zinc-900 border border-emerald-500/30 shadow-lg shadow-emerald-500/10 text-white px-5 py-4 rounded-xl flex items-center gap-3 transition-all">
            <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
            <p className="text-sm font-medium">{success}</p>
            <button onClick={() => setSuccess("")} className="text-zinc-500 hover:text-white ml-2">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}
        {error && (
          <div className="bg-zinc-900 border border-red-500/30 shadow-lg shadow-red-500/10 text-white px-5 py-4 rounded-xl flex items-center gap-3 transition-all">
            <XCircle className="w-5 h-5 text-red-500 shrink-0" />
            <p className="text-sm font-medium">{error}</p>
            <button onClick={() => setError("")} className="text-zinc-500 hover:text-white ml-2">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {/* Top Navbar */}
      <div className="bg-zinc-900/80 backdrop-blur-md border-b border-zinc-800 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <div>
            <h1 className="text-xl font-bold bg-gradient-to-r from-white to-zinc-400 bg-clip-text text-transparent">
              SAPS Faculty
            </h1>
            <p className="text-xs text-zinc-400 mt-0.5">Welcome back, Prof. {user?.name}</p>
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

        {/* Global Stats */}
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
              <p className="text-zinc-400 text-sm font-medium mb-1">Average Progress</p>
              <p className="text-3xl font-bold text-green-400">{data?.averageProgress || 0}%</p>
            </div>
          </div>

          <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-xl flex items-center gap-5 shadow-sm">
            <div className="w-12 h-12 rounded-full bg-purple-500/10 flex items-center justify-center shrink-0">
              <BookOpen className="w-6 h-6 text-purple-500" />
            </div>
            <div>
              <p className="text-zinc-400 text-sm font-medium mb-1">Active Students</p>
              <p className="text-3xl font-bold text-white">
                {data?.studentProgress?.filter(s => s.totalTasks > 0).length || 0}
              </p>
            </div>
          </div>
        </div>

        {/* Upload Subject Card */}
        <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-xl mb-8 shadow-sm">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-blue-500" />
              Course Curriculum Management
            </h2>
            <button
              onClick={() => setShowForm(!showForm)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-2 ${
                showForm 
                  ? "bg-zinc-800 text-zinc-300 hover:bg-zinc-700" 
                  : "bg-blue-600 text-white hover:bg-blue-700 shadow-lg shadow-blue-500/20"
              }`}
            >
              {showForm ? "Cancel" : <><Plus className="w-4 h-4" /> New Subject</>}
            </button>
          </div>

          {showForm && (
            <div className="pt-4 border-t border-zinc-800/50">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                <div>
                  <label className="text-xs font-medium text-zinc-400 mb-1.5 block">Subject Name *</label>
                  <input
                    type="text"
                    placeholder="e.g. Operating Systems"
                    value={subjectName}
                    onChange={(e) => setSubjectName(e.target.value)}
                    className="p-3 bg-zinc-950 border border-zinc-800 rounded-lg w-full text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-zinc-400 mb-1.5 block">Subject Code</label>
                  <input
                    type="text"
                    placeholder="e.g. CS301"
                    value={subjectCode}
                    onChange={(e) => setSubjectCode(e.target.value)}
                    className="p-3 bg-zinc-950 border border-zinc-800 rounded-lg w-full text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-zinc-400 mb-1.5 block">Semester *</label>
                  <select
                    value={semester}
                    onChange={(e) => setSemester(e.target.value)}
                    className="p-3 bg-zinc-950 border border-zinc-800 rounded-lg w-full text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all appearance-none"
                  >
                    <option value="" disabled>Select Semester</option>
                    {[1,2,3,4,5,6,7,8].map(s => (
                      <option key={s} value={String(s)}>Semester {s}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium text-zinc-400 mb-1.5 block">Branch *</label>
                  <select
                    value={branch}
                    onChange={(e) => setBranch(e.target.value)}
                    className="p-3 bg-zinc-950 border border-zinc-800 rounded-lg w-full text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all appearance-none"
                  >
                    <option value="" disabled>Select Branch</option>
                    {["CSE","IT","AI","ME","MT","IP","ECE","EE","Civil"].map(b => (
                      <option key={b} value={b}>{b}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="bg-zinc-950/50 p-5 rounded-xl border border-zinc-800/50">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-sm font-semibold text-white">Curriculum Units</h3>
                  <p className="text-xs text-zinc-500 hidden sm:block">Add unit titles and expected topics count.</p>
                </div>
                
                <div className="hidden sm:grid grid-cols-12 gap-3 mb-2 px-1">
                  <p className="text-xs font-medium text-zinc-500 col-span-8">Unit Title</p>
                  <p className="text-xs font-medium text-zinc-500 col-span-3">Topics Count</p>
                  <p className="text-xs font-medium text-zinc-500 col-span-1 text-center">Action</p>
                </div>

                <div className="space-y-3">
                  {units.map((unit, i) => (
                    <div key={i} className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center bg-zinc-900 sm:bg-transparent p-3 sm:p-0 rounded-lg border sm:border-none border-zinc-800">
                      <input
                        type="text"
                        placeholder={`Unit ${i + 1} Title`}
                        value={unit.title}
                        onChange={(e) => updateUnit(i, "title", e.target.value)}
                        className="p-3 bg-zinc-950 border border-zinc-800 rounded-lg col-span-1 sm:col-span-8 text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
                      />
                      <input
                        type="number"
                        placeholder="Topics count"
                        value={unit.totalTopics || ""}
                        min={1}
                        onChange={(e) => updateUnit(i, "totalTopics", Number(e.target.value))}
                        className="p-3 bg-zinc-950 border border-zinc-800 rounded-lg col-span-1 sm:col-span-3 text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
                      />
                      <button
                        onClick={() => removeUnit(i)}
                        disabled={units.length === 1}
                        className="flex items-center justify-center p-3 text-zinc-500 hover:text-red-400 hover:bg-red-400/10 rounded-lg col-span-1 sm:col-span-1 disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-zinc-500 transition-colors"
                        title="Remove Unit"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                  ))}
                </div>

                <button
                  onClick={addUnit}
                  className="mt-4 text-sm font-medium text-blue-400 hover:text-blue-300 flex items-center gap-1.5 transition-colors"
                >
                  <Plus className="w-4 h-4" /> Add Another Unit
                </button>
              </div>

              <div className="flex justify-end mt-6">
                <button
                  onClick={uploadSubject}
                  disabled={uploading}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-lg text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
                >
                  {uploading ? <><Loader2 className="w-4 h-4 animate-spin" /> Uploading...</> : "Upload Subject"}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Charts & Table Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Histogram Chart */}
          <div className="lg:col-span-5 bg-zinc-900 border border-zinc-800 p-6 rounded-xl shadow-sm min-h-[400px]">
            <h2 className="text-lg font-semibold mb-2 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-green-500" />
              Cohort Distribution
            </h2>
            <p className="text-sm text-zinc-500 mb-6">Number of students by course completion percentage.</p>
            
            <div className="h-64 mt-4">
              {histogramData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={histogramData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
                    <XAxis dataKey="range" stroke="#71717a" tickLine={false} axisLine={false} dy={10} fontSize={12} />
                    
                    {/* YAxis represents student COUNT, not percentage, so we remove the unit="%" */}
                    <YAxis stroke="#71717a" tickLine={false} axisLine={false} fontSize={12} allowDecimals={false} />
                    
                    <Tooltip
                      cursor={{ fill: '#27272a', opacity: 0.4 }}
                      contentStyle={{ background: "#18181b", border: "1px solid #3f3f46", borderRadius: "8px", color: "#fff" }}
                      formatter={(val) => [val, "Students"]}
                    />
                    <Bar dataKey="count" fill="#3b82f6" radius={[4, 4, 0, 0]} maxBarSize={50} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-zinc-500">
                  Not enough data to generate chart.
                </div>
              )}
            </div>
          </div>

          {/* Student Progress Table */}
          <div className="lg:col-span-7 bg-zinc-900 border border-zinc-800 p-6 rounded-xl shadow-sm">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-lg font-semibold flex items-center gap-2">
                <Users className="w-5 h-5 text-blue-500" />
                Student Monitoring List
              </h2>
            </div>
            
            {data?.studentProgress?.length === 0 ? (
              <div className="text-center py-10 text-zinc-500 border border-dashed border-zinc-800 rounded-lg bg-zinc-950/50">
                <p>No active students found in your subjects.</p>
              </div>
            ) : (
              <div className="overflow-x-auto max-h-[400px] custom-scrollbar">
                <table className="w-full text-sm whitespace-nowrap">
                  <thead className="sticky top-0 bg-zinc-900 z-10">
                    <tr className="text-zinc-400 border-b border-zinc-800">
                      <th className="text-left pb-4 px-4 font-medium">Student Name</th>
                      <th className="text-left pb-4 px-4 font-medium">Branch</th>
                      <th className="text-left pb-4 px-4 font-medium">Tasks Done</th>
                      <th className="text-left pb-4 px-4 font-medium min-w-[150px]">Completion %</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data?.studentProgress?.map((s) => (
                      <tr key={s.student._id} className="border-b border-zinc-800/50 hover:bg-zinc-800/30 transition-colors">
                        <td className="py-4 px-4 font-medium text-white">{s.student.name}</td>
                        <td className="py-4 px-4 text-zinc-400">
                          {s.student.branch || "—"} <span className="text-zinc-600 text-xs ml-1">(Sem {s.student.semester || "-"})</span>
                        </td>
                        <td className="py-4 px-4 text-zinc-300">
                          <span className="text-white font-medium">{s.completedTasks}</span> / {s.totalTasks}
                        </td>
                        <td className="py-4 px-4">
                          <div className="flex items-center gap-3">
                            <div className="flex-1 bg-zinc-950 border border-zinc-800 rounded-full h-2.5 overflow-hidden">
                              <div
                                className="bg-blue-500 h-full rounded-full transition-all duration-500"
                                style={{ width: `${s.progressPercentage}%` }}
                              />
                            </div>
                            <span className="text-zinc-300 font-medium w-10 text-right">
                              {s.progressPercentage}%
                            </span>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}