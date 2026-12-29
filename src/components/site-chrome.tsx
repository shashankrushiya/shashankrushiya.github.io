import { contactLinks, site } from "@/data/portfolio";

export const shell = "mx-auto w-full max-w-page px-4 sm:px-8 lg:px-12";
const link = "block py-2 underline underline-offset-4 hover:decoration-[3px]";

export const SkipLink = () => (
  <a href="#main" className="absolute left-4 top-2 z-10 -translate-y-24 bg-ink px-4 py-2 text-sheet focus:translate-y-0">Skip to content</a>
);

export const SiteHeader = () => (
  <header className={`${shell} flex flex-wrap items-center justify-between gap-x-6 py-3`}>
    <p className="py-2 font-bold">{site.name}, SDET</p>
    <nav aria-label="Contact">
      <ul className="flex flex-wrap gap-x-4 sm:gap-x-6">
        {contactLinks.map(({ label, href, isDownload }) => (
          <li key={label}><a href={href} download={isDownload} className={link}>{label}</a></li>
        ))}
      </ul>
    </nav>
  </header>
);

export const SiteFooter = () => (
  <footer className="bg-ink py-20 text-sheet">
    <div className={`${shell} grid gap-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-12`}>
      <h2 className="max-w-[12ch] text-section">Need someone to make the call?</h2>
      <div>
        <p>I’m in Mumbai and open to relocating for SDET and QA automation roles.</p>
        <ul className="mt-6 border-t border-edge">
          {contactLinks.map(({ footerLabel, href, isDownload }) => (
            <li key={footerLabel} className="border-b border-edge"><a href={href} download={isDownload} className={`${link} py-3`}>{footerLabel}</a></li>
          ))}
        </ul>
      </div>
    </div>
  </footer>
);
