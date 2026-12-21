'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { Project } from '@/lib/portfolio/types';
import { formatProjectTimeframe } from '@/lib/portfolio/projectDates';

interface ProjectModalProps {
  project: Project | null;
  onClose: () => void;
}

const ProjectModal: React.FC<ProjectModalProps> = ({ project, onClose }) => {
  const [imageSelection, setImageSelection] = useState<{
    projectId: number;
    imageIndex: number;
  } | null>(null);

  if (!project) return null;

  const currentImageIndex =
    imageSelection?.projectId === project.id ? imageSelection.imageIndex : 0;
  const timeframe = formatProjectTimeframe(project);

  const nextImage = () => {
    setImageSelection({
      projectId: project.id,
      imageIndex: (currentImageIndex + 1) % project.images.length,
    });
  };

  const prevImage = () => {
    setImageSelection({
      projectId: project.id,
      imageIndex: (currentImageIndex - 1 + project.images.length) % project.images.length,
    });
  };

  const showNavigationButtons = project.images.length > 1;
  const demoLink =
    project.demoLink && project.demoLink !== '#'
      ? project.demoLink
      : undefined;
  const appStoreLink = project.appStoreLink || undefined;
  const videoLink = project.video || undefined;
  const hasProjectLinks = Boolean(
    demoLink || appStoreLink || videoLink || project.repoLink,
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 backdrop-blur-sm sm:p-6" role="presentation">
      <div role="dialog" aria-modal="true" aria-labelledby="project-window-title" className="relative flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-xl border border-white/15 bg-[#202626] shadow-[0_32px_100px_rgba(0,0,0,0.65)]">
        <div className="flex h-12 shrink-0 items-center justify-between border-b border-white/10 bg-[#171c1c] px-4">
          <div className="flex items-center gap-2.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#ff6258]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#f4bf4f]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#38c95f]" />
            <span className="ml-3 truncate text-xs font-medium text-gray-400">Project file — {project.title}</span>
          </div>
          <button onClick={onClose} className="rounded-md px-2 py-1 text-xs font-medium text-gray-400 transition-colors hover:bg-white/10 hover:text-white" aria-label="Close project window">Close <span aria-hidden="true">×</span></button>
        </div>

        {/* Modal Header with Image Carousel */}
        <div className="relative flex h-[42vh] min-h-[16rem] max-h-[34rem] w-full shrink-0 items-center justify-center overflow-hidden bg-[#202525]">
          <Image
            src={project.images[currentImageIndex]}
            alt={project.title}
            fill
            className="object-contain p-4"
            priority
          />

          {/* Navigation Buttons for Carousel */}
          {showNavigationButtons && (
            <>
              <button
                onClick={prevImage}
                className="absolute left-4 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/75 text-white p-2 rounded-full transition-colors duration-200 z-10"
                aria-label="Previous image"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-6 w-6"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M15 19l-7-7 7-7"
                  />
                </svg>
              </button>
              <button
                onClick={nextImage}
                className="absolute right-4 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/75 text-white p-2 rounded-full transition-colors duration-200 z-10"
                aria-label="Next image"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-6 w-6"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 5l7 7-7 7"
                  />
                </svg>
              </button>
            </>
          )}

          <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-black/70 to-transparent"></div>
          <div className="absolute bottom-4 left-4 p-2 text-white">
            <h2 id="project-window-title" className="text-3xl font-extrabold md:text-4xl">
              {project.title}
            </h2>
            <div className="mt-2 flex flex-wrap gap-2 text-sm md:text-base">
              <span className="rounded-full bg-[#ed7b49] px-3 py-1">{project.type} Project</span>
              {project.tags?.map((tag) => (
                <span key={tag} className="rounded-full bg-[#202525] px-3 py-1">{tag}</span>
              ))}
            </div>
            {project.status && (
              <p className="mt-2 text-sm font-semibold uppercase tracking-wider text-gray-200">
                {project.status}
              </p>
            )}
            <p className="text-md md:text-lg">{timeframe}</p>
          </div>
        </div>

        {/* Modal Body */}
        <div className="min-h-0 flex-1 space-y-6 overflow-y-auto p-6 text-gray-400 md:p-8">
          <div>
            <h3 className="text-2xl font-bold mb-2 text-white">
              Project Overview
            </h3>
            <p className="text-md">{project.description}</p>
          </div>
          {project.contributions && (
            <div>
              <h3 className="text-2xl font-bold mb-2 text-white">
                {project.type === 'Personal'
                  ? 'Key Elements'
                  : 'My Contributions'}
              </h3>
              <p className="text-md">{project.contributions}</p>
            </div>
          )}

          <div>
            <h3 className="text-2xl font-bold mb-2 text-white">
              Technologies Used
            </h3>
            <div className="flex flex-wrap gap-2">
              {project.technologies.map((tech, index) => (
                <span
                  key={index}
                  className="bg-[#202525] text-white px-3 py-1 rounded-full text-sm font-medium"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>

          {hasProjectLinks && (
            <div className="flex flex-col gap-4 md:flex-row">
              {(demoLink || videoLink) && (
                <a
                  href={demoLink || videoLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 rounded-full bg-[#ed7b49] px-6 py-3 text-center font-semibold text-white transition-colors duration-200 hover:bg-opacity-80"
                >
                  {demoLink
                    ? project.demoLabel || 'Live Demo'
                    : 'Recorded Demo'}
                </a>
              )}
              {appStoreLink && (
                <a
                  href={appStoreLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 rounded-full bg-[#202525] px-6 py-3 text-center font-semibold text-white transition-colors duration-200 hover:bg-opacity-80"
                >
                  Download on the App Store
                </a>
              )}
              {project.repoLink && (
                <a
                  href={project.repoLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 text-center bg-[#202525] text-white font-semibold py-3 px-6 rounded-full hover:bg-opacity-80 transition-colors duration-200"
                >
                  View Code
                </a>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProjectModal;
