import type { Metadata } from 'next';
import Desktop from './Desktop';

export const metadata: Metadata = {
  title: 'Porter OS · Desktop Preview',
  description: 'A little desktop for exploring Porter Iverson’s projects, story, and apps.',
  robots: { index: false, follow: false },
};

export default function DesktopPreview() {
  return <Desktop />;
}
