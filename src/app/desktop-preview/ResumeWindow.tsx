import ResumeContent from '@/components/ResumeContent';

export default function ResumeWindow({ onContact }: { onContact: () => void }) {
  return <ResumeContent desktop onContact={onContact} />;
}
