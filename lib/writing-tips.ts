import type { SectionKind } from "@/lib/types";

export interface WritingTipSet {
  title: string;
  intro: string;
  tips: string[];
  example?: string;
}

export const SUMMARY_WRITING_TIPS: WritingTipSet = {
  title: "Writing a summary that earns the next line",
  intro: "Treat it as a short pitch, not an autobiography.",
  tips: [
    "Say what you do, how long you have done it, and the kind of impact you make.",
    "Name the tools or domain only when they are relevant to the target role.",
    "Keep it to two or three sentences. Save the detailed evidence for your bullets.",
  ],
  example:
    "Product designer with 8+ years shaping analytics and workflow products. I turn research into clear systems, then work with engineering to ship accessible improvements that move activation and retention.",
};

export const SECTION_WRITING_TIPS: Record<SectionKind, WritingTipSet> = {
  experience: {
    title: "Writing experience bullets that carry weight",
    intro: "Each bullet should show an action and a result, not a job description.",
    tips: [
      "Start with a strong verb: led, built, reduced, launched, negotiated.",
      "Add scale or evidence: a percentage, count, timeframe, budget, or team size.",
      "Keep one idea per bullet and aim for one or two lines.",
    ],
    example:
      "Led a 6-person team to ship a self-serve onboarding flow, lifting activation by 25%.",
  },
  education: {
    title: "Keeping education useful",
    intro: "Early-career CVs can give education more room; experienced CVs can stay brief.",
    tips: [
      "Lead with the qualification and the institution.",
      "Add honours, relevant coursework, or a thesis only when it helps the target role.",
      "Leave out GPAs unless the employer asks or you are a recent graduate.",
    ],
    example: "BFA, Interaction Design — California College of the Arts, 2019",
  },
  projects: {
    title: "Making projects easy to assess",
    intro: "A project entry should answer what it is, what you did, and why it matters.",
    tips: [
      "Name the outcome or audience before listing the tech stack.",
      "Link to a live demo, repository, or case study when you have one.",
      "Describe your specific contribution if the work was collaborative.",
    ],
    example:
      "Designed a neighbourhood accessibility map used by 2,000 residents to find step-free routes.",
  },
  certifications: {
    title: "Choosing certifications worth listing",
    intro: "List credentials that support the role or prove a required qualification.",
    tips: [
      "Include the issuer and the year.",
      "Skip expired or introductory certificates that add no signal.",
      "Use the official certificate name so a recruiter can verify it.",
    ],
    example: "Google UX Design Certificate — Google, 2021",
  },
  awards: {
    title: "Describing recognition without bragging",
    intro: "The award matters most when the reader understands what it was for.",
    tips: [
      "Name the award, issuer, and year.",
      "Add the scope or selection rate if it makes the achievement clearer.",
      "Keep older or minor awards out unless they are directly relevant.",
    ],
    example: "Best in Show — Interaction Design Awards, 2023 (selected from 400 entries)",
  },
  volunteer: {
    title: "Using volunteer work as evidence",
    intro: "Treat volunteer roles like jobs when they show relevant skills.",
    tips: [
      "Lead with the responsibility and the outcome.",
      "Name the organisation and the dates.",
      "Keep it brief if it is supplementary to paid experience.",
    ],
    example: "Mentored 12 early-career designers through a six-month portfolio programme.",
  },
  publications: {
    title: "Presenting publications and talks",
    intro: "Make the title, venue, and year easy to scan.",
    tips: [
      "Use a consistent citation style across entries.",
      "Link to the article or recording when it is public.",
      "Put the most relevant or recent work first.",
    ],
    example: "Designing for trust — Smashing Magazine, 2024",
  },
  references: {
    title: "Handling references",
    intro: "Most employers ask later; a full reference section is usually optional.",
    tips: [
      "Ask your referees before adding their details.",
      "Include name, relationship, company, and a contact method.",
      "Consider writing “References available on request” instead of listing people.",
    ],
  },
  skills: {
    title: "Making skills scan quickly",
    intro: "A tight list of relevant skills beats a long list of everything you have touched.",
    tips: [
      "Put the skills that appear in the job description first.",
      "Use the employer's vocabulary where it is honest.",
      "Keep levels only when they add meaning; otherwise let the work speak.",
    ],
    example: "Product strategy · Design systems · User research · Figma · Prototyping",
  },
  languages: {
    title: "Describing language ability clearly",
    intro: "Use a consistent scale so readers know what each level means.",
    tips: [
      "Name the language and your working level.",
      "Mention certification or daily use when it is relevant.",
      "Do not inflate fluency; interviews can expose the gap quickly.",
    ],
    example: "Spanish — professional working proficiency",
  },
  custom: {
    title: "Writing a custom section",
    intro: "Use a custom section only when it adds something the standard sections cannot.",
    tips: [
      "Give the section a clear heading that tells the reader what is inside.",
      "Keep the same action-and-evidence style as your experience bullets.",
      "Remove it if it repeats content already covered elsewhere.",
    ],
    example: "Community: ran a monthly design critique series for 40 local practitioners.",
  },
};
