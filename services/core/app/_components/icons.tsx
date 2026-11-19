import type { JSX, SVGProps } from "react";

/*
 * The complete icon set, from docs/DESIGN-SYSTEM.md section 11.12.
 * 16x16 viewBox, 1.5px stroke, round caps and joins, currentColor.
 * An icon that is not in this union does not exist.
 */
export type IconName =
  | "briefcase"
  | "users"
  | "search"
  | "user"
  | "mail"
  | "calendar"
  | "chevron-down"
  | "chevron-left"
  | "chevron-right"
  | "check"
  | "x"
  | "alert-triangle"
  | "inbox"
  | "log-out";

const paths: Record<IconName, JSX.Element> = {
  briefcase: (
    <>
      <rect x="2.5" y="5.5" width="11" height="8" rx="1.5" />
      <path d="M6 5.5V4a1.5 1.5 0 0 1 1.5-1.5h1A1.5 1.5 0 0 1 10 4v1.5" />
    </>
  ),
  users: (
    <>
      <circle cx="6" cy="5.5" r="2" />
      <path d="M2.5 13c0-2 1.6-3.5 3.5-3.5s3.5 1.5 3.5 3.5" />
      <path d="M10.5 4.2a2 2 0 0 1 0 3.9" />
      <path d="M11 9.6c1.5.4 2.5 1.7 2.5 3.4" />
    </>
  ),
  search: (
    <>
      <circle cx="7" cy="7" r="4" />
      <path d="m10 10 3.5 3.5" />
    </>
  ),
  user: (
    <>
      <circle cx="8" cy="5.5" r="2.5" />
      <path d="M3 13.5c0-2.5 2.2-4 5-4s5 1.5 5 4" />
    </>
  ),
  mail: (
    <>
      <rect x="2.5" y="4" width="11" height="8" rx="1.5" />
      <path d="m3 5 5 4 5-4" />
    </>
  ),
  calendar: (
    <>
      <rect x="2.5" y="3.5" width="11" height="10" rx="1.5" />
      <path d="M2.5 6.5h11" />
      <path d="M5.5 2.5v2" />
      <path d="M10.5 2.5v2" />
    </>
  ),
  "chevron-down": <path d="m4 6.5 4 4 4-4" />,
  "chevron-left": <path d="m9.5 4-4 4 4 4" />,
  "chevron-right": <path d="m6.5 4 4 4-4 4" />,
  check: <path d="m3.5 8.5 3 3 6-7" />,
  x: (
    <>
      <path d="m4 4 8 8" />
      <path d="m12 4-8 8" />
    </>
  ),
  "alert-triangle": (
    <>
      <path d="M8 2.5 14 13H2z" />
      <path d="M8 6.5v3" />
      <path d="M8 11.5h.01" />
    </>
  ),
  inbox: (
    <>
      <path d="M2.5 9.5 4.5 3h7l2 6.5v3h-11z" />
      <path d="M2.5 9.5h3l1 1.5h3l1-1.5h3" />
    </>
  ),
  "log-out": (
    <>
      <path d="M6 13.5H3.5v-11H6" />
      <path d="m10 11 3-3-3-3" />
      <path d="M13 8H6.5" />
    </>
  ),
};

export function Icon({
  name,
  size = 16,
  ...rest
}: { name: IconName; size?: number } & Omit<SVGProps<SVGSVGElement>, "name">) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...rest}
    >
      {paths[name]}
    </svg>
  );
}
