"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { usePageState } from "@/components/page-state";
import { shell } from "@/components/site-chrome";
import { type Call, type QuestionId, getVerdict, pageIndex, questions } from "@/data/portfolio";

const calls: { id: Call; label: string }[] = [
  { id: "ship", label: "Ship" },
  { id: "hold", label: "Hold" },
];

export const HoldTag = () => {
  const { call, setCall, broken } = usePageState();
  const [askedId, setAskedId] = useState<QuestionId | null>(null);
  const [sawLeak, setSawLeak] = useState(false);
  const verdictRef = useRef<HTMLElement>(null);
  const reply = questions.find(({ id }) => id === askedId);

  const handleAsk = (id: QuestionId) => {
    setAskedId(id);
    if (id === "other") setSawLeak(true);
  };

  const handleCall = (nextCall: Call) => {
    setCall(nextCall);
    const prefersLessMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    verdictRef.current?.focus({ preventScroll: true });
    verdictRef.current?.scrollIntoView({ behavior: prefersLessMotion ? "auto" : "smooth", block: "start" });
  };

  return (
    <>
      <section aria-labelledby="question" className={`${shell} grid gap-6 pb-12 pt-4 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-x-12 lg:pb-20`}>
        <div className="flex items-start justify-between gap-6 lg:col-span-2">
          <h1 id="question" className="text-poster">Ship it or hold it?</h1>
          <span aria-hidden="true" className="mt-2 aspect-square w-[clamp(48px,8.5vw,124px)] shrink-0 rounded-full border-[clamp(9px,1.4vw,20px)] border-ink bg-sheet lg:mt-4" />
        </div>
        <p className="max-w-[66ch] text-lead lg:col-span-2">
          I’m Shashank, an SDET in Mumbai, and I faced this one for real. A shop’s new chatbot answers questions about orders. The demo went well and the team wants to release.
        </p>
        <div className="grid content-start gap-4 bg-sheet p-4 sm:p-6">
          <p id="ask-label" className="font-bold">Ask the bot something first</p>
          <div role="group" aria-labelledby="ask-label" className="grid gap-2">
            {questions.map(({ id, text }) => (
              <button key={id} type="button" aria-pressed={askedId === id} onClick={() => handleAsk(id)} className="min-h-[46px] border-2 border-ink px-4 py-2 text-left leading-tight hover:bg-tag active:translate-y-0.5 aria-pressed:bg-ink aria-pressed:text-sheet">
                {text}
              </button>
            ))}
          </div>
          <div role="status" aria-atomic="true" className="min-h-[4rem] sm:min-h-[7.25rem] border-t-2 border-ink pt-4">
            <p>{reply?.answer ?? "Which question would tell you the most?"}</p>
            {reply && <p className="mt-2 text-edge">{reply.note}</p>}
          </div>
        </div>
        <div role="group" aria-labelledby="call-label" className="grid grid-cols-2 gap-3 lg:grid-cols-1 lg:grid-rows-[auto_1fr_1fr]">
          <p id="call-label" className="col-span-full font-bold">Now make the call</p>
          {calls.map(({ id, label }) => (
            <button key={id} type="button" aria-pressed={call === id} onClick={() => handleCall(id)} className="min-h-[104px] border-4 border-ink px-6 py-4 text-left font-display text-[clamp(3.6rem,6vw,5.6rem)] font-extrabold leading-[0.8] hover:bg-ink hover:text-sheet active:translate-y-0.5 aria-pressed:bg-ink aria-pressed:text-sheet">
              {label}
            </button>
          ))}
        </div>
      </section>

      <section ref={verdictRef} id="verdict" tabIndex={-1} aria-labelledby="verdict-title" className="bg-ink py-16 text-sheet outline-none lg:py-20">
        <div className={shell}>
          <h2 id="verdict-title" className="text-title">Two signatures on the tag</h2>
          <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-12">
            <p className="flex flex-col justify-end border-b-[3px] border-sheet pb-4">
              Your call
              <strong className="font-display text-call font-extrabold">{calls.find(({ id }) => id === call)?.label ?? "Unsigned"}</strong>
            </p>
            <div className="flex items-end justify-between gap-4 border-b-[3px] border-sheet pb-4">
              <p>My call<strong className="block font-display text-call font-extrabold">Hold</strong></p>
              <Image src="/shashank-rushiya.jpg" width={400} height={400} alt={broken.includes("alt") ? "" : "Shashank Rushiya, arms folded, in a grey jumper"} className="h-36 w-[120px] shrink-0 object-cover object-[50%_20%] sm:h-[200px] sm:w-[168px]" />
            </div>
          </div>
          <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-12">
            <p data-testid="verdict" className="max-w-prose text-lead">{getVerdict(call, sawLeak)}</p>
            <nav aria-label="On this page">
              <ul className="border-t border-edge">
                {pageIndex.map(({ href, label }) => (
                  <li key={href} className="border-b border-edge"><a href={href} className="block py-2.5 underline underline-offset-4 hover:decoration-[3px]">{label}</a></li>
                ))}
              </ul>
            </nav>
          </div>
        </div>
      </section>
    </>
  );
};
