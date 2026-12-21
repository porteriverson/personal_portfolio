// types/project.ts
export interface Project {
  id: number;
  title: string;
  startDate?: string;
  endDate?: string | "Present";
  images: string[];
  description: string;
  technologies: string[];
  demoLink?: string;
  demoLabel?: string;
  appStoreLink?: string;
  repoLink?: string;
  type: 'Personal' | 'Group' | 'Professional';
  tags?: string[];
  status?: 'Live' | 'In Progress' | 'Complete' | 'Prototype' | 'Utility';
  featured?: boolean;
  contributions?: string;
  video?: string;
}
