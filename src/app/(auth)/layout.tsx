import { Poster } from "@/components/marketing/poster";
import { templates } from "@/components/marketing/poster-data";
import { Logo } from "@/components/logo";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
      <main className="flex flex-col px-6 py-8 sm:px-12">
        <Logo />
        <div className="m-auto w-full max-w-sm py-12">{children}</div>
      </main>
      <aside aria-hidden className="hidden items-center justify-center overflow-hidden border-l bg-card lg:flex">
        <div className="flex w-[125%] shrink-0 -rotate-6 items-center justify-center gap-6">
          <div className="grid w-64 gap-6"><Poster template={templates[2]} lang="ta" ratio={0.8} /><Poster template={templates[3]} lang="en" ratio={1} /></div>
          <div className="grid w-64 gap-6"><Poster template={templates[1]} lang="en" ratio={1} /><Poster template={templates[0]} lang="si" ratio={0.8} /></div>
        </div>
      </aside>
    </div>
  );
}
