import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../api";
import DashboardLayout from "../../components/layout/DashboardLayout";
import { 
  Trophy, 
  Calendar, 
  CheckCircle2, 
  Clock, 
  BookOpen, 
  AlertCircle, 
  Loader2,
  ArrowRight,
  Circle
} from "lucide-react";

export default function StudentDashboard() {
  const [todayTasks, setTodayTasks] = useState([]);
  const [readinessScore, setReadinessScore] = useState(null);
  const [activePlans, setActivePlans] = useState([]);
  
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    setIsLoading(true);
    setError("");
    
    try {
      const [tasksRes, scoreRes, plansRes] = await Promise.all([
        api.get("/progress/today").catch(() => ({ data: { data: [] } })),
        api.get("/placement/score").catch(() => ({ data: { data: { totalScore: 0 } } })),
        api.get("/academic/plan").catch(() => ({ data: { data: [] } }))
      ]);

      setTodayTasks(tasksRes.data.data || []);
      setReadinessScore(scoreRes.data.data?.totalScore || 0);
      setActivePlans(plansRes.data.data || []);
      
    } catch (err) {
      console.error("Error fetching dashboard data:", err);
      setError("Failed to load dashboard data. Please try refreshing.");
    } finally {
      setIsLoading(false);
    }
  };

  const markComplete = async (taskId) => {
  setTodayTasks(prev => prev.map(task =>
    task._id === taskId ? { ...task, isCompleted: true } : task
  ))
  try {
    await api.patch(`/progress/task/${taskId}`)
  } catch (err) {
    console.error("Failed to mark complete:", err.response?.data?.message)
    setTodayTasks(prev => prev.map(task =>
      task._id === taskId ? { ...task, isCompleted: false } : task
    ))
  }
}

