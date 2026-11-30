import React, { useState } from 'react';
import { api, Project } from '../services/api';
import { X, FolderPlus, Sparkles } from 'lucide-react';

interface CreateProjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  onProjectCreated: (p: Project) => void;
}

export const CreateProjectModal: React.FC<CreateProjectModalProps> = ({
  isOpen,
  onClose,
  onProjectCreated
}) => {
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [description, setDescription] = useState('');
  const [runtimeType, setRuntimeType] = useState('static');
  const [entryPoint, setEntryPoint] = useState('index.html');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleNameChange = (val: string) => {
    setName(val);
    const generatedSlug = val.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    setSlug(generatedSlug);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);
    try {
      const created = await api.createProject({
        name,
        slug,
        description,
        runtimeType,
        entryPoint
      });
      onProjectCreated(created);
      onClose();
    } catch (err: any) {
      setError(err.message || 'Failed to create project');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-xl p-4 font-sans">
      <div className="w-full max-w-lg rounded-3xl liquid-glass overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        <div className="px-6 py-4 border-b border-[#00ff66]/15 flex items-center justify-between bg-white/[0.03]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl liquid-badge-green flex items-center justify-center">
              <FolderPlus className="w-4 h-4 text-[#00ff66]" />
            </div>
            <h2 className="text-sm font-bold text-white uppercase tracking-wider">New Repository Workspace</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl liquid-btn-glass text-emerald-100/70 hover:text-[#00ff66] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="p-3 rounded-xl bg-[#00ff66]/10 border border-[#00ff66]/50 text-[#bef264] text-xs font-mono">
              {error}
            </div>
          )}

          <div>
            <label className="block text-[11px] uppercase font-bold tracking-wider text-emerald-200/80 mb-1.5 font-mono">
              Project Name
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => handleNameChange(e.target.value)}
              placeholder="Cloud Release Matrix"
              className="w-full px-4 py-2.5 rounded-xl liquid-input text-white text-sm"
            />
          </div>

          <div>
            <label className="block text-[11px] uppercase font-bold tracking-wider text-emerald-200/80 mb-1.5 font-mono">
              Slug & Repository
            </label>
            <input
              type="text"
              required
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              placeholder="cloud-release-matrix"
              className="w-full px-4 py-2.5 rounded-xl liquid-input text-[#00ff66] text-sm font-mono"
            />
          </div>

          <div>
            <label className="block text-[11px] uppercase font-bold tracking-wider text-emerald-200/80 mb-1.5 font-mono">
              Description
            </label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Production deployment pipeline & IaC stack"
              className="w-full px-4 py-2.5 rounded-xl liquid-input text-white text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] uppercase font-bold tracking-wider text-emerald-200/80 mb-1.5 font-mono">
                Runtime
              </label>
              <select
                value={runtimeType}
                onChange={(e) => {
                  const rt = e.target.value;
                  setRuntimeType(rt);
                  if (rt === 'static') setEntryPoint('index.html');
                  if (rt === 'node') setEntryPoint('server.js');
                  if (rt === 'python') setEntryPoint('app.py');
                  if (rt === 'java') setEntryPoint('Application.java');
                }}
                className="w-full px-4 py-2.5 rounded-xl liquid-input text-white text-sm bg-black/80"
              >
                <option value="static">Static Web (HTML/JS)</option>
                <option value="node">Node / Vite / Express</option>
                <option value="python">Python / Flask / Django</option>
                <option value="java">Java / Spring Boot</option>
                <option value="docker">Docker Microservice</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] uppercase font-bold tracking-wider text-emerald-200/80 mb-1.5 font-mono">
                Entrypoint
              </label>
              <input
                type="text"
                value={entryPoint}
                onChange={(e) => setEntryPoint(e.target.value)}
                placeholder="index.html"
                className="w-full px-4 py-2.5 rounded-xl liquid-input text-emerald-100 text-sm font-mono"
              />
            </div>
          </div>

          <div className="pt-4 flex items-center justify-end gap-3 border-t border-[#00ff66]/15">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl liquid-btn-glass text-xs font-semibold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2.5 rounded-xl liquid-btn-green text-xs font-extrabold flex items-center gap-2 cursor-pointer disabled:opacity-50"
            >
              <Sparkles className="w-3.5 h-3.5" />
              {isSubmitting ? 'Provisioning...' : 'Initialize Workspace'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateProjectModal;
