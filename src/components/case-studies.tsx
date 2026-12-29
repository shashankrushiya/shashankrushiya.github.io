import { shell } from "@/components/site-chrome";
import { caseSift, loadChecks, suiteLayers } from "@/data/portfolio";

const section = "scroll-mt-0 py-20 lg:py-32";

type StepProps = { title: string; children: React.ReactNode };

const Step = ({ title, children }: StepProps) => (
  <div className="grid gap-3 border-b border-current py-8 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-12">
    <h3 className="text-title">{title}</h3>
    <div className="grid max-w-prose gap-3">{children}</div>
  </div>
);

type CaseHeadProps = { id: string; title: string; context: string };

const CaseHead = ({ id, title, context }: CaseHeadProps) => (
  <>
    <h2 id={`${id}-title`} className="max-w-[16ch] text-section">{title}</h2>
    <p className="mt-6 max-w-prose text-lead">{context}</p>
  </>
);

export const ChatbotCase = () => (
  <section id="chatbot" aria-labelledby="chatbot-title" className={`${section} bg-sheet`}>
    <div className={shell}>
      <CaseHead id="chatbot" title="The chatbot that gave away other people’s orders" context="An e-commerce company, getting ready to release a customer support chatbot." />
      <div className="mt-16 border-t-4 border-ink">
        <Step title="What was at risk"><p>Customers’ order details and their refunds, open to anyone who typed the question. No crash, no error message. Every normal demo would have passed.</p></Step>
        <Step title="How I decided what to test"><p>Checking that the bot answered well only told me it worked for honest customers. The bot could read order data, so I asked what it would do for someone who shouldn’t see it. Then I tried it.</p><p>It gave me another customer’s order details. So I kept going, and I could also return that order for a refund.</p></Step>
        <Step title="What I weighed">
          <div className="grid gap-6 sm:grid-cols-2">
            <p><strong className="block">If we hold</strong>The release slips. We fix it and go again.</p>
            <p><strong className="block">If we ship</strong>Someone reads another person’s order or claims the refund on it, and we can’t take that back.</p>
          </div>
        </Step>
        <Step title="What I did"><p>I raised it and pushed for the hold. I also flagged that a chatbot should never ask for bank details to make a refund. Once the fix was in, I retested it, and we added regression tests so the same leak can’t return unnoticed.</p></Step>
        <Step title="What changed"><p>The release went out three days late, and the leak never reached a customer.</p></Step>
      </div>
    </div>
  </section>
);

export const LoadTesterCase = () => (
  <section id="load-tester" aria-labelledby="load-tester-title" className={`${section} bg-ink text-sheet`}>
    <div className={shell}>
      <CaseHead id="load-tester" title="Blame my load tester before the server" context="Multi Commodity Exchange of India (MCX), through Cinntra. August 2026 to now." />
      <p className="mt-6 max-w-prose">MCX needed to know how order entry holds up when many users send orders in the same second. A wrong number is worse than none, because people plan servers around it. So I built a tool that questions its own results.</p>
      <div className="mt-16 border-t-4 border-sheet">
        {loadChecks.map(({ claim, question, answer }) => (
          <div key={claim} className="grid gap-4 border-b border-edge py-8 lg:grid-cols-2 lg:gap-12">
            <p className="font-display text-[clamp(2.4rem,4.2vw,4rem)] font-extrabold leading-[0.92] text-tag">{claim}</p>
            <div className="grid max-w-prose content-start gap-3"><h3 className="text-title">{question}</h3><p>{answer}</p></div>
          </div>
        ))}
      </div>
      <div className="mt-12 grid gap-8 lg:grid-cols-2 lg:gap-12">
        <div className="max-w-prose"><h3 className="text-title">The trade-off</h3><p className="mt-3">I used only Python’s standard library, which meant writing more myself. In return there’s nothing extra to install: one command does one run and writes one report. 885 checks test the tool’s own code.</p></div>
        <div className="max-w-prose"><h3 className="text-title">What changed</h3><p className="mt-3">A developer can name the users, the orders per second and the duration, and get that exact run. The measured results belong to the exchange, so I can’t show them here.</p></div>
      </div>
    </div>
  </section>
);

const suiteTotal = suiteLayers.reduce((sum, { count }) => sum + count, 0);

export const RegressionCase = () => (
  <section id="regression" aria-labelledby="regression-title" className={`${section} bg-tag`}>
    <div className={shell}>
      <CaseHead id="regression" title="Leave the failing tests red" context="The regression suite for MCX’s Electronic Gold Receipt platform. I started it from an empty folder." />
      <figure className="mt-14">
        <div aria-hidden="true" className="flex h-40 border-4 border-ink sm:h-56">
          {suiteLayers.map(({ count, text, pattern }) => <div key={text} style={{ flexGrow: count }} className={`basis-0 border-r-4 border-ink last:border-r-0 ${pattern}`} />)}
        </div>
        <figcaption className="mt-5">
          <ul className="grid gap-x-12 gap-y-4 sm:grid-cols-2 lg:grid-cols-4">
            {suiteLayers.map(({ count, text, pattern }) => (
              <li key={text} className="grid grid-cols-[28px_minmax(0,1fr)] gap-3">
                <span aria-hidden="true" className={`mt-1 h-7 border-2 border-ink ${pattern}`} />
                <span><strong className="block font-display text-title font-extrabold">{count.toLocaleString("en-US")}</strong>{text}</span>
              </li>
            ))}
          </ul>
          <p className="mt-6">{suiteTotal.toLocaleString("en-US")} tests on 17 November 2026, drawn to scale.</p>
        </figcaption>
      </figure>
      <div className="mt-14 border-t-4 border-ink">
        <Step title="What was at risk"><p>An exchange can fail without crashing. I found a report that came back empty with a success code when trades existed. A check that only reads the status code would have passed it.</p></Step>
        <Step title="How I decided what to test">
          <p>The manual team already knew the product, so I started from their sheets and removed the repeats before I automated the screens.</p>
          <ul className="mt-2 border-t border-ink">
            {caseSift.map(({ count, text }) => (
              <li key={count} className="grid grid-cols-[4.5rem_minmax(0,1fr)] items-baseline gap-4 border-b border-ink py-2"><strong className="text-right font-display text-title font-extrabold tabular-nums">{count}</strong>{text}</li>
            ))}
          </ul>
        </Step>
        <Step title="What I built"><p>Backend, database and browser tests in Python and Pytest, run from Jenkins. The browser tests began in Selenium with pytest-bdd, and later we moved them to Playwright.</p></Step>
        <Step title="The trade-off"><p>When a test finds a real defect, it stays red and gets listed as a known failure. That makes the report look worse. Loosening the test would hide the defect from the people deciding whether to release.</p></Step>
        <Step title="What changed"><p>1,027 tests were passing within the first two weeks. I used AI to write them faster. Writing and running the cases by hand had taken the manual team about three months.</p><p>A full run now takes six to seven hours, and the QA lead reads the report.</p></Step>
      </div>
    </div>
  </section>
);
