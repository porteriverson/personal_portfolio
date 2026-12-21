'use client';

import { useEffect, useState } from 'react';
import { Bot } from 'lucide-react';
import Link from 'next/link';

const questions = [
  'Summarize Porter’s background and link to the evidence.',
  'Which projects are relevant to a full-stack TypeScript role?',
  'What did Porter contribute to Elephrend, and what technologies did he use?',
  'Find examples of his work with data analysis and machine learning.',
  'Find published project stories that explain a decision Porter made and what he learned.',
];

export default function AgentConnect({ onContact, desktop = false }: { onContact?: () => void; desktop?: boolean }) {
  const [endpoint, setEndpoint] = useState('');
  const [copyStatus, setCopyStatus] = useState('');

  useEffect(() => {
    const frame = requestAnimationFrame(() => setEndpoint(`${window.location.origin}/api/mcp`));
    return () => cancelAnimationFrame(frame);
  }, []);

  const local = endpoint.startsWith('http://localhost:') || endpoint.startsWith('http://127.0.0.1:');
  const copyAddress = async () => {
    try {
      await navigator.clipboard.writeText(endpoint);
      setCopyStatus('Server URL copied.');
    } catch {
      setCopyStatus('Select the server URL above and copy it manually.');
    }
  };

  return (
    <div className={desktop ? "content-page agent-connect" : "agent-classic agent-connect"}>
      <header className="agent-connect-intro">
        <span className="agent-connect-emblem" aria-hidden="true"><Bot size={30} strokeWidth={1.5} /></span>
        <span className="eyebrow">Bring your own agent</span>
        <h2>Get to know my work.</h2>
        <p>Let your agent explore my experience, find relevant projects, and take a closer look at what I built.</p>
      </header>

      <section className="agent-connection-card" aria-labelledby="agent-setup-heading">
        <h3 id="agent-setup-heading">Connect to my portfolio</h3>
        <ol>
          <li>In an agent app that supports remote MCP servers, add a server or connector.</li>
          <li>Paste this server URL. Choose Streamable HTTP if your app asks for a transport.</li>
          <li>No portfolio account or API key is required. Once connected, ask about my work.</li>
        </ol>
        <div className="agent-server-address">
          <code aria-label="MCP server URL">{endpoint || 'Loading server address…'}</code>
          <button className="primary-button" onClick={copyAddress} disabled={!endpoint}>Copy URL</button>
        </div>
        <p className="agent-copy-status" role="status" aria-live="polite">{copyStatus}</p>
        {local && <p className="agent-local-note">You’re on the local preview. This URL is for agents running on your computer. Hosted agents need the deployed HTTPS server URL.</p>}
        <p className="agent-connection-note">Connection options depend on your agent app and organization’s settings. Opening the URL in a browser won’t start a chat.</p>
      </section>

      <section aria-labelledby="agent-questions-heading">
        <h3 id="agent-questions-heading">Try asking</h3>
        <ul className="agent-example-questions">{questions.map((question) => <li key={question}>“{question}”</li>)}</ul>
      </section>

      <section className="agent-access-note" aria-labelledby="agent-access-heading">
        <h3 id="agent-access-heading">What your agent can access</h3>
        <p>My public professional profile, education, résumé experience, project descriptions, and published articles, including my stated contributions and source links. This connection only retrieves information; it cannot access private accounts, send messages, or book meetings.</p>
        <p>Information reflects my published portfolio. Your agent may make mistakes, and its provider’s data policies apply to anything it retrieves.</p>
        {onContact ? <button className="text-button" onClick={onContact}>Ask me about current availability or anything else →</button> : <Link href="/resume">Contact me through my résumé page →</Link>}
      </section>
    </div>
  );
}
