import Link from "next/link";
import { ShaderGradient } from "@/components/fx/ShaderGradient";

export default function NotFound() {
  return (
    <section className="relative isolate grid min-h-[86vh] place-items-center overflow-hidden px-6 text-center" data-island="Not found">
      <ShaderGradient className="absolute inset-0 -z-10 opacity-60" />
      <div aria-hidden className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(5,6,15,.2),#05060f)]" />
      <div>
        <div className="eyebrow">Error 404</div>
        <h1 className="mt-4 text-[clamp(48px,9vw,120px)] font-semibold leading-[0.95] tracking-[-0.05em]">
          Nothing <span className="font-serif font-normal italic text-aurora">here.</span>
        </h1>
        <p className="mx-auto mt-6 max-w-[44ch] text-[17px] text-ink/65">
          This page tucked itself away, like the island when you move the mouse off it.
        </p>
        <Link href="/" className="mt-9 inline-flex h-12 items-center rounded-[26px] bg-white px-5 text-[15px] font-semibold text-[#0a0b1d] transition hover:bg-[#e8fbff]">
          Back to the home page
        </Link>
      </div>
    </section>
  );
}
