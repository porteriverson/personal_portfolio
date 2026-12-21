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
      'Increased quote requests by 80%.',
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
      'Increased prospective clients reached by 50% through email and text automation.',
      'Explained insurance information to clients while quoting and selling policies.',
    ],
  },
].map((item) => ({ ...item, sourceUrl: profile.sourceUrl }));

// Website-only sections. These are deliberately excluded from the MCP profile.
export const additionalExperience = [
  { title: 'Leadership Roles', items: ['Student Body President, Fremont High School', '3 time Captain of High School Varsity Soccer Team', 'Leadership Group of BYU Men’s Soccer Team'] },
  { title: 'Languages', items: ['English (native)', 'Spanish, Advanced-Low (ACTFL)'] },
  { title: 'Awards', items: ['Citizenship Award, 2020', 'Men’s Soccer MVP, 2019', 'Eagle Scout, 2018'] },
];

export const introduction = {
  greeting: 'I’m Porter.',
  text: 'I’m a BYU student pursuing a master’s degree in Information Systems Management. I enjoy building technology that solves problems and improves people’s lives.',
  portrait: '/Iverson,Porter.png',
};
