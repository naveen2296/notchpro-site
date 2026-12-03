import fs from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { PageHero } from "@/components/layout/PageHero";
import { BASE_PATH } from "@/lib/site";

// The Microsoft Store listing links here (privacy.html). The text is the published policy, kept word for word;
// change it only together with docs/PRIVACY.md in the app repo, and update the date.
export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "NotchPro has no accounts, no ads, no analytics and no telemetry. Your data stays on your PC.",
};

export default function PrivacyPage() {
  const html = fs.readFileSync(path.join(process.cwd(), "content", "legal", "privacy.html"), "utf8").replaceAll("{BASE}", BASE_PATH);
  return (
    <>
      <PageHero eyebrow="Privacy policy" title="Your data stays on your PC." accent={["your", "PC."]} meta="Last updated: 27 November 2026" />
      <section className="pb-28" data-tone="deep">
        <div className="container-x">
          <div className="glass glass-dark max-w-[920px] rounded-[26px] p-6 sm:p-10">
            <div className="prose-np" dangerouslySetInnerHTML={{ __html: html }} />
          </div>
        </div>
      </section>
    </>
  );
}
