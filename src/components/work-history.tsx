import { shell } from "@/components/site-chrome";
import { history } from "@/data/portfolio";

export const WorkHistory = () => (
  <section id="history" aria-labelledby="history-title" className="bg-tag py-20 lg:py-32">
    <div className={shell}>
      <h2 id="history-title" className="text-section">Where I’ve worked</h2>
      <ol className="mt-10 border-t-4 border-ink">
        {history.map(({ place, dates, text }) => (
          <li key={place} className="grid gap-2 border-b-2 border-ink py-6 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-12">
            <div><h3 className="text-[clamp(2.2rem,4vw,3.4rem)] leading-[0.95]">{place}</h3><p className="mt-2">{dates}</p></div>
            <p>{text}</p>
          </li>
        ))}
      </ol>
    </div>
  </section>
);
