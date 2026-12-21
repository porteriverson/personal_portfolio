import type { Metadata } from 'next';
import AgentConnect from '@/components/AgentConnect';

export const metadata: Metadata = {
  title: 'Connect your agent | Porter Iverson',
  description: 'Explore Porter’s experience and projects with your own AI agent.',
};

export default function ConnectPage() {
  return <main className="min-h-screen bg-black px-6 pb-20 pt-32 text-white"><AgentConnect /></main>;
}
