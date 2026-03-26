import { useEffect, useState, useMemo } from "react";
import api from "../../api";
import DashboardLayout from "../../components/layout/DashboardLayout";
import { 
  BookOpen, 
  Calendar, 
  CheckCircle2, 
  Circle, 
  Loader2, 
  Plus, 
  ChevronRight,
  AlertCircle,
  Trash2,
  AlertTriangle,
  X,
  LayoutGrid
} from "lucide-react";

export default function StudyPlansPage() {
  const [subjects, setSubjects] = useState([]);
  const [plans, setPlans] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [activePlanId, setActivePlanId] = useState(null);

  const [showCreateForm, setShowCreateForm] = useState(false);
  const [subjectId, setSubjectId] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [formError, setFormError] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [isFetchingTasks, setIsFetchingTasks] = useState(false);
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [planToDelete, setPlanToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    try {
      setIsInitialLoading(true);
      const [subjectsRes, plansRes] = await Promise.all([
        api.get("/academic/subjects"),
        api.get("/academic/plan")
      ]);
      const activePlans = plansRes.data.data || [];
      setSubjects(subjectsRes.data.data || []);
      setPlans(activePlans);
      if (activePlans.length > 0) viewTasks(activePlans[0]._id);
    } catch (err) {
      console.error(err);
    } finally {
      setIsInitialLoading(false);
    }
  };

  const generatePlan = async () => {
    setFormError("");
    
    if (!subjectId || !startDate || !endDate) {
        setFormError("All fields are required to generate a schedule.");
        return;
    }

    try {
      setIsGenerating(true);
      await api.post("/academic/plan", { subjectId, startDate, endDate });
      
      const res = await api.get("/academic/plan");
      setPlans(res.data.data || []);
      
      setSubjectId("");
      setStartDate("");
      setEndDate("");
      setShowCreateForm(false);
      
      // Show Modal
      setShowSuccessModal(true);

      // RESTORED: Auto-close after 6 seconds
      setTimeout(() => {
        setShowSuccessModal(false);
      }, 6000);
      
    } catch (err) {
      setFormError(err.response?.data?.message || "Failed to generate.");
    } finally {
      setIsGenerating(false);
    }
  };

  const confirmDelete = async () => {
    try {
      setIsDeleting(true);
      await api.delete(`/academic/plan/${planToDelete}`);
      const updatedPlans = plans.filter(p => p._id !== planToDelete);
      setPlans(updatedPlans);
      if (activePlanId === planToDelete) {
        setActivePlanId(updatedPlans[0]?._id || null);
        updatedPlans[0] ? viewTasks(updatedPlans[0]._id) : setTasks([]);
      }
      setPlanToDelete(null);
    } catch (err) { console.error(err); } finally { setIsDeleting(false); }
  };

  const viewTasks = async (planId) => {
    setActivePlanId(planId);
    try {
      setIsFetchingTasks(true);
      const res = await api.get(`/academic/plan/${planId}/tasks`);
      setTasks(res.data.data || []);
    } catch (err) { console.error(err); } finally { setIsFetchingTasks(false); }
  };

  const markComplete = async (taskId) => {
    setTasks(prev => prev.map(t => t._id === taskId ? { ...t, isCompleted: true } : t));
    try { await api.patch(`/progress/task/${taskId}`); } catch (err) {
      setTasks(prev => prev.map(t => t._id === taskId ? { ...t, isCompleted: false } : t));
    }
  };

  const undoTask = async (taskId) => {
    setTasks(prev => prev.map(t => t._id === taskId ? { ...t, isCompleted: false } : t));
    try { await api.patch(`/progress/task/${taskId}/undo`); } catch (err) {
      setTasks(prev => prev.map(t => t._id === taskId ? { ...t, isCompleted: true } : t));
    }
  };

  const groupedTasks = useMemo(() => {
    return tasks.reduce((acc, task) => {
      const date = task.scheduledDate ? new Date(task.scheduledDate).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' }) : "Unscheduled";
      if (!acc[date]) acc[date] = [];
      acc[date].push(task);
      return acc;
    }, {});
  }, [tasks]);

  if (isInitialLoading) {
    return <DashboardLayout><div className="flex h-[60vh] items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-blue-500" /></div></DashboardLayout>;
  }

  return (
    <DashboardLayout>
      {/* --- SUCCESS MODAL --- */}
      {showSuccessModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-8 max-w-sm w-full text-center relative overflow-hidden shadow-2xl animate-in zoom-in-95">
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-32 bg-emerald-500/10 rounded-full blur-3xl"></div>
            <div className="relative">
                <CheckCircle2 className="w-16 h-16 text-emerald-500 mx-auto mb-4" />
                <h3 className="text-xl font-bold text-white mb-2">Schedule Ready!</h3>
                <p className="text-sm text-zinc-400 mb-8 leading-relaxed">
                    Your personalized study schedule has been successfully created. You can now view your daily tasks.
                </p>
                <button onClick={() => setShowSuccessModal(false)} className="w-full py-3 rounded-xl bg-emerald-600 font-bold text-white text-sm hover:bg-emerald-500 transition-colors">
                    Awesome
                </button>
            </div>
          </div>
        </div>
      )}

      {/* --- DELETE MODAL --- */}
      {planToDelete && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 max-w-md w-full">
            <h3 className="text-lg font-bold text-white mb-2">Delete Plan?</h3>
            <div className="flex justify-end gap-3 mt-6">
              <button onClick={() => setPlanToDelete(null)} className="px-4 py-2 text-zinc-400 text-sm">Cancel</button>
              <button onClick={confirmDelete} className="px-4 py-2 bg-red-600 rounded-lg text-white text-sm font-bold">{isDeleting ? 'Deleting...' : 'Delete Plan'}</button>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight italic">Study Plans</h1>
          <p className="text-zinc-500 text-sm mt-0.5">Your academic timeline.</p>
        </div>
        <button 
          onClick={() => setShowCreateForm(!showCreateForm)}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all ${showCreateForm ? 'bg-zinc-800 text-zinc-400' : 'bg-blue-600 text-white hover:bg-blue-500 shadow-lg shadow-blue-900/20'}`}
        >
          {showCreateForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          {showCreateForm ? 'Close' : 'New Plan'}
        </button>
      </div>

      {/* Collapsible Form */}
      {showCreateForm && (
        <div className="mb-8 animate-in slide-in-from-top-2 duration-200">
          <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-2xl">
            {formError && (
                <div className="mb-6 p-4 bg-red-500/10 border-l-4 border-red-500 text-red-400 text-sm flex items-center gap-3 animate-in shake">
                    <AlertCircle className="w-5 h-5 shrink-0" />
                    <p className="font-medium">{formError}</p>
                </div>
            )}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest ml-1">Subject</label>
                <select value={subjectId} onChange={(e)=>setSubjectId(e.target.value)} className="w-full p-3 bg-zinc-950 border border-zinc-800 rounded-xl text-sm text-white focus:border-blue-500 outline-none cursor-pointer">
                  <option value="">Select...</option>
                  {subjects.map(s => <option key={s._id} value={s._id}>{s.name}</option>)}
                </select>
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest ml-1">Start</label>
                <input type="date" value={startDate} onChange={(e)=>setStartDate(e.target.value)} className="w-full p-3 bg-zinc-950 border border-zinc-800 rounded-xl text-sm text-white [color-scheme:dark]" />
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest ml-1">End</label>
                <input type="date" value={endDate} onChange={(e)=>setEndDate(e.target.value)} className="w-full p-3 bg-zinc-950 border border-zinc-800 rounded-xl text-sm text-white [color-scheme:dark]" />
              </div>
            </div>
            <button onClick={generatePlan} disabled={isGenerating} className="mt-5 px-6 py-2.5 bg-blue-600 text-white text-sm font-bold rounded-xl disabled:opacity-50 hover:bg-blue-500 transition-colors">
              {isGenerating ? 'Generating...' : 'Generate Schedule'}
            </button>
          </div>
        </div>
      )}

      {/* Plan Selector (added pt-2 for trash icon) */}
      <div className="flex items-center gap-3 overflow-x-auto pt-2 pb-6 no-scrollbar">
        <div className="flex items-center gap-2 shrink-0 pr-3 border-r border-zinc-800 mr-1">
          <LayoutGrid className="w-4 h-4 text-zinc-600" />
          <span className="text-[10px] font-bold text-zinc-600 uppercase tracking-wider">Plans</span>
        </div>
        {plans.map(plan => (
          <div key={plan._id} className="relative group shrink-0">
            <button 
              onClick={() => viewTasks(plan._id)}
              className={`px-4 py-2 rounded-xl text-sm font-bold transition-all border ${activePlanId === plan._id ? 'bg-blue-600 border-blue-500 text-white shadow-lg shadow-blue-900/20' : 'bg-zinc-900 border-zinc-800 text-zinc-500 hover:text-zinc-300'}`}
            >
              {plan.subject?.name}
            </button>
            <button 
                onClick={(e) => { e.stopPropagation(); setPlanToDelete(plan._id); }} 
                className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center scale-0 group-hover:scale-100 transition-transform shadow-lg z-10"
            >
                <Trash2 className="w-3 h-3" />
            </button>
          </div>
        ))}
      </div>

      {/* Timeline (Refined) */}
      <div className="mt-2 max-w-3xl mx-auto">
        {!activePlanId ? (
          <div className="py-20 text-center text-zinc-600">
            <BookOpen className="w-10 h-10 mx-auto mb-3 opacity-20" />
            <p className="text-sm font-medium">Select a plan to start</p>
          </div>
        ) : isFetchingTasks ? (
          <div className="py-20 text-center">
            <Loader2 className="w-8 h-8 animate-spin text-blue-500 mx-auto" />
          </div>
        ) : (
          <div className="space-y-8">
            {Object.keys(groupedTasks).map(date => (
              <div key={date}>
                <div className="sticky top-20 z-20 mb-4 flex items-center gap-3">
                  <div className="px-3 py-1 bg-zinc-900 border border-zinc-800 rounded-full shadow-sm">
                    <span className="text-[11px] font-bold text-blue-400 uppercase tracking-wider">{date}</span>
                  </div>
                  <div className="h-px flex-1 bg-zinc-800/50"></div>
                </div>
                
                <div className="space-y-2.5">
                  {groupedTasks[date].map(task => (
                    <div 
                      key={task._id} 
                      className={`group flex items-center justify-between p-4 rounded-2xl border transition-all ${task.isCompleted ? 'bg-zinc-950 border-zinc-900 opacity-50' : 'bg-zinc-900 border-zinc-800 hover:border-zinc-700'}`}
                    >
                      <div className="flex items-center gap-4">
                        <button onClick={() => task.isCompleted ? undoTask(task._id) : markComplete(task._id)} className={`w-8 h-8 rounded-full border flex items-center justify-center transition-all ${task.isCompleted ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-500' : 'bg-zinc-950 border-zinc-800 text-zinc-700 hover:border-emerald-500 hover:text-emerald-500'}`}>
                          {task.isCompleted ? <CheckCircle2 className="w-4 h-4" /> : <Circle className="w-4 h-4" />}
                        </button>
                        <p className={`text-base font-medium leading-tight ${task.isCompleted ? 'text-zinc-600 line-through' : 'text-zinc-200'}`}>
                          {task.title}
                        </p>
                      </div>
                      {!task.isCompleted && (
                        <button onClick={() => markComplete(task._id)} className="px-4 py-1.5 bg-zinc-800 hover:bg-emerald-600 text-zinc-400 hover:text-white rounded-lg text-xs font-bold uppercase tracking-wider opacity-0 group-hover:opacity-100 transition-all">
                          Done
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}