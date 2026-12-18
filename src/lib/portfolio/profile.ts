// Deliberate public, professional subset of the résumé. Keep in sync with
// src/components/resumePage.tsx; never add private account or visitor data here.
export const profile = {
  name: 'Porter Iverson',
  headline: 'Business Analyst | Web Developer | Innovator',
  summary: 'BYU Information Systems student interested in software engineering, web development, business analytics, and product management. Builds technology to solve everyday problems.',
  education: [
    { degree: 'Master of Information Systems Management', institution: 'Brigham Young University', start: '2025-09', expectedGraduation: '2027-04' },
    { degree: 'Bachelor of Science in Information Systems', institution: 'Brigham Young University', start: '2023-09', expectedGraduation: '2027-04' },
  ],
  skills: {
    languages: ['Python', 'JavaScript', 'TypeScript', 'SQL'],
    frontend: ['React', 'Next.js', 'HTML', 'CSS', 'Tailwind CSS'],
    backend: ['Node.js', 'Express.js', 'RESTful APIs', 'Supabase'],
    databases: ['PostgreSQL', 'MySQL'],
    platforms: ['Git', 'AWS', 'Vercel'],
    methodologies: ['Agile', 'Scrum', 'Test-Driven Development'],
  },
  sourceUrl: 'https://porteriverson.com/resume',
  limitations: 'Self-reported portfolio content. Employment marked Present reflects the published résumé, not independently confirmed current employment. Job availability, work authorization, compensation expectations, and relocation preferences are not provided.',
};

export const experience = [
  {
    id: 'student-business-analyst',
    title: 'Student Business Analyst',
    organization: 'Office of Information Technology',
    start: '2025-05',
    endAsPublished: 'Present',
    highlights: [
      'Visualizes data to produce insights and inform decisions.',
      'Builds dashboards to assist technology asset budgeting for five higher education institutions.',
      'Works closely with management to clarify and solve abstract problems.',
    ],
  },
  {
    id: 'freelance-web-developer',
    title: 'Freelance Web Developer',
    organization: 'Freelance',
    start: '2024-11',
    endAsPublished: 'Present',
    highlights: [
      'Builds websites and applications for small businesses, including caterers, tutors, and tour guides.',
      'The published résumé reports an 80% increase in quote requests.',
      'Built functionality for managing international tours of more than 100 high school students.',
      'Participates in agile development cycles.',
    ],
  },
  {
    id: 'systems-manager-producer',
    title: 'Systems Manager/Producer',
    organization: 'The Insurance Center',
    start: '2024-05',
    endAsPublished: '2025-08',
    highlights: [
      'The published résumé reports a 50% increase in prospective clients reached through email and text automation.',
      'Explained insurance information to clients while quoting and selling policies.',
    ],
  },
].map((item) => ({ ...item, sourceUrl: profile.sourceUrl }));
