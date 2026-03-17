import type { ReactNode } from "react";

import { Navigation } from "@/components/navigation";

interface PageShellProps {
  eyebrow: string;
  title: string;
  description: string;
  children: ReactNode;
}

export function PageShell({ eyebrow, title, description, children }: PageShellProps) {
  return (
    <div className="app-shell">
      <div className="device-frame">
        <div className="device-bezel">
          <div className="device-screen">
            <div className="status-bar">
              <span>9:41</span>
              <div className="status-bar-icons" aria-hidden="true">
                <span>5G</span>
                <span>88%</span>
              </div>
            </div>
            <div className="dynamic-island" aria-hidden="true" />
            <div className="app-frame">
              <header className="app-header">
                <div>
                  <p className="eyebrow">{eyebrow}</p>
                  <h1>{title}</h1>
                  <p className="page-description">{description}</p>
                </div>
              </header>
              <div className="app-content">{children}</div>
              <Navigation />
            </div>
            <div className="home-indicator" aria-hidden="true" />
          </div>
        </div>
      </div>
    </div>
  );
}
