import type { ComponentType, SVGProps } from "react";
import type { PlatformId } from "@cloakprompt/shared";
import brandIcon from "../branding/logo.png";

type IconProps = SVGProps<SVGSVGElement>;

const base = "shrink-0";

/** CloakPrompt Shield brand mark from `branding/logo.png` (toolbar: `yarn icons`). */
export function BrandMark({
  className = "",
  size = 32,
  glow = false,
}: {
  className?: string;
  size?: number;
  glow?: boolean;
}) {
  return (
    <img
      src={brandIcon}
      alt=""
      width={size}
      height={size}
      draggable={false}
      className={`${base} rounded-[22%] object-cover ${glow ? "shield-brand-glow" : ""} ${className}`}
      aria-hidden
    />
  );
}

/** @deprecated Use `BrandMark` for product chrome; kept for legacy SVG contexts. */
export function ShieldIcon({ className = "", ...props }: IconProps) {
  return (
    <svg
      className={`${base} ${className}`}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      aria-hidden
      {...props}
    >
      <path d="M12 3 4 6.5v6.9c0 4.1 3.2 7.9 8 9.1 4.8-1.2 8-5 8-9.1V6.5L12 3z" />
      <path d="m9.5 12.5 2 2 3.5-4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function ChatGptMark({ className = "", ...props }: IconProps) {
  return (
    <svg
      className={`${base} ${className}`}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      aria-hidden
      {...props}
    >
      {[0, 60, 120].map((deg) => (
        <rect key={deg} x="8.25" y="3" width="7.5" height="18" rx="3.75" transform={`rotate(${deg} 12 12)`} />
      ))}
    </svg>
  );
}

function GeminiMark({ className = "", ...props }: IconProps) {
  return (
    <svg className={`${base} ${className}`} viewBox="0 0 24 24" fill="currentColor" aria-hidden {...props}>
      <path d="M12 2c.6 5.4 4.6 9.4 10 10-5.4.6-9.4 4.6-10 10-.6-5.4-4.6-9.4-10-10 5.4-.6 9.4-4.6 10-10z" />
    </svg>
  );
}

function ClaudeMark({ className = "", ...props }: IconProps) {
  const rays = [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330];
  return (
    <svg
      className={`${base} ${className}`}
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      aria-hidden
      {...props}
    >
      {rays.map((deg, i) => (
        <line key={deg} x1="12" y1="12" x2="12" y2={i % 2 ? 4.5 : 2.5} transform={`rotate(${deg} 12 12)`} />
      ))}
    </svg>
  );
}

export const PLATFORM_MARKS: Record<PlatformId, ComponentType<IconProps>> = {
  chatgpt: ChatGptMark,
  gemini: GeminiMark,
  claude: ClaudeMark,
};