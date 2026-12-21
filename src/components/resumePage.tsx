'use client';
import { useState } from 'react';
import ContactModal from './ContactModal';
import ResumeContent from './ResumeContent';

export default function ResumePage() {
  const [showContactModal, setShowContactModal] = useState(false);
  return <div className="min-h-screen bg-black p-4 pt-28 pb-12">
    <ResumeContent onContact={() => setShowContactModal(true)} />
    <ContactModal show={showContactModal} onClose={() => setShowContactModal(false)} />
  </div>;
}
