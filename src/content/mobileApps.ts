import { projectsData } from './projects';

const previews = [
  {
    id: 'counselor', projectId: 16, icon: 'Users', date: 'November 2026–Present',
    image: '/desktop-preview/counselor-icon.webp', color: 'sage',
    summary: 'Thoughtful ministering, organized.',
    screens: [
      { image: '/desktop-preview/counselor-01.webp', title: 'A clear place to start', text: 'The home screen brings upcoming reminders and people who need a visit into one view.' },
      { image: '/desktop-preview/counselor-02.webp', title: 'People, with context', text: 'Browse the people list and open a contact to see the context behind a connection.' },
      { image: '/desktop-preview/counselor-03.webp', title: 'Plan ahead', text: 'A calendar helps keep planned visits and follow-ups organized.' },
      { image: '/desktop-preview/counselor-05.webp', title: 'Remember the interaction', text: 'Record a visit or conversation so the next check-in can be more thoughtful.' },
    ],
    features: ['People & households', 'Visits & reminders', 'Calendar planning', 'Interaction history'],
  },
  {
    id: 'elephrend', projectId: 7, icon: 'Heart', date: undefined,
    image: '/desktop-preview/elephrend-icon.webp', color: 'lilac',
    summary: 'Remember what matters to your people.',
    screens: [
      { image: '/desktop-preview/elephrend-contact-detail.webp', title: 'The details that matter', text: 'A person’s page brings remembered details and interactions together.' },
      { image: '/desktop-preview/elephrend-record.webp', title: 'Capture a thought', text: 'The actual capture screen shows the voice-first experience. This screenshot tour never requests microphone access.' },
      { image: '/desktop-preview/elephrend-ideas.webp', title: 'Turn memories into thoughtfulness', text: 'Keep thoughtful ideas close to the people they belong to.' },
      { image: '/desktop-preview/elephrend-settings.webp', title: 'Made for your iPhone', text: 'Explore the app’s settings and preferences in this original portfolio screenshot.' },
    ],
    features: ['Voice-first capture', 'Personal details', 'Gift ideas', 'On-device data'],
  },
  {
    id: 'turn', projectId: 17, icon: 'RotateCcw', date: 'July 2026', image: '', color: 'yellow',
    summary: 'Game night, without “is it my turn?”',
    screens: [],
    features: ['Host or join a game', 'Shared player roster', 'Turn countdowns', 'Green active-turn screen', 'Pause & reconnect', 'Game-over stats'],
  },
  {
    id: 'cleaner', projectId: 13, icon: 'ImageIcon', date: undefined, image: '', color: 'blue',
    summary: 'Make room, one choice at a time.',
    screens: [],
    features: ['Photos & videos', 'Selected files', 'Contact review', 'Keep or queue', 'Review before confirming', 'No account or tracking'],
  },
] as const;

export const mobileApps = previews.map(preview => {
  const project = projectsData.find(project => project.id === preview.projectId)!;
  return { ...preview, name: project.title, description: project.description, source: project.demoLink || project.repoLink! };
});
