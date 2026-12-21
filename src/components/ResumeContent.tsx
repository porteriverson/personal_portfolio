import Image from 'next/image';
import { additionalExperience, experience, introduction, profile } from '@/content/profile';
import { siteContactLinks } from './siteConfig';

export function formatResumeDate(value: string) {
  return value === 'Present' ? value : new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${value}-01`));
}

const skillLabels: Record<string, string> = { languages: 'Programming Languages', frontend: 'Frontend', backend: 'Backend', databases: 'Databases', platforms: 'Tools & Platforms', methodologies: 'Methodologies' };

export default function ResumeContent({ onContact, desktop = false }: { onContact: () => void; desktop?: boolean }) {
  const Heading = desktop ? 'h3' : 'h2';
  const Title = desktop ? 'h2' : 'h1';
  const sectionClass = desktop ? undefined : 'mb-8';
  const headingClass = desktop ? undefined : 'text-2xl font-bold text-[#ed7b49] mb-4';
  const itemClass = desktop ? undefined : 'mb-6';
  return <article className={desktop ? 'resume-paper' : 'max-w-4xl mx-auto bg-[#141a1a] p-6 sm:p-10 rounded-lg text-gray-300 leading-relaxed'}>
    <header className={desktop ? undefined : 'flex justify-between gap-6 mb-6'}>
      <div>
        <Title className={desktop ? undefined : 'text-4xl font-bold text-white'}>{profile.name}</Title>
        <p>{profile.headline}</p>
        <div className={desktop ? undefined : 'flex gap-4 mt-4 text-[#ed7b49]'}>
          <button onClick={onContact}>Contact Me</button>
          <a href={siteContactLinks.resume} download="Porter_Iverson_Resume.pdf">Download PDF</a>
        </div>
      </div>
      <Image src={introduction.portrait} alt={`${profile.name}'s headshot`} width={150} height={150} className={desktop ? undefined : 'rounded-full object-cover w-24 h-24 sm:w-36 sm:h-36'} />
    </header>
    <section className={sectionClass}><Heading className={headingClass}>Summary</Heading><p>{profile.summary}</p></section>
    <section className={sectionClass}><Heading className={headingClass}>Experience</Heading>
      {experience.map(role => <div key={role.id} className={itemClass}>
        <h4 className={desktop ? undefined : 'text-xl font-semibold text-white'}>{role.title}</h4>
        <p>{role.organization}</p><p>{formatResumeDate(role.start)} – {formatResumeDate(role.endAsPublished)}</p>
        <ul className={desktop ? undefined : 'list-disc pl-5 mt-2'}>{role.highlights.map(text => <li key={text}>{text}</li>)}</ul>
      </div>)}
    </section>
    <section className={sectionClass}><Heading className={headingClass}>Education</Heading>
      {profile.education.map(item => <div key={item.degree} className={itemClass}><h4 className={desktop ? undefined : 'text-xl font-semibold text-white'}>{item.degree}</h4><p>{item.institution}</p><p>{formatResumeDate(item.start)} – {formatResumeDate(item.expectedGraduation)} (expected)</p></div>)}
    </section>
    <section className={sectionClass}><Heading className={headingClass}>Skills</Heading><div className={desktop ? undefined : 'grid sm:grid-cols-2 gap-4'}>
      {Object.entries(profile.skills).map(([key, items]) => <div key={key}><h4 className="font-semibold">{skillLabels[key]}</h4><p>{items.join(', ')}</p></div>)}
    </div></section>
    <section className={sectionClass}><Heading className={headingClass}>Additional Experience</Heading><div className={desktop ? undefined : 'grid sm:grid-cols-3 gap-4'}>
      {additionalExperience.map(group => <div key={group.title}><h4 className="font-semibold">{group.title}</h4><ul className={desktop ? undefined : 'list-disc pl-5'}>{group.items.map(item => <li key={item}>{item}</li>)}</ul></div>)}
    </div></section>
  </article>;
}
