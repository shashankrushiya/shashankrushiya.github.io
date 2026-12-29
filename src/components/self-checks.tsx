"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { type BreakId, usePageState } from "@/components/page-state";
import { shell } from "@/components/site-chrome";
import { site } from "@/data/portfolio";
import { type CheckResult, pageChecks } from "@/lib/page-checks";

const breaks: { id: BreakId; label: string }[] = [
  { id: "alt", label: "Delete my photo’s description" },
  { id: "fade", label: "Fade the text until it’s hard to read" },
  { id: "link", label: "Point a link at nothing" },
  { id: "wide", label: "Push a block off the screen" },
];

// The two halves of a layer that has cracked.
const crackedHalves = [
  { clipPath: "polygon(0 0,100% 0,100% 12%,72% 34%,46% 18%,22% 42%,0 28%)", transform: "translateX(-7px)" },
  { clipPath: "polygon(0 64%,22% 78%,46% 54%,72% 70%,100% 48%,100% 100%,0 100%)", transform: "translateX(9px)" },
];

const getSummary = (results: CheckResult[] | null) => {
  if (!results) return "The checks run once the page has loaded.";
  const failures = results.filter(({ passed }) => !passed).length;
  if (!failures) return `All ${results.length} checks pass. That only means something if they can fail, so break something.`;
  return `${failures} of ${results.length} checks caught it. Press a red button again to repair the page.`;
};

export const SelfChecks = () => {
  const { broken, toggleBreak, call } = usePageState();
  const [results, setResults] = useState<CheckResult[] | null>(null);
  const latestRun = useRef(0);

  const runChecks = useCallback(async () => {
    latestRun.current += 1;
    const thisRun = latestRun.current;
    await document.fonts.ready;
    const nextResults = await Promise.all(pageChecks.map(({ run }) => run()));
    if (thisRun === latestRun.current) setResults(nextResults);
  }, []);

  useEffect(() => { void runChecks(); }, [runChecks, broken, call]);

  useEffect(() => {
    let timer: number;
    const handleResize = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => void runChecks(), 200);
    };
    window.addEventListener("resize", handleResize);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("resize", handleResize);
    };
  }, [runChecks]);

  const fadeable = broken.includes("fade") ? "text-rule" : "text-ink";

  return (
    <section id="break" aria-labelledby="break-title" className="bg-sheet py-20 lg:py-32">
      <div className={`${shell} grid grid-cols-[minmax(0,1fr)] gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]`}>
        <div>
          <h2 id="break-title" className="text-section">Break this page</h2>
          <p className={`mt-6 max-w-[40ch] text-lead ${fadeable}`}>I was a geologist before I was a tester. This is a core log of the page you’re on, checked in your browser just now. Crack a layer and see if I notice.</p>
          <div role="group" aria-label="Pick something to break" className="mt-8 grid max-w-md gap-2">
            {breaks.map(({ id, label }) => (
              <button key={id} type="button" aria-pressed={broken.includes(id)} onClick={() => toggleBreak(id)} className="min-h-[46px] border-2 border-ink px-4 py-2 text-left leading-tight hover:bg-tag active:translate-y-0.5 aria-pressed:border-fail aria-pressed:bg-fail aria-pressed:text-sheet">
                {label}
              </button>
            ))}
          </div>
          <p role="status" aria-atomic="true" className="mt-4 min-h-[3.4rem] max-w-md font-bold">{getSummary(results)}</p>
          <a href={broken.includes("link") ? "#nowhere" : "#question"} className="mt-3 inline-block py-2 underline underline-offset-4 hover:decoration-[3px]">Back to the release decision</a>
          {broken.includes("wide") && <div className="mt-4 w-[calc(100vw+40px)] bg-fail px-4 py-2 text-sheet">This block is too wide on purpose.</div>}
        </div>
        <div className="relative self-start border-4 border-ink bg-sheet">
          <ol aria-label="Checks on this page">
            {pageChecks.map(({ id, name, pattern }, index) => {
              const result = results?.[index];
              const isCracked = result?.passed === false;
              return (
                <li key={id} data-check={id} data-passed={result?.passed ?? "pending"} className="grid min-h-[68px] grid-cols-[40px_minmax(0,1fr)_auto] sm:grid-cols-[112px_minmax(0,1fr)_auto]">
                  <span aria-hidden="true" className={`relative border-b-2 border-r-4 border-ink ${isCracked ? "bg-sheet" : `bg-tag ${pattern}`}`}>
                    {isCracked && crackedHalves.map((half) => <span key={half.clipPath} style={half} className={`absolute inset-0 bg-tag ${pattern}`} />)}
                  </span>
                  <span className="border-b border-rule px-3 py-2.5 sm:px-5">
                    <strong className="block leading-tight">{name}</strong>
                    <span className={`block text-small ${isCracked ? "text-fail" : "text-edge"}`}>{result?.detail ?? "Not run yet"}</span>
                  </span>
                  <span className={`flex min-w-[4.5rem] items-center border-b border-rule px-3 font-bold sm:px-5 ${isCracked ? "text-fail" : ""}`}>{result ? (result.passed ? "Pass" : "Fail") : "Waiting"}</span>
                </li>
              );
            })}
          </ol>
          <div className="border-t-2 border-ink p-4 text-small sm:p-5">
            <p>Not checked here: whether GitHub and LinkedIn are up. Before any change goes live, the page also has to pass <a href={`${site.repo}/tree/main/tests`} className="underline underline-offset-4 hover:decoration-[3px]">a Playwright suite</a>.</p>
          </div>
        </div>
      </div>
    </section>
  );
};
