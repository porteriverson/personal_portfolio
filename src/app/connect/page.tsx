import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Connect your agent | Porter Iverson',
  description: 'Explore Porter’s experience and projects with your own AI agent.',
};

export default function ConnectPage() {
  return (
    <main className="min-h-screen bg-black px-6 pb-20 pt-32 text-white">
      <div className="mx-auto max-w-3xl space-y-10">
        <header className="space-y-4">
          <p className="text-sm font-semibold uppercase tracking-widest text-[#ed7b49]">Explore with your agent</p>
          <h1 className="text-4xl font-bold sm:text-5xl">Get to know my work.</h1>
          <p className="text-lg leading-relaxed text-gray-300">Connect your AI agent to my portfolio to explore my experience, find relevant projects, and take a closer look at what I built.</p>
        </header>
        <section className="space-y-5 rounded-2xl border border-[#2a2f2f] bg-[#141a1a] p-6" aria-labelledby="connect-heading">
          <h2 id="connect-heading" className="text-2xl font-semibold">Connect to my portfolio</h2>
          <ol className="list-decimal space-y-3 pl-5 text-gray-300">
            <li>In an agent app that supports remote MCP servers, find the option to add a server or connector.</li>
            <li>Paste the server URL below. Choose Streamable HTTP if your app asks for a transport.</li>
            <li>No portfolio account or API key is required. Once connected, ask about my work.</li>
          </ol>
          <div className="overflow-x-auto rounded-lg border border-[#3a4141] bg-black p-4">
            <code className="select-all text-sm text-[#ed7b49]">https://porteriverson.com/api/mcp</code>
          </div>
          <p className="text-sm text-gray-400">Connection options depend on your agent app and organization’s settings. This is a connection URL for your agent; opening it in a browser won’t start a chat.</p>
        </section>
        <section className="space-y-4" aria-labelledby="questions-heading">
          <h2 id="questions-heading" className="text-2xl font-semibold">Try asking</h2>
          <ul className="space-y-3 text-gray-300">
            <li>“Summarize Porter’s background and link to the evidence.”</li>
            <li>“Which projects are relevant to a full-stack TypeScript role?”</li>
            <li>“What did Porter contribute to Elephrend, and what technologies did he use?”</li>
            <li>“Find examples of his work with data analysis and machine learning.”</li>
          </ul>
        </section>
        <section className="space-y-3 border-t border-[#2a2f2f] pt-8" aria-labelledby="content-heading">
          <h2 id="content-heading" className="text-2xl font-semibold">What your agent can access</h2>
          <p className="leading-relaxed text-gray-300">My public professional profile, education, résumé experience, and project descriptions—including my stated contributions and links to supporting work. The connection only retrieves information; it cannot access private accounts, send messages, or book meetings.</p>
          <p className="leading-relaxed text-gray-400">Information reflects my published portfolio. Your agent may make mistakes, and anything I haven’t documented remains unknown. Your agent provider’s data policies apply to information it retrieves. For current availability or more detail, <Link href="/resume" className="text-[#ed7b49] underline underline-offset-4">contact me through my résumé page</Link>.</p>
        </section>
      </div>
    </main>
  );
}
