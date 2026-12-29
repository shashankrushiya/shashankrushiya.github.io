import { ChatbotCase, LoadTesterCase, RegressionCase } from "@/components/case-studies";
import { HoldTag } from "@/components/hold-tag";
import { PageStateProvider } from "@/components/page-state";
import { SelfChecks } from "@/components/self-checks";
import { SiteFooter, SiteHeader, SkipLink } from "@/components/site-chrome";
import { WorkHistory } from "@/components/work-history";

const Home = () => (
  <PageStateProvider>
    <SkipLink />
    <SiteHeader />
    <main id="main" tabIndex={-1} className="outline-none">
      <HoldTag />
      <ChatbotCase />
      <LoadTesterCase />
      <RegressionCase />
      <SelfChecks />
      <WorkHistory />
    </main>
    <SiteFooter />
  </PageStateProvider>
);

export default Home;
