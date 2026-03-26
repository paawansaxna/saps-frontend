import { useEffect, useState } from "react";
import api from "../../api";
import DashboardLayout from "../../components/layout/DashboardLayout";
import { 
  Cpu, 
  Plus, 
  Trash2, 
  Loader2, 
  AlertCircle, 
  AlertTriangle, 
  CheckCircle2,
  Code2,
  BrainCircuit,
  Wrench
} from "lucide-react";

export default function SkillsPage() {
  const [skills, setSkills] = useState([]);
  
  // Form States
  const [skillName, setSkillName] = useState("");
  const [category, setCategory] = useState("Technical");
  const [proficiency, setProficiency] = useState("Beginner");
  const [formError, setFormError] = useState("");

  // Loading States
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // Modal States
  const [skillToDelete, setSkillToDelete] = useState(null);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [showForm, setShowForm] = useState(false);

  const fetchSkills = async () => {
    try {
      setIsInitialLoading(true);
      const res = await api.get("/placement/skills");
      setSkills(res.data.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setIsInitialLoading(false);
    }
  };

  useEffect(() => {
    fetchSkills();
  }, []);

  // ─── ADD SKILL LOGIC ─────────────────────────────────────────
  const addSkill = async () => {
    setFormError("");

    if (!skillName.trim()) {
      setFormError("Please enter a skill name.");
      return;
    }

    try {
      setIsAdding(true);
      await api.post("/placement/skill", {
        name: skillName.trim(),
        category,
        proficiency,
      });
      
      // Reset Form
      setSkillName("");
      setCategory("Technical");
      setProficiency("Beginner");
      setShowForm(false);
      
      await fetchSkills();

      // Show Success Modal
      setShowSuccessModal(true);
      setTimeout(() => setShowSuccessModal(false), 3000); // Closes after 3 seconds

    } catch (err) {
      console.error(err);
      setFormError(err.response?.data?.message || "Failed to add skill.");
    } finally {
      setIsAdding(false);
    }
  };

  // ─── DELETE SKILL LOGIC ──────────────────────────────────────
  const handleDeleteClick = (id) => {
    setSkillToDelete(id); // Opens the confirmation modal
  };

  const confirmDelete = async () => {
    if (!skillToDelete) return;

    try {
      setIsDeleting(true);
      await api.delete(`/placement/skill/${skillToDelete}`);
      
      // Update UI immediately
      setSkills(prev => prev.filter(s => s._id !== skillToDelete));
      setSkillToDelete(null); // Close modal
    } catch (err) {
      console.error("Failed to delete skill", err);
      alert("Failed to delete the skill. Please try again.");
    } finally {
      setIsDeleting(false);
    }
  };

  // ─── UI HELPERS ──────────────────────────────────────────────
  const getProficiencyStyle = (level) => {
    switch (level) {
      case "Advanced": return "text-amber-400 bg-amber-400/10 border-amber-400/20";
      case "Intermediate": return "text-emerald-400 bg-emerald-400/10 border-emerald-400/20";
      default: return "text-zinc-300 bg-zinc-800 border-zinc-700";
    }
  };

  const getCategoryIcon = (cat) => {
    switch (cat) {
      case "Technical": return <Code2 className="w-4 h-4 text-blue-400" />;
      case "Soft": return <BrainCircuit className="w-4 h-4 text-purple-400" />;
      case "Tool": return <Wrench className="w-4 h-4 text-orange-400" />;
      default: return <Cpu className="w-4 h-4 text-zinc-400" />;
    }
  };

  if (isInitialLoading) {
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
      
      {/* ─── SUCCESS MODAL ────────────────────────────────────── */}
      {showSuccessModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-8 max-w-sm w-full shadow-2xl animate-in zoom-in-95 duration-200 text-center relative overflow-hidden">
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-32 bg-emerald-500/20 rounded-full blur-3xl"></div>
            <div className="relative">
              <div className="w-16 h-16 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center mx-auto mb-5">
                <CheckCircle2 className="w-8 h-8 text-emerald-500" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">Skill Added!</h3>
              <p className="text-sm text-zinc-400 mb-8 leading-relaxed">
                Your skill profile has been updated. Keep adding skills to improve your readiness score.
              </p>
              <button
                onClick={() => setShowSuccessModal(false)}
                className="w-full px-4 py-3 rounded-xl text-sm font-bold bg-emerald-600 hover:bg-emerald-500 text-white transition-all shadow-[0_0_20px_rgba(16,185,129,0.2)]"
              >
                Awesome
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ─── DELETE CONFIRMATION MODAL ────────────────────────── */}
      {skillToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 max-w-md w-full shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="flex items-start gap-4 mb-6">
              <div className="w-10 h-10 rounded-full bg-red-500/10 flex items-center justify-center shrink-0 mt-1">
                <AlertTriangle className="w-5 h-5 text-red-500" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white mb-1">Delete Skill?</h3>
                <p className="text-sm text-zinc-400 leading-relaxed">
                  Are you sure you want to remove this skill from your profile? This might negatively affect your placement score.
                </p>
              </div>
            </div>
            <div className="flex justify-end gap-3 mt-8">
              <button
                onClick={() => setSkillToDelete(null)}
                disabled={isDeleting}
                className="px-4 py-2 rounded-lg text-sm font-medium text-zinc-300 hover:text-white hover:bg-zinc-800 transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={confirmDelete}
                disabled={isDeleting}
                className="px-4 py-2 rounded-lg text-sm font-medium bg-red-600 text-white hover:bg-red-700 transition-colors flex items-center gap-2 disabled:opacity-50"
              >
                {isDeleting ? <><Loader2 className="w-4 h-4 animate-spin" /> Removing...</> : "Yes, remove skill"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ─── PAGE HEADER ──────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">Skills</h1>
          <p className="text-zinc-400 mt-2">Manage your technical and soft skills to improve your placement readiness.</p>
        </div>
        <button
          onClick={() => {
            setShowForm(!showForm);
            setFormError("");
          }}
          className={`px-5 py-2.5 rounded-lg text-sm font-medium transition-all flex items-center gap-2 ${
            showForm 
              ? "bg-zinc-800 text-zinc-300 hover:bg-zinc-700" 
              : "bg-blue-600 text-white hover:bg-blue-700 shadow-lg shadow-blue-500/20"
          }`}
        >
          {showForm ? "Cancel" : <><Plus className="w-4 h-4" /> Add Skill</>}
        </button>
      </div>

      {/* ─── ADD SKILL FORM ───────────────────────────────────── */}
      {showForm && (
        <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-xl mb-8 animate-in slide-in-from-top-4 fade-in duration-200">
          <h2 className="text-lg font-semibold text-white mb-5 flex items-center gap-2">
            <Cpu className="w-5 h-5 text-blue-500" />
            New Skill Details
          </h2>

          {formError && (
            <div className="mb-5 p-3 bg-red-500/10 border border-red-500/20 rounded-lg flex items-start gap-2 text-red-400 text-sm">
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
              <p>{formError}</p>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div>
              <label className="text-sm font-medium text-zinc-300 mb-1.5 block">Skill Name</label>
              <input
                type="text"
                placeholder="e.g. React, Python, Leadership"
                value={skillName}
                onChange={(e) => setSkillName(e.target.value)}
                className="w-full p-3 rounded-lg bg-zinc-950 border border-zinc-800 text-white focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-all"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-zinc-300 mb-1.5 block">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full p-3 rounded-lg bg-zinc-950 border border-zinc-800 text-white focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-all appearance-none"
              >
                <option value="Technical">Technical</option>
                <option value="Soft">Soft Skill</option>
                <option value="Tool">Software / Tool</option>
              </select>
            </div>
            <div>
              <label className="text-sm font-medium text-zinc-300 mb-1.5 block">Proficiency Level</label>
              <select
                value={proficiency}
                onChange={(e) => setProficiency(e.target.value)}
                className="w-full p-3 rounded-lg bg-zinc-950 border border-zinc-800 text-white focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-all appearance-none"
              >
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </div>
          </div>

          <div className="mt-6 flex justify-end">
            <button
              onClick={addSkill}
              disabled={isAdding}
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-lg font-medium disabled:opacity-50 transition-colors flex items-center gap-2"
            >
              {isAdding ? <><Loader2 className="w-4 h-4 animate-spin" /> Saving...</> : "Save Skill"}
            </button>
          </div>
        </div>
      )}

      {/* ─── SKILLS LIST (GRID LAYOUT) ────────────────────────── */}
      {skills.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-zinc-500 border border-dashed border-zinc-800 rounded-xl bg-zinc-900/50">
          <Cpu className="w-12 h-12 mb-4 opacity-20" />
          <p className="text-lg font-medium text-zinc-400">No skills added yet</p>
          <p className="text-sm mt-1 mb-4">Start building your profile to unlock better placements.</p>
          <button 
            onClick={() => setShowForm(true)}
            className="text-blue-500 hover:text-blue-400 text-sm font-medium hover:underline"
          >
            Add your first skill
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {skills.map(skill => (
            <div
              key={skill._id}
              className="group bg-zinc-900 border border-zinc-800 p-5 rounded-xl hover:border-zinc-700 transition-all shadow-sm flex flex-col justify-between"
            >
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-zinc-950 border border-zinc-800 flex items-center justify-center">
                    {getCategoryIcon(skill.category)}
                  </div>
                  <div>
                    <h3 className="font-semibold text-white leading-tight">{skill.name}</h3>
                    <p className="text-xs text-zinc-500 mt-0.5">{skill.category}</p>
                  </div>
                </div>
                
                <button
                  onClick={() => handleDeleteClick(skill._id)}
                  className="p-1.5 rounded-md text-zinc-500 hover:text-red-400 hover:bg-red-400/10 opacity-0 group-hover:opacity-100 transition-all focus:opacity-100"
                  title="Remove Skill"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              <div className="flex items-center justify-between mt-2 pt-4 border-t border-zinc-800/50">
                <span className={`text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded border ${getProficiencyStyle(skill.proficiency)}`}>
                  {skill.proficiency}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}