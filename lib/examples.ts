export interface RoleExample {
  id: string;
  label: string;
  summary: string;
  bullets: string[];
}

/**
 * Short, recruiter-friendly starting points. They deliberately avoid fake
 * numbers so people replace the details with their own results.
 */
export const ROLE_EXAMPLES: RoleExample[] = [
  {
    id: "general",
    label: "General professional",
    summary:
      "Detail-oriented professional with a track record of delivering reliable work in fast-moving teams. Known for clear communication, calm problem-solving, and turning ambiguous requests into finished outcomes. Looking to bring that same follow-through to a role focused on measurable impact.",
    bullets: [
      "Owned day-to-day delivery for multiple projects, keeping stakeholders informed and deadlines on track.",
      "Streamlined a recurring workflow, cutting manual steps and reducing avoidable errors.",
      "Partnered with cross-functional teams to align priorities and remove blockers early.",
      "Documented processes and trained colleagues so good work could be repeated.",
      "Recognised for dependable follow-through and clear written communication.",
    ],
  },
  {
    id: "software",
    label: "Software engineering",
    summary:
      "Software engineer focused on building maintainable products and improving the developer experience. Comfortable moving between frontend, backend, and infrastructure, with a habit of pairing strong technical decisions with clear communication. Ships in small increments and measures the result.",
    bullets: [
      "Built and shipped customer-facing features across the stack, from API design through polished UI.",
      "Reduced page load time by profiling bottlenecks and removing unnecessary client work.",
      "Introduced automated tests and CI checks that caught regressions before release.",
      "Refactored a legacy module into smaller services, making changes safer and faster to review.",
      "Mentored teammates through code reviews, design docs, and pair programming.",
    ],
  },
  {
    id: "product",
    label: "Product management",
    summary:
      "Product manager who turns customer evidence into focused roadmaps and measurable outcomes. Works closely with design and engineering, communicates trade-offs clearly, and keeps teams aligned on the problem before debating the solution. Biased toward learning quickly and shipping responsibly.",
    bullets: [
      "Led discovery interviews and usage analysis to define the highest-impact problems.",
      "Shaped a quarterly roadmap with clear success metrics, scope, and dependencies.",
      "Partnered with design and engineering to deliver improvements in small, testable increments.",
      "Aligned sales, support, and marketing through concise updates and launch plans.",
      "Used experiment results and customer feedback to reprioritise the backlog.",
    ],
  },
  {
    id: "design",
    label: "Design",
    summary:
      "Product designer with a focus on clear systems, accessible interfaces, and thoughtful craft. Translates research and business goals into simple flows, then works with engineers to protect the details through delivery. Comfortable owning a problem from first sketch to shipped iteration.",
    bullets: [
      "Designed end-to-end flows for a core product area, from research and wireframes to final UI.",
      "Built and maintained a component library that improved consistency across the product.",
      "Ran usability sessions and turned recurring friction into prioritised design changes.",
      "Partnered with engineers during implementation to preserve accessibility and interaction detail.",
      "Documented patterns and guidelines so the wider team could move faster with less rework.",
    ],
  },
  {
    id: "marketing",
    label: "Marketing",
    summary:
      "Marketer who connects clear positioning with consistent execution across channels. Comfortable writing, testing, and measuring, with an eye for what will resonate with a specific audience. Focused on building repeatable programmes rather than one-off campaigns.",
    bullets: [
      "Planned and launched multi-channel campaigns from positioning through measurement.",
      "Wrote landing pages, email sequences, and social copy tailored to audience needs.",
      "Tested messaging and calls to action, using results to refine the next iteration.",
      "Coordinated content, design, and sales so launches landed with one clear story.",
      "Reported performance against pipeline and engagement goals to stakeholders.",
    ],
  },
  {
    id: "sales",
    label: "Sales",
    summary:
      "Relationship-driven sales professional who listens first and builds trust through clear, useful follow-up. Experienced in managing a pipeline, qualifying opportunities, and working with customers to find the right fit. Consistent about CRM hygiene and learning from every conversation.",
    bullets: [
      "Managed a pipeline of inbound and outbound opportunities from first contact to close.",
      "Qualified customer needs and tailored product conversations to the right use case.",
      "Built follow-up sequences that kept deals moving without adding pressure.",
      "Partnered with product and support to resolve objections and shorten the sales cycle.",
      "Maintained accurate forecasts and CRM notes so the team could plan with confidence.",
    ],
  },
  {
    id: "data",
    label: "Data & analytics",
    summary:
      "Analyst who turns messy data into decisions people can act on. Comfortable with SQL, spreadsheets, and visualisation, and equally comfortable explaining the caveats. Partners with stakeholders to define the right question before building the dashboard.",
    bullets: [
      "Built dashboards and recurring reports that gave teams a shared view of performance.",
      "Wrote SQL queries to clean, join, and analyse data from multiple sources.",
      "Investigated metric changes and translated findings into clear recommendations.",
      "Automated manual reporting steps, freeing time for deeper analysis.",
      "Documented definitions and assumptions so results stayed consistent over time.",
    ],
  },
  {
    id: "operations",
    label: "Operations",
    summary:
      "Operations professional who brings structure to busy environments and keeps work moving when priorities change. Skilled at spotting bottlenecks, documenting a better process, and bringing people along with the change. Calm under pressure and precise with the details.",
    bullets: [
      "Coordinated schedules, vendors, and internal teams for time-sensitive projects.",
      "Mapped a core process, identified bottlenecks, and introduced a simpler workflow.",
      "Maintained accurate records and reporting so decisions were based on current information.",
      "Negotiated with suppliers to improve timelines while controlling costs.",
      "Created checklists and handover notes that reduced repeat questions.",
    ],
  },
  {
    id: "finance",
    label: "Finance",
    summary:
      "Finance professional with a strong grasp of reporting, controls, and the story behind the numbers. Turns detailed analysis into clear summaries for non-finance colleagues, and improves processes without losing rigour. Trusted to meet close deadlines accurately.",
    bullets: [
      "Prepared monthly management reports and variance analysis for leadership review.",
      "Improved a recurring reconciliation process, reducing manual adjustments and review time.",
      "Built forecasts and scenario models to support planning decisions.",
      "Partnered with department leads to track budgets and explain deviations.",
      "Documented controls and supported audit requests with clear evidence.",
    ],
  },
  {
    id: "customer",
    label: "Customer support",
    summary:
      "Customer support specialist who combines patience with precise follow-through. Resolves issues across email, chat, and phone, and knows when to escalate. Enjoys turning repeated questions into better documentation and smoother processes.",
    bullets: [
      "Supported customers across email and live chat, maintaining a calm and clear tone.",
      "Investigated complex issues and coordinated with product teams to reach a resolution.",
      "Wrote help-centre articles that reduced repeat questions.",
      "Tracked recurring feedback and shared themes with the wider team.",
      "Onboarded new colleagues with shadowing notes and a practical support playbook.",
    ],
  },
  {
    id: "healthcare",
    label: "Healthcare",
    summary:
      "Patient-focused healthcare professional with experience in fast-paced clinical settings. Known for careful communication, reliable documentation, and calm collaboration across teams. Committed to safe practice and continuous learning.",
    bullets: [
      "Delivered patient-centred care while maintaining accurate, timely records.",
      "Coordinated with colleagues across shifts to support safe handovers.",
      "Explained care plans and next steps in clear, reassuring language.",
      "Followed infection-control and safety procedures without exception.",
      "Supported process improvements that reduced waiting and duplication.",
    ],
  },
  {
    id: "education",
    label: "Education",
    summary:
      "Educator who designs inclusive learning experiences and adapts to the people in the room. Plans clear objectives, uses varied activities to keep learners engaged, and gives feedback that helps people improve. Works well with colleagues and families.",
    bullets: [
      "Planned and delivered lessons with clear objectives and accessible materials.",
      "Adapted activities for mixed abilities and different learning needs.",
      "Assessed progress through varied tasks and gave actionable feedback.",
      "Communicated regularly with families and colleagues to support learners.",
      "Contributed to shared resources and curriculum improvements.",
    ],
  },
];
