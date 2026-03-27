import type { ReactNode } from "react";
import { PortalPageHero } from "@/components/layout/portal-page-hero";

type StudentPortalShellProps = {
  title: string;
  description: string;
  children: ReactNode;
  watermark?: string;
};

export function StudentPortalShell({
  title,
  description,
  children,
  watermark = "SP",
}: StudentPortalShellProps) {
  return (
    <div className="space-y-0">
      <PortalPageHero
        eyebrow="Student Portal"
        title={title}
        description={description}
        watermark={watermark}
      />
      <div className="bg-[#f8fafc] pb-16 pt-8 sm:pb-20">
        <div className="page-shell">{children}</div>
      </div>
    </div>
  );
}
