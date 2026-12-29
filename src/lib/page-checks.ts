import { contactLinks, site } from "@/data/portfolio";

// Real checks that run against the live page in the visitor's browser.

export type CheckResult = { passed: boolean; detail: string };
export type PageCheck = { id: string; name: string; pattern: string; run: () => CheckResult | Promise<CheckResult> };

type Rgba = { red: number; green: number; blue: number; alpha: number };

const queryAll = (selector: string) => Array.from(document.querySelectorAll<HTMLElement>(selector));

const isShown = (element: Element) => {
  const { width, height } = element.getBoundingClientRect();
  return width > 1 && height > 1;
};

const parseColor = (color: string): Rgba => {
  const [red = 0, green = 0, blue = 0, alpha = 1] = (color.match(/[\d.]+/g) ?? []).map(Number);
  return { red, green, blue, alpha };
};

const getLuminance = ({ red, green, blue }: Rgba) => {
  const [r, g, b] = [red, green, blue].map((channel) => {
    const value = channel / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

const getGround = (element: Element | null): Rgba => {
  for (let current = element; current; current = current.parentElement) {
    const color = parseColor(getComputedStyle(current).backgroundColor);
    if (color.alpha === 1) return color;
  }
  return { red: 255, green: 255, blue: 255, alpha: 1 };
};

const checkContrast = (): CheckResult => {
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let total = 0;
  let faint = 0;
  let lowest = 21;
  while (walker.nextNode()) {
    const element = walker.currentNode.parentElement;
    if (!element || !walker.currentNode.textContent?.trim() || element.closest("script, style, noscript") || !isShown(element)) continue;
    const style = getComputedStyle(element);
    const text = getLuminance(parseColor(style.color));
    const ground = getLuminance(getGround(element));
    const ratio = (Math.max(text, ground) + 0.05) / (Math.min(text, ground) + 0.05);
    const size = parseFloat(style.fontSize);
    const isLarge = size >= 24 || (size >= 18.66 && Number(style.fontWeight) >= 700);
    total += 1;
    lowest = Math.min(lowest, ratio);
    if (ratio < (isLarge ? 3 : 4.5)) faint += 1;
  }
  return faint
    ? { passed: false, detail: `${faint} of ${total} pieces of text too faint, lowest ${lowest.toFixed(1)}:1` }
    : { passed: true, detail: `${total} pieces of text, lowest contrast ${lowest.toFixed(1)}:1` };
};

const checkOverflow = (): CheckResult => {
  const width = document.documentElement.clientWidth;
  const wide = queryAll("body *").filter((element) => isShown(element) && element.getBoundingClientRect().right > width + 1);
  return wide.length
    ? { passed: false, detail: "A block runs past the right edge" }
    : { passed: true, detail: `Everything fits at ${window.innerWidth} pixels wide` };
};

const checkPictures = (): CheckResult => {
  const pictures = queryAll("img");
  const silent = pictures.filter((picture) => !picture.getAttribute("alt")?.trim());
  return silent.length
    ? { passed: false, detail: "A screen reader gets nothing for my photo" }
    : { passed: true, detail: `${pictures.length} of ${pictures.length} described for screen readers` };
};

const checkInternalLinks = (): CheckResult => {
  const links = queryAll('a[href^="#"]');
  const lost = links.find((link) => !document.getElementById(link.getAttribute("href")?.slice(1) ?? ""));
  return lost
    ? { passed: false, detail: `“${lost.textContent}” goes nowhere` }
    : { passed: true, detail: `${links.length} of ${links.length} reach their target` };
};

let resumeAnswer: Promise<boolean> | null = null;
const isResumeServed = () => {
  resumeAnswer ??= fetch(site.resume, { method: "HEAD" }).then((response) => response.ok, () => false);
  return resumeAnswer;
};

const checkContact = async (): Promise<CheckResult> => {
  const present = queryAll("header a").map((link) => link.getAttribute("href"));
  if (contactLinks.some(({ href }) => !present.includes(href))) return { passed: false, detail: "A contact link is missing from the header" };
  return (await isResumeServed())
    ? { passed: true, detail: "Four links in the header, and the résumé file is there" }
    : { passed: false, detail: "The résumé file didn’t answer" };
};

const checkHeadings = (): CheckResult => {
  const levels = queryAll("h1, h2, h3, h4, h5, h6").map((heading) => Number(heading.tagName[1]));
  const isSkipped = levels.some((level, index) => index > 0 && level - levels[index - 1] > 1);
  const isSound = !isSkipped && levels.filter((level) => level === 1).length === 1;
  return isSound
    ? { passed: true, detail: `${levels.length} headings, one title, no level skipped` }
    : { passed: false, detail: "A heading level is skipped, or the title repeats" };
};

const checkTargets = (): CheckResult => {
  const controls = queryAll("button, header a, footer a, nav a").filter(isShown);
  const small = controls.filter((control) => {
    const { width, height } = control.getBoundingClientRect();
    return width < 24 || height < 24;
  });
  return small.length
    ? { passed: false, detail: `${small.length} of ${controls.length} are under 24 pixels` }
    : { passed: true, detail: `${controls.length} controls, all 24 pixels or more` };
};

const dots = "bg-dots bg-[length:9px_9px]";

export const pageChecks: PageCheck[] = [
  { id: "contrast", name: "Text is readable", pattern: dots, run: checkContrast },
  { id: "overflow", name: "Nothing runs off the screen", pattern: "bg-lines", run: checkOverflow },
  { id: "pictures", name: "Pictures are described", pattern: "bg-slant", run: checkPictures },
  { id: "links", name: "Links on this page land", pattern: "bg-dense", run: checkInternalLinks },
  { id: "contact", name: "You can reach me", pattern: dots, run: checkContact },
  { id: "headings", name: "Headings are in order", pattern: "bg-slant", run: checkHeadings },
  { id: "targets", name: "Controls are big enough to tap", pattern: "bg-lines", run: checkTargets },
];
