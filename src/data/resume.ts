// Source of truth for the home page timeline and the /resume pages (concise 1-page and detailed 2-page).

export type ResumeVariant = 'concise' | 'detailed';

export interface RoleSection {
  title: string;
  note?: string;
  highlights: string[];
}

export interface Role {
  company: string;
  note?: string;
  title: string;
  location: string;
  /** Year and month, e.g. "2022-10". */
  start: string;
  /** Year and month, or null for the current role. */
  end: string | null;
  /** One or two sentences for the home page. */
  summary: string;
  /** Full bullets for the résumé page. */
  highlights: string[];
  /** Optional grouped sub-initiatives within the role (used in the detailed 2-page version). */
  sections?: RoleSection[];
}

export interface ResumeData {
  variant: ResumeVariant;
  headline: string;
  summary: string;
  roles: Role[];
  skills: { label: string; items: string[] }[];
  sideProjects: { name: string; link?: string; detail: string }[];
  education: { school: string; degree: string; detail: string; year: string };
}

/** Target-role line under your name on the résumé and its downloads. */
export const headline = 'Lead Software Engineer | Backend Systems and AI Developer Tooling';

export const summary =
  'Backend engineer and technical lead with 8+ years in Java, distributed systems, and Python developer tooling. Designed the core services behind State Farm’s legacy migration and lead the team running them in production. Solely architected and built the AI engineering platform used across my team, with two additional teams now piloting it.';

const stateFarmBase = {
  company: 'State Farm',
  title: 'Lead Software Engineer',
  location: 'Seattle, Washington',
  start: '2022-10',
  end: null,
  summary:
    'Lead the eight engineers who own nine Java and Spring Boot services on AWS and Kubernetes, serving about 30 million API requests a day. Cut production p95 latency on the largest from 2–4 seconds to 250–500 ms, cut story lead time from a month to a week, and built the Python AI engineering platform that brought full workstation parity down to about two hours.',
} as const;

const earlierRoles: Role[] = [
  {
    company: 'Mobilitas / CSAA',
    title: 'Staff Software Engineer',
    location: 'Seattle, Washington',
    start: '2020-11',
    end: '2022-10',
    summary:
      'Delivered the MVP for a new insurance startup within two months, then built the backend and frontend for a fleet-vehicle product that took the company into a new market segment.',
    highlights: [
      'Delivered a new insurance startup’s MVP within 2 months, so it could sign customer contracts ahead of competitors.',
      'Built the Java/Guidewire backend and frontend of a fleet-vehicle product that opened a new market segment.',
      'Extended Guidewire PolicyCenter to activate each new-state rollout within a sprint; steered a TDD/BDD workflow.',
    ],
  },
  {
    company: 'Tata Consultancy Services',
    note: 'Client: State Farm',
    title: 'Software Engineer',
    location: 'Bloomington, Illinois',
    start: '2019-08',
    end: '2020-11',
    summary:
      'Designed and built, from the ground up, the nine Java backend services that replaced State Farm’s legacy data flows. They now run in production across many US states, and I lead the team that owns them.',
    highlights: [
      'Designed and built from the ground up the 9 Java/Spring Boot services that replaced legacy data flows and enabled enterprise data migration across teams; they now run in production in many US states under the team I lead.',
      'Set testing standards that held unit-test coverage above 95%, and load-tested the new services with JMeter.',
      'Developed Guidewire PolicyCenter applications for about 50 million policies, and operated 15+ microservices.',
    ],
  },
  {
    company: 'Farm Bureau Insurance of Idaho',
    title: 'Software Engineer',
    location: 'Pocatello, Idaho',
    start: '2018-01',
    end: '2019-08',
    summary:
      'Full-stack insurance applications in Java, SQL, Guidewire and Gosu. Cut the UI test suite from more than 12 hours to 4 with Docker.',
    highlights: [
      'Cut UI test-suite runtime 67%, from more than 12 hours to 4, by refactoring the framework and running it in Docker.',
      'Built a third-party auto-policy API integration with up to 50% lower per-call latency than the one it replaced.',
      'Developed full-stack insurance applications and integrations in Java, SQL, and Gosu on Guidewire.',
    ],
  },
];

export const roles: Role[] = [
  {
    ...stateFarmBase,
    highlights: [
      'Lead 8 engineers owning 9 Java 25/Spring Boot 4 microservices (PostgreSQL, Redis) on OpenShift on AWS, serving about 30 million API requests a day and supplying policy data to every other team in State Farm’s legacy migration.',
      'Cut production end-to-end p95 latency on the team’s largest service from 2–4 s to 250–500 ms as rollouts grew policy complexity, via multithreaded request processing and load balancing; what remains is downstream latency.',
      'Cut story lead time from about a month to a week (refinement to production) and production incidents 15% (H1 2026 vs. H2 2025) by adding automated tests, verification gates, and AI code review to GitLab CI/CD and Argo CD.',
      'Built solo a modular Python AI platform and CLI/TUI (skills, plugins, verifiers, progressive-disclosure map) used across my team with 2 teams piloting; onboarded 2 engineers to full Mac parity in ~2 hours (vs. ~1 week basic, months full).',
      'Consolidated system docs into one AI-indexed repository (embedding source files for human viewing), ending waits on the architect for answers on existing systems, and encoded standards written with the team’s senior engineers.',
      'Own system design and code review for the team: approve designs and pull requests, delegate work, manage production deploys and cross-team dependencies during rollouts, take production on-call, and mentor junior engineers.',
    ],
  },
  ...earlierRoles,
];

