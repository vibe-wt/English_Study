import { PageShell } from "@/components/page-shell";
import { PracticeSession } from "@/components/practice-session";

export default function PracticePage() {
  return (
    <PageShell
      eyebrow="Practice"
      title="Speak first. Edit later."
      description="Use a short speaking loop with natural follow-up questions. This MVP starts with text input and is ready for speech later."
    >
      <main className="page-grid">
        <PracticeSession />
      </main>
    </PageShell>
  );
}
