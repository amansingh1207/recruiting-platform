export function initials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "";
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[1][0]).toUpperCase();
}

export function formatDate(value: string | Date): string {
  const date = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return "Unknown";
  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function relativeTime(value: string | Date): string {
  const date = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return "Unknown";
  const diff = Date.now() - date.getTime();
  const minutes = Math.round(diff / 60_000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.round(hours / 24);
  if (days < 7) return `${days}d ago`;
  return formatDate(date);
}

/** Label for a user we only know by email, e.g. recruiter1@northwind.test -> "Recruiter 1". */
export function personLabel(email: string | null | undefined): string {
  if (!email) return "Teammate";
  const local = email.split("@")[0] ?? "";
  const match = /^([a-z]+)(\d*)$/i.exec(local);
  if (!match) return local;
  const word = match[1].charAt(0).toUpperCase() + match[1].slice(1);
  return match[2] ? `${word} ${match[2]}` : word;
}

/** Workspace label from the signed-in email domain: admin@northwind.test -> "Northwind". */
export function workspaceLabel(email: string | null | undefined): string {
  if (!email) return "Workspace";
  const domain = email.split("@")[1] ?? "";
  const first = domain.split(".")[0] ?? "";
  if (!first) return "Workspace";
  return first.charAt(0).toUpperCase() + first.slice(1);
}