export const detailedRoles: Role[] = [
  {
    ...stateFarmBase,
    highlights: [
      'Lead 8 engineers owning 9 Java 25/Spring Boot 4 microservices (PostgreSQL, Redis) on OpenShift on AWS, serving about 30 million API requests a day and supplying policy data to every other team in State Farm’s legacy migration.',
      'Cut production end-to-end per-call p95 latency from 2–4 seconds to 250–500 ms on the team’s largest service after routine performance reviews flagged p95 rising above standard as new-state rollouts brought larger, more complex policies. Personally diagnosed the bottlenecks and implemented multithreaded request processing and load-balancing optimizations, verified with before-and-after production measurements; what remains is downstream latency.',
      'Added automated tests, verification gates, and AI code review to the GitLab CI/CD and Argo CD pipeline; the team’s story lead time (refinement to production) dropped from about a month to about a week, and production incidents (outages blocking end users) fell 15% in H1 2026 vs. H2 2025.',
      'Own system design and code review for the team: approve designs and pull requests, delegate work, manage production deploys and cross-team dependencies during rollouts, take production on-call, and mentor junior engineers.',
    ],
    sections: [
      {
        title: 'AI Engineering Platform',
        note: 'designed and built solo',
        highlights: [
          'Built a Python CLI/TUI and multi-repository agent harness to unify setup steps, standards, and system knowledge scattered across SharePoint, OneNote, network drives, and people’s heads; on startup, a custom harness script injects a progressive-disclosure map of the company and team stack, owned repositories, and documentation.',
          'Designed a modular core-and-plugin architecture for cross-team adoption: a generic core ships agent skills with orchestrator and sub-agent workflows built for token efficiency, and a plugin layer lets each team build modules to its own specification, such as structured requirements documents and test evidence with a stakeholder presentation mode.',
          'Authored end-to-end story skills spanning requirements gathering, implementation, automated cross-repo documentation updates, verifier suites, performance testing via the suite’s Python CLI, and team handoff communications, automatically uploading auditable proof of critical steps to the docs repository.',
          'Consolidated system documentation into one AI-indexed repository, ending waits on the architect for answers about existing systems, and encoded engineering standards written with the team’s senior engineers. Because the platform was built solo, traded human-formatted docs for AI-first structure with original source files embedded for human viewing.',
          'Onboarded 2 engineers on my team with the suite’s Python CLI, bringing each developer’s Mac setup to full parity with mine in about 2 hours, down from about a week for basic setup and months to match my full setup.',
          'Adopted by 100% of developers on my team and a few non-technical colleagues, with 2 additional teams currently piloting the platform and building their own modules.',
        ],
      },
    ],
  },
  ...earlierRoles,
];

export const skills: { label: string; items: string[] }[] = [
  {
    label: 'Backend',
    // Insurance-platform skills last: true, findable, and out of the way for product companies.
    items: [
      'Java',
      'Python',
      'Spring Boot',
      'Spring Cloud',
      'PostgreSQL',
      'SQL',
      'Redis',
      'Guidewire PolicyCenter',
      'Gosu',
    ],
  },
  { label: 'Cloud and DevOps', items: ['AWS', 'OpenShift (ROSA)', 'Kubernetes', 'Docker', 'GitLab CI/CD', 'Argo CD'] },
  { label: 'Observability and testing', items: ['OpenTelemetry', 'Dynatrace', 'Splunk', 'JMeter'] },
  {
    label: 'AI-assisted engineering',
    items: ['Claude Code', 'Cursor', 'GitHub Copilot', 'Codex', 'Model Context Protocol (MCP)'],
  },
];

export const education = {
  school: 'Washington State University',
  degree: 'Bachelor’s',
  detail: 'Computer Science, German',
  year: 'Dec 2016',
};

/** Personal projects listed on the résumé. Full write-ups live in src/content/projects. */
export const sideProjects: { name: string; link?: string; detail: string }[] = [
  {
    name: 'OrthoRep',
    link: 'orthorep.app',
    detail:
      'Strength-training logger for iPhone with a standalone Apple Watch app, built solo and live on the App Store. Native Swift, SwiftUI, and SwiftData; local-first, with two-way watch sync over WatchConnectivity.',
  },
  {
    name: 'Steady',
    detail:
      'Python CLI taking AI-agent tasks from plan through automated checks to human review (solo; private prerelease).',
  },
];

const detailedSideProjects: { name: string; link?: string; detail: string }[] = [
  sideProjects[0],
  {
    name: 'Steady',
    detail:
      'Python CLI taking AI-agent tasks from plan through automated checks to human review. Solo project that I use on my own apps; private prerelease.',
  },
];

export const resumes: Record<ResumeVariant, ResumeData> = {
  concise: {
    variant: 'concise',
    headline,
    summary,
    roles,
    skills,
    sideProjects,
    education,
  },
  detailed: {
    variant: 'detailed',
    headline,
    summary,
    roles: detailedRoles,
    skills,
    sideProjects: detailedSideProjects,
    education,
  },
};

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const month = (value: string) => `${MONTHS[Number(value.slice(5, 7)) - 1]} ${value.slice(0, 4)}`;
const year = (value: string) => value.slice(0, 4);

/** "Oct 2022 – Present" */
export function monthRange(role: Role) {
  return `${month(role.start)} – ${role.end ? month(role.end) : 'Present'}`;
}

/** "2022 – Present" */
export function yearRange(role: Role) {
  const end = role.end ? year(role.end) : 'Present';
  return year(role.start) === end ? end : `${year(role.start)} – ${end}`;
}
