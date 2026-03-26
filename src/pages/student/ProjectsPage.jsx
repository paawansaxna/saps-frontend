import { useEffect, useState } from "react";
import api from "../../api";
import DashboardLayout from "../../components/layout/DashboardLayout";
import { 
  FolderGit2, 
  Plus, 
  GitBranch, 
  Trash2, 
  ExternalLink, 
  Loader2, 
  AlertCircle,
  AlertTriangle,
  CheckCircle2
} from "lucide-react";

export default function ProjectsPage() {
  const [projects, setProjects] = useState([]);
  
  // Form States
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [techStack, setTechStack] = useState("");
  const [githubUrl, setGithubUrl] = useState("");
  const [formError, setFormError] = useState("");
  const [showForm, setShowForm] = useState(false);
  
  // Loading States
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // Custom Modal States
  const [projectToDelete, setProjectToDelete] = useState(null);
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  // ─── HELPER ──────────────────────────────────────────────────
  // Fixes the routing issue where links without "http" go to the login page
  const ensureAbsoluteUrl = (url) => {
    if (!url) return "";
    return url.startsWith("http") ? url : `https://${url}`;
  };

  // ─── DATA FETCHING ───────────────────────────────────────────
  const fetchProjects = async () => {
    try {
      setIsInitialLoading(true);
      const res = await api.get("/placement/projects");
      setProjects(res.data.data || []);
    } catch (err) {
      console.error("Failed to fetch projects", err);
    } finally {
      setIsInitialLoading(false);
    }
  };

  useEffect(() => { 
    fetchProjects(); 
  }, []);

  // ─── ADD PROJECT LOGIC ───────────────────────────────────────
  const addProject = async () => {
    setFormError("");

    if (!title.trim()) {
      setFormError("Project title is required.");
      return;
    }

    try {
      setIsAdding(true);
      await api.post("/placement/project", {
        title: title.trim(),
        description: description.trim(),
        techStack: techStack.trim(),
        githubUrl: githubUrl.trim()
      });
      
      // Reset Form
      setTitle("");
      setDescription("");
      setTechStack("");
      setGithubUrl("");
      setShowForm(false);
      
      await fetchProjects();

      // Show Success Modal
      setShowSuccessModal(true);
      setTimeout(() => setShowSuccessModal(false), 3000); // Closes after 3 seconds

    } catch (err) {
      console.error(err);
      setFormError(err.response?.data?.message || "Failed to add project.");
    } finally {
      setIsAdding(false);
    }
  };

  // ─── DELETE PROJECT LOGIC ────────────────────────────────────
  const handleDeleteClick = (id) => {
    setProjectToDelete(id); // Opens the confirmation modal
  };

  const confirmDelete = async () => {
    if (!projectToDelete) return;
    
    try {
      setIsDeleting(true);
      await api.delete(`/placement/project/${projectToDelete}`);
      
      // Update UI
      setProjects(prev => prev.filter(p => p._id !== projectToDelete));
      setProjectToDelete(null); // Close modal
    } catch (err) {
      console.error("Failed to delete project", err);
      alert("Failed to delete the project. Please try again.");
    } finally {
      setIsDeleting(false);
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
              <h3 className="text-xl font-bold text-white mb-2">Project Added!</h3>
              <p className="text-sm text-zinc-400 mb-8 leading-relaxed">
                Your portfolio has been updated. This will positively impact your placement readiness score.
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
      {projectToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 max-w-md w-full shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="flex items-start gap-4 mb-6">
              <div className="w-10 h-10 rounded-full bg-red-500/10 flex items-center justify-center shrink-0 mt-1">
                <AlertTriangle className="w-5 h-5 text-red-500" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white mb-1">Delete Project?</h3>
                <p className="text-sm text-zinc-400 leading-relaxed">
                  Are you sure you want to remove this project? This action cannot be undone and may lower your placement score.
                </p>
              </div>
            </div>
            <div className="flex justify-end gap-3 mt-8">
              <button
                onClick={() => setProjectToDelete(null)}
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
                {isDeleting ? <><Loader2 className="w-4 h-4 animate-spin" /> Deleting...</> : "Yes, delete project"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ─── HEADER ───────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">Projects</h1>
          <p className="text-zinc-400 mt-2">Showcase your work to boost your placement score.</p>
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
          {showForm ? "Cancel" : <><Plus className="w-4 h-4" /> Add Project</>}
        </button>
      </div>

      {/* ─── ADD PROJECT FORM ─────────────────────────────────── */}
      {showForm && (
        <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-xl mb-8 animate-in slide-in-from-top-4 fade-in duration-200">
          <h2 className="text-lg font-semibold text-white mb-5 flex items-center gap-2">
            <FolderGit2 className="w-5 h-5 text-blue-500" />
            New Project Details
          </h2>

          {formError && (
            <div className="mb-5 p-3 bg-red-500/10 border border-red-500/20 rounded-lg flex items-start gap-2 text-red-400 text-sm">
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
              <p>{formError}</p>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="md:col-span-2">
              <label className="text-sm font-medium text-zinc-300 mb-1.5 block">Project Title *</label>
              <input
                type="text"
                placeholder="e.g. E-Commerce Platform"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full p-3 rounded-lg bg-zinc-950 border border-zinc-800 text-white focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-all"
              />
            </div>
            
            <div className="md:col-span-2">
              <label className="text-sm font-medium text-zinc-300 mb-1.5 block">Short Description</label>
              <textarea
                placeholder="What does this project do?"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={2}
                className="w-full p-3 rounded-lg bg-zinc-950 border border-zinc-800 text-white focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-all resize-none"
              />
            </div>

            <div>
              <label className="text-sm font-medium text-zinc-300 mb-1.5 block">Tech Stack</label>
              <input
                type="text"
                placeholder="e.g. React, Node.js, MongoDB"
                value={techStack}
                onChange={(e) => setTechStack(e.target.value)}
                className="w-full p-3 rounded-lg bg-zinc-950 border border-zinc-800 text-white focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-all"
              />
            </div>

            <div>
              <label className="text-sm font-medium text-zinc-300 mb-1.5 block flex items-center justify-between">
                <span>Repository URL</span>
                <span className="text-xs text-emerald-400 bg-emerald-400/10 px-2 py-0.5 rounded">+8 pts</span>
              </label>
              <div className="relative">
                <input
                  type="text"
                  placeholder="https://github.com/..."
                  value={githubUrl}
                  onChange={(e) => setGithubUrl(e.target.value)}
                  className="w-full p-3 pl-10 rounded-lg bg-zinc-950 border border-zinc-800 text-white focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-all"
                />
                <GitBranch className="w-4 h-4 text-zinc-500 absolute left-3 top-3.5" />
              </div>
            </div>
          </div>

          <div className="mt-6 flex justify-end">
            <button
              onClick={addProject}
              disabled={isAdding}
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-lg font-medium disabled:opacity-50 transition-colors flex items-center gap-2"
            >
              {isAdding ? <><Loader2 className="w-4 h-4 animate-spin" /> Saving...</> : "Save Project"}
            </button>
          </div>
        </div>
      )}

      {/* ─── PROJECTS LIST ────────────────────────────────────── */}
      {projects.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-zinc-500 border border-dashed border-zinc-800 rounded-xl bg-zinc-900/50">
          <FolderGit2 className="w-12 h-12 mb-4 opacity-20" />
          <p className="text-lg font-medium text-zinc-400">No projects added yet</p>
          <p className="text-sm mt-1 mb-4">Add your technical projects to boost your readiness score.</p>
          <button 
            onClick={() => setShowForm(true)}
            className="text-blue-500 hover:text-blue-400 text-sm font-medium hover:underline"
          >
            Create your first project
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {projects.map(project => (
            <div
              key={project._id}
              className="group bg-zinc-900 border border-zinc-800 p-6 rounded-xl hover:border-zinc-700 transition-all shadow-sm relative flex flex-col"
            >
              <div className="flex justify-between items-start mb-4">
                <h3 className="font-semibold text-lg text-white pr-8">{project.title}</h3>
                
                <button
                  onClick={() => handleDeleteClick(project._id)}
                  className="absolute top-5 right-5 p-2 rounded-md text-zinc-500 hover:text-red-400 hover:bg-red-400/10 opacity-0 group-hover:opacity-100 transition-colors focus:opacity-100"
                  title="Delete Project"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              {project.description && (
                <p className="text-zinc-400 text-sm mb-5 leading-relaxed flex-1">
                  {project.description}
                </p>
              )}

              <div className="mt-auto pt-4 border-t border-zinc-800/50 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                
                {/* Tech Stack Tags */}
                <div className="flex flex-wrap gap-2">
                  {project.techStack ? project.techStack.split(",").map((tech, i) => (
                    <span
                      key={i}
                      className="text-[11px] font-medium uppercase tracking-wider bg-zinc-800/80 border border-zinc-700 text-zinc-300 px-2 py-1 rounded"
                    >
                      {tech.trim()}
                    </span>
                  )) : (
                    <span className="text-xs text-zinc-600 italic">No tech stack listed</span>
                  )}
                </div>

                {/* External Link with URL Fix applied */}
                {project.githubUrl ? (
                  <a
                    href={ensureAbsoluteUrl(project.githubUrl)}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()} // Prevents any layout clicking issues
                    className="inline-flex items-center gap-1.5 text-blue-400 text-sm font-medium hover:text-blue-300 transition-colors shrink-0"
                  >
                    <GitBranch className="w-4 h-4" />
                    Repository
                    <ExternalLink className="w-3 h-3" />
                  </a>
                ) : (
                  <span className="text-zinc-600 text-xs shrink-0">No repo link</span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}