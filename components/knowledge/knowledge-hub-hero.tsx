import { PortalPageHero } from "@/components/layout/portal-page-hero";

export type KnowledgeHubHeroProps = {
  eyebrow: string;
  title: string;
  description: string;
};

export function KnowledgeHubHero({
  eyebrow,
  title,
  description,
}: KnowledgeHubHeroProps) {
  return (
    <PortalPageHero
      eyebrow={eyebrow}
      title={title}
      description={description}
      watermark="KB"
    />
  );
}
