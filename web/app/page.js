/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
/* The address by itself, without a design's code: whoever comes here is told where his design is, and can look at the
   sample. The setup check stands at /setup. */
export default function Front() {
  return (
    <main className="front">
      <img src="/stg-logo.svg" alt="ST Green Energy" />
      <h1>Rooftop solar designs in 3D</h1>
      <p>Your design opens from the link in the message you received from us.</p>
      <a className="go" href="/d/sample">Open a sample design</a>
    </main>
  );
}
