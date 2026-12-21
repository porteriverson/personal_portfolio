// AboutClientPage.tsx
"use client";
import React, { useState } from "react";
import TimelineList from "@/components/timelineList";
import ContactModal from "@/components/ContactModal";
import { journey } from "@/content/journey";

export default function AboutClientPage() {
  const [showContactModal, setShowContactModal] = useState(false);
  const openContactModal = () => setShowContactModal(true);
  const closeContactModal = () => setShowContactModal(false);



  return (
    <div className="min-h-screen bg-black p-4 flex justify-center">
      <div className="w-full max-w-2xl">
        <div className="mb-8 text-center">
          <h1 className="text-4xl md:text-5xl font-extrabold text-center text-white mb-12">
            Defining Moments
          </h1>
        </div>
        <TimelineList items={journey} onButtonClick={openContactModal} />
      </div>
      <ContactModal
        show={showContactModal}
        onClose={closeContactModal}
      />
    </div>
  );
}
