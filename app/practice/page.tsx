import { PageShell } from "@/components/page-shell";
import { PracticeSession } from "@/components/practice-session";

export default function PracticePage() {
  return (
    <PageShell
      eyebrow="练习"
      title="先开口，再慢慢变自然。"
      description="先用文字练起，AI 会继续追问你。等主流程稳定后，再接语音输入。"
    >
      <main className="page-grid">
        <PracticeSession />
      </main>
    </PageShell>
  );
}
