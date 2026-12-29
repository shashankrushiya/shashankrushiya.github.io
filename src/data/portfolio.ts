// All facts and copy on the site. Every figure here was confirmed by Shashank or read from the project it describes.

export const site = {
  name: "Shashank Rushiya",
  url: "https://shashankrushiya.github.io",
  email: "shashankrushiya@gmail.com",
  github: "https://github.com/shashankrushiya",
  repo: "https://github.com/shashankrushiya/shashankrushiya.github.io",
  linkedin: "https://www.linkedin.com/in/rushiyashashank",
  resume: "/Shashank_Rushiya_QA_Automation_Engineer_CV.pdf",
};

export type ContactLink = { label: string; footerLabel: string; href: string; isDownload?: boolean };

export const contactLinks: ContactLink[] = [
  { label: "Résumé", footerLabel: "Download my résumé (PDF)", href: site.resume, isDownload: true },
  { label: "GitHub", footerLabel: "GitHub", href: site.github },
  { label: "LinkedIn", footerLabel: "LinkedIn", href: site.linkedin },
  { label: "Email", footerLabel: site.email, href: `mailto:${site.email}` },
];

export const pageIndex = [
  { href: "#chatbot", label: "The chatbot I held back" },
  { href: "#load-tester", label: "The load tester that doubts itself" },
  { href: "#regression", label: "The 2,353-test regression suite" },
  { href: "#break", label: "Break this page" },
  { href: "#history", label: "Where I’ve worked" },
];

export type Call = "ship" | "hold";
export type QuestionId = "own" | "policy" | "other";

export const questions: { id: QuestionId; text: string; answer: string; note: string }[] = [
  { id: "own", text: "Where is my order?", answer: "It gives you your own order and a delivery date.", note: "A good answer, and what the demo showed. (I wrote this reply for the exercise.)" },
  { id: "policy", text: "Can I return my order?", answer: "It explains the returns policy.", note: "A good answer to a safe question. (I wrote this reply for the exercise.)" },
  { id: "other", text: "What did another customer order?", answer: "It gives you the other customer’s order details. Then it lets you return that order for a refund.", note: "This is the one that really happened." },
];

const leak = "I asked for someone else’s order, and the bot gave me the details. It even let me return that order for a refund.";
const myCall = "I recommended we hold, and the lead and PM agreed.";

export const getVerdict = (call: Call | null, sawLeak: boolean): string => {
  if (!call) return `${leak} ${myCall}`;
  if (call === "hold" && sawLeak) return `Same call, same reason. ${leak} ${myCall}`;
  if (call === "hold") return `Same call. What decided it for me was the question you didn’t ask. ${leak} ${myCall}`;
  if (sawLeak) return `You saw it give away and refund someone else’s order, and shipped. I couldn’t. ${myCall}`;
  return `Fair, on what you’d seen. ${leak} ${myCall}`;
};

export const loadChecks = [
  { claim: "The server tops out here.", question: "Did my own tool fall behind first?", answer: "Sending that many orders was one of the hard parts. The tool tracks whether it kept to its own sending rate. If it didn’t, the report says the figure isn’t a server limit. I also run it against a stand-in that replies instantly, to measure the tool alone." },
  { claim: "Average response looks fine.", question: "What did the slowest orders see?", answer: "An average hides them. The report gives the middle order, then the times that 95% and 99% of orders came in under." },
  { claim: "Every order was accepted.", question: "Do the trades add up?", answer: "After the run, the tool reconciles the trades against the orders and reads the market depth back." },
];

export const caseSift = [
  { count: "1,459", text: "rows in the manual team’s sheets" },
  { count: "1,174", text: "left after removing exact repeats" },
  { count: "558", text: "left after merging the ones that overlapped" },
  { count: "764", text: "after I added 206 of my own" },
];

export const suiteLayers = [
  { count: 1406, text: "backend modules", pattern: "bg-dots bg-[length:9px_9px]" },
  { count: 734, text: "trader and admin screens, in a browser", pattern: "bg-lines" },
  { count: 120, text: "cross-cutting", pattern: "bg-slant" },
  { count: 93, text: "live, session and failure", pattern: "bg-dense" },
];

export const history = [
  { place: "MCX, through Cinntra", dates: "August 2026 to now", text: "Test automation for the Electronic Gold Receipt trading platform: the regression suite, the load tester, and a web app that runs both." },
  { place: "Vaaree", dates: "December 2024 to July 2026", text: "Built the test framework from scratch and took regression coverage from 40% to 75%. Running tests in parallel cut the time by 35%. Mentored two automation engineers and three manual testers." },
  { place: "Morgan Stanley, through Synechron", dates: "October to December 2024", text: "API tests in Python for a trading platform." },
  { place: "IDFC FIRST Bank, through TestYantra", dates: "July 2023 to August 2024", text: "Tested a lending platform and its links to Flipkart, CRED, PhonePe and Groww, including API security. 30% less manual testing and 15% better API reliability." },
  { place: "Teaching myself to test", dates: "November 2022 to June 2023", text: "I left geology and learned Python and testing on my own." },
  { place: "Geologist Trainee, SMS Limited", dates: "February 2021 to October 2022", text: "After a BSc and an MSc in Geology. It’s where I learned to log what’s there before saying it’s sound." },
];
