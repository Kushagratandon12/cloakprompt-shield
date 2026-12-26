import type { ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";
import { ShieldCard } from "../../ui/shield-ui";
import { EXTENSION_CREATOR } from "../creator";

const CREATOR_PHOTOS = import.meta.glob<string>("../../branding/creator.{jpg,png}", {
  eager: true,
  import: "default",
  query: "?url",
});

function creatorPhotoUrl(): string | null {
  const urls = Object.values(CREATOR_PHOTOS);
  return urls[0] ?? null;
}

function creatorInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export function AboutCreatorCard() {
  const photo = creatorPhotoUrl();
  const { name, linkedIn, originProject, extensionRepo } = EXTENSION_CREATOR;

  return (
    <ShieldCard title="About the creator">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
        <div className="shrink-0">
          {photo ? (
            <img
              src={photo}
              alt=""
              width={64}
              height={64}
              className="h-16 w-16 rounded-full border border-line object-cover shadow-xs"
            />
          ) : (
            <span className="shield-avatar h-16 w-16 text-lg" aria-hidden>
              {creatorInitials(name)}
            </span>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <p className="text-base font-semibold tracking-tight text-fg">{name}</p>
          <p className="mt-1 text-sm leading-relaxed text-fg-muted">
            Built CloakPrompt Shield as a local-first browser companion for safe AI prompts.
            {" "}
            {originProject.description}
          </p>

          <div className="mt-4 flex flex-wrap gap-2">
            <CreatorLink href={linkedIn}>LinkedIn</CreatorLink>
            <CreatorLink href={originProject.url}>{originProject.title}</CreatorLink>
            <CreatorLink href={extensionRepo.url}>{extensionRepo.title} repo</CreatorLink>
          </div>
        </div>
      </div>

      <div className="shield-divider mt-6 flex flex-wrap items-center gap-x-2 gap-y-1 pt-4 text-xs text-fg-subtle">
        <span>Apache-2.0</span>
        <span aria-hidden>·</span>
        <span>100% Local-First</span>
        <span aria-hidden>·</span>
        <span>Open Source</span>
      </div>
    </ShieldCard>
  );
}

function CreatorLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="group inline-flex h-8 items-center gap-1.5 rounded-lg border border-line-strong bg-surface px-3 text-[13px] font-medium text-fg-2 shadow-xs outline-none transition-colors hover:border-fg-subtle hover:bg-raised hover:text-fg focus-visible:ring-2 focus-visible:ring-accent/40"
    >
      {children}
      <ArrowUpRight
        size={14}
        strokeWidth={2}
        className="text-fg-subtle transition-transform group-hover:-translate-y-px group-hover:translate-x-px group-hover:text-fg-muted"
        aria-hidden
      />
    </a>
  );
}