const undoTask = async (taskId) => {
  setTodayTasks(prev => prev.map(task =>
    task._id === taskId ? { ...task, isCompleted: false } : task
  ))
  try {
    await api.patch(`/progress/task/${taskId}/undo`)
  } catch (err) {
    console.error("Failed to undo:", err.response?.data?.message)
    setTodayTasks(prev => prev.map(task =>
      task._id === taskId ? { ...task, isCompleted: true } : task
    ))
  }
}

  // ─── COMPUTED STATS ─────────────────────────────────────────
  const pendingTasksCount = todayTasks.filter(t => !t.isCompleted).length;
  const completedTasksCount = todayTasks.filter(t => t.isCompleted).length;
  const totalTasksCount = todayTasks.length;
  const progressPercentage = totalTasksCount === 0 ? 0 : Math.round((completedTasksCount / totalTasksCount) * 100);

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex h-[60vh] items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white tracking-tight">Welcome back!</h1>
        <p className="text-zinc-400 mt-2">Here is your academic and placement overview for <span className="font-3xl text-white">today</span>.</p>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-xl flex items-start gap-3 text-red-400">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <p>{error}</p>
        </div>
      )}

      {/* Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-xl flex items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-emerald-500/10 flex items-center justify-center shrink-0">
            <Trophy className="w-6 h-6 text-emerald-500" />
          </div>
          <div>
            <p className="text-sm font-medium text-zinc-400">Readiness Score</p>
            <h3 className="text-2xl font-bold text-white">{readinessScore}%</h3>
          </div>
        </div>

        <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-xl flex items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-blue-500/10 flex items-center justify-center shrink-0">
            <BookOpen className="w-6 h-6 text-blue-500" />
          </div>
          <div>
            <p className="text-sm font-medium text-zinc-400">Active Study Plans</p>
            <h3 className="text-2xl font-bold text-white">{activePlans.length}</h3>
          </div>
        </div>

        <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-xl flex items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-purple-500/10 flex items-center justify-center shrink-0">
            <Calendar className="w-6 h-6 text-purple-500" />
          </div>
          <div className="w-full">
            <div className="flex justify-between items-end mb-1">
              <p className="text-sm font-medium text-zinc-400">Today's Progress</p>
              <span className="text-sm font-bold text-white">{progressPercentage}%</span>
            </div>
            <div className="w-full bg-zinc-800 rounded-full h-2 mt-2">
              <div 
                className="bg-purple-500 h-2 rounded-full transition-all duration-500" 
                style={{ width: `${progressPercentage}%` }}
              ></div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Left Column: Today's Tasks */}
        <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-xl flex flex-col h-full">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-white flex items-center gap-2">
              <Clock className="w-5 h-5 text-purple-500" />
              Today's Tasks
            </h2>
            <span className="text-xs font-medium bg-zinc-800 text-zinc-300 px-2.5 py-1 rounded-full">
              {pendingTasksCount} Pending
            </span>
          </div>

          {todayTasks.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center py-10 text-zinc-500">
              <CheckCircle2 className="w-12 h-12 mb-3 opacity-20" />
              <p>No tasks scheduled for today!</p>
              <Link to="/study-plans" className="text-blue-500 text-sm mt-2 hover:underline">
                View your study plans
              </Link>
            </div>
          ) : (
            <div className="space-y-3 flex-1 overflow-y-auto max-h-[400px] pr-1 custom-scrollbar">
              {todayTasks.map(task => (
                <div 
                  key={task._id} 
                  className={`flex justify-between items-center p-4 rounded-lg border transition-all ${
                    task.isCompleted 
                      ? "bg-zinc-950 border-zinc-800/50 opacity-60" 
                      : "bg-zinc-800/50 border-zinc-700 hover:border-zinc-600"
                  }`}
                >
                  <div>
                    <p className={`font-medium ${task.isCompleted ? "line-through text-zinc-500" : "text-zinc-200"}`}>
                      {task.title}
                    </p>
                    {task.studyPlan?.subject?.name && (
                      <p className="text-xs text-zinc-500 mt-1">{task.studyPlan.subject.name}</p>
                    )}
                  </div>

                  {task.isCompleted ? (
                    <button
                      onClick={() => undoTask(task._id)}
                      className="flex items-center gap-1.5 text-emerald-500 text-sm font-medium hover:text-red-400 hover:bg-red-400/10 px-3 py-1.5 rounded-md transition-all group"
                      title="Undo completion"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span className="group-hover:hidden">Done</span>
                      <span className="hidden group-hover:inline">Undo</span>
                    </button>
                  ) : (
                    <button
                      onClick={() => markComplete(task._id)}
                      className="group flex items-center gap-2 bg-zinc-700 hover:bg-emerald-600 hover:text-white text-zinc-300 px-3 py-1.5 rounded-md transition-all text-sm font-medium"
                    >
                      <Circle className="w-4 h-4 group-hover:hidden" />
                      <CheckCircle2 className="w-4 h-4 hidden group-hover:block" />
                      Complete
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right Column: Active Plans & Actions */}
        <div className="space-y-6 flex flex-col h-full">
          <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-xl flex-1">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold text-white flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-blue-500" />
                Current Study Plans
              </h2>
              <Link to="/study-plans" className="text-sm text-blue-400 hover:text-blue-300 flex items-center gap-1 transition-colors">
                View All <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            {activePlans.length === 0 ? (
              <div className="text-center py-8 text-zinc-500 border border-dashed border-zinc-800 rounded-lg">
                <p>You haven't created any study plans yet.</p>
                <Link to="/study-plans" className="text-blue-500 text-sm mt-2 block hover:underline">
                  Create a new plan
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {activePlans.slice(0, 4).map(plan => (
                  <div key={plan._id} className="p-4 bg-zinc-950 border border-zinc-800 rounded-lg">
                    <p className="font-medium text-zinc-200">{plan.subject?.name || "Unknown Subject"}</p>
                    <p className="text-xs text-zinc-500 mt-1 flex gap-2">
                      <span>{new Date(plan.startDate).toLocaleDateString()}</span>
                      <span>→</span>
                      <span>{new Date(plan.endDate).toLocaleDateString()}</span>
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-gradient-to-br from-indigo-900/40 to-purple-900/40 border border-indigo-500/20 p-6 rounded-xl">
            <h2 className="text-lg font-semibold text-white mb-2">Boost Your Readiness</h2>
            <p className="text-sm text-indigo-200/70 mb-5">Update your skills and projects to improve your score.</p>
            <div className="flex gap-4">
              <Link to="/skills" className="flex-1 bg-indigo-500/20 hover:bg-indigo-500/30 border border-indigo-500/30 text-indigo-300 text-sm font-medium py-2.5 px-4 rounded-lg text-center transition-colors">
                Manage Skills
              </Link>
              <Link to="/projects" className="flex-1 bg-purple-500/20 hover:bg-purple-500/30 border border-purple-500/30 text-purple-300 text-sm font-medium py-2.5 px-4 rounded-lg text-center transition-colors">
                Add Projects
              </Link>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}