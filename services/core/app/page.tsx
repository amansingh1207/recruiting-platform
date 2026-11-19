import { redirect } from "next/navigation";

// The recruiter's day starts on the jobs list. /jobs runs the sign-in guard.
export default function HomePage() {
  redirect("/jobs");
}
