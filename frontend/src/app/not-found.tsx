import { NotFoundContent } from "@/components/layout/not-found-content";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";

export default function NotFound() {
  return (
    <>
      <SiteHeader />

      <main className="flex-1">
        <NotFoundContent />
      </main>

      <SiteFooter />
    </>
  );
}
