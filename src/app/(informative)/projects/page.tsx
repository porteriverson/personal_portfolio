'use client';

import React, { useState } from 'react';
import { BriefcaseBusiness, CalendarDays, Code2, Folder, FolderOpen, Users, UserRound, Layers3, ArrowUpDown, type LucideIcon } from 'lucide-react';
import type { Project } from '@/lib/portfolio/types';
import { projectsData } from '@/content/projects';
import ProjectModal from './components/ProjectModal';
import { formatProjectTimeframe } from '@/lib/portfolio/projectDates';

type ProjectFilter = 'All' | Project['type'];

const projectFilters: { label: ProjectFilter; icon: LucideIcon; description: string }[] = [
  { label: 'All', icon: Layers3, description: 'Every project' },
  { label: 'Personal', icon: UserRound, description: 'Made for my own ideas' },
  { label: 'Professional', icon: BriefcaseBusiness, description: 'Client and work projects' },
  { label: 'Group', icon: Users, description: 'Built with a team' },
];

const ProjectsPage: React.FC = () => {
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [activeFilter, setActiveFilter] = useState<ProjectFilter>('All');
  const filteredProjects = projectsData.filter(
    (project) => activeFilter === 'All' || project.type === activeFilter,
  );

  const countFor = (filter: ProjectFilter) =>
    filter === 'All' ? projectsData.length : projectsData.filter((project) => project.type === filter).length;

  return (
    <main className="min-h-screen bg-[#141a1a] px-4 pb-16 pt-24 font-sans text-white sm:px-8">
      <div className="mx-auto max-w-7xl">
        <header className="mb-8">
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.24em] text-[#ed7b49]">Portfolio / Archive</p>
          <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">Projects</h1>
          <p className="mt-3 max-w-2xl text-gray-400">Browse the work by folder. Open a project to see its story, images, and tech stack.</p>
        </header>

        <section className="overflow-hidden rounded-2xl border border-white/10 bg-[#1b2222] shadow-2xl shadow-black/20" aria-label="Project explorer">
          <div className="flex min-h-[34rem] flex-col md:flex-row">
            <aside className="border-b border-white/10 bg-[#171d1d] p-4 md:w-64 md:shrink-0 md:border-b-0 md:border-r" aria-label="Project folders">
              <div className="mb-4 flex items-center gap-2 px-2 text-xs font-bold uppercase tracking-[0.16em] text-gray-500">
                <FolderOpen size={15} aria-hidden="true" /> Folders
              </div>
              <nav className="grid grid-cols-2 gap-2 md:grid-cols-1" aria-label="Filter projects by type">
                {projectFilters.map(({ label, icon: Icon, description }) => {
                  const active = activeFilter === label;
                  return (
                    <button
                      key={label}
                      type="button"
                      onClick={() => setActiveFilter(label)}
                      aria-pressed={active}
                      className={`flex min-w-0 items-center gap-3 rounded-xl px-3 py-3 text-left transition-colors ${active ? 'bg-[#ed7b49]/15 text-white ring-1 ring-inset ring-[#ed7b49]/30' : 'text-gray-400 hover:bg-white/5 hover:text-white'}`}
                    >
                      <Icon size={18} className={active ? 'text-[#ed7b49]' : 'text-gray-500'} aria-hidden="true" />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-semibold">{label === 'All' ? 'All projects' : label}</span>
                        <span className="hidden truncate text-xs text-gray-500 md:block">{description}</span>
                      </span>
                      <span className="rounded-md bg-black/20 px-2 py-0.5 text-xs tabular-nums text-gray-400">{countFor(label)}</span>
                    </button>
                  );
                })}
              </nav>
              <div className="mt-6 hidden rounded-xl border border-white/5 bg-[#1b2222] p-3 text-xs leading-relaxed text-gray-500 md:block">
                <p className="font-semibold text-gray-300">Tip</p>
                <p className="mt-1">Select a row to open its project window.</p>
              </div>
            </aside>

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-4 py-4 sm:px-6">
                <div className="flex items-center gap-2 text-sm text-gray-400">
                  <Folder size={16} className="text-[#ed7b49]" aria-hidden="true" />
                  <span>Projects</span><span className="text-gray-600">/</span><span className="font-semibold text-white">{activeFilter === 'All' ? 'All projects' : activeFilter}</span>
                </div>
                <div className="text-xs text-gray-500">{filteredProjects.length} items</div>
              </div>

              <div className="hidden grid-cols-[minmax(15rem,1fr)_8rem_8rem_11rem] items-center gap-4 border-b border-white/10 bg-white/[0.025] px-6 py-3 text-[11px] font-bold uppercase tracking-[0.14em] text-gray-500 sm:grid">
                <span className="flex items-center gap-2"><Code2 size={14} /> Name <ArrowUpDown size={12} className="opacity-50" /></span>
                <span>Category</span><span>Status</span><span className="flex items-center gap-2"><CalendarDays size={14} /> Dates</span>
              </div>

              <div className="divide-y divide-white/[0.06]">
                {filteredProjects.map((project) => (
                  <button
                    key={project.id}
                    type="button"
                    onClick={() => setSelectedProject(project)}
                    aria-label={`Open ${project.title}`}
                    className="group grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 px-4 py-4 text-left transition-colors hover:bg-white/[0.045] focus-visible:bg-white/[0.045] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#ed7b49] sm:grid-cols-[minmax(15rem,1fr)_8rem_8rem_11rem] sm:gap-4 sm:px-6"
                  >
                    <span className="flex min-w-0 items-center gap-3">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-white/5 bg-[#252d2d] text-[#ed9a72] group-hover:bg-[#ed7b49]/15"><Code2 size={18} aria-hidden="true" /></span>
                      <span className="min-w-0">
                        <span className="block truncate font-semibold text-gray-100 group-hover:text-white">{project.title}</span>
                        <span className="mt-0.5 block truncate text-xs text-gray-500 sm:hidden">{project.type} · {formatProjectTimeframe(project)}</span>
                      </span>
                    </span>
                    <span className="hidden text-sm text-gray-400 sm:block">{project.type}</span>
                    <span className="hidden sm:block">
                      {project.status ? <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${project.status === 'Live' ? 'bg-emerald-400/10 text-emerald-300' : project.status === 'In Progress' ? 'bg-amber-300/10 text-amber-200' : 'bg-white/[0.06] text-gray-400'}`}><span className="h-1.5 w-1.5 rounded-full bg-current" />{project.status}</span> : <span className="text-sm text-gray-600">—</span>}
                    </span>
                    <span className="hidden text-sm text-gray-400 sm:block">{formatProjectTimeframe(project)}</span>
                    <span className="text-xs text-gray-500 sm:hidden">Open ↗</span>
                  </button>
                ))}
                {filteredProjects.length === 0 && <p className="px-6 py-16 text-center text-sm text-gray-500">No projects in this folder yet.</p>}
              </div>
              <div className="border-t border-white/10 px-4 py-3 text-xs text-gray-600 sm:px-6">Showing {filteredProjects.length} of {projectsData.length} projects</div>
            </div>
          </div>
        </section>
      </div>

      {selectedProject && <ProjectModal project={selectedProject} onClose={() => setSelectedProject(null)} />}
    </main>
  );
};

export default ProjectsPage;
