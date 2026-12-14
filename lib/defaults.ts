import { DEFAULT_DESIGN } from "@/lib/constants";
import { DEFAULT_FORMAT, defaultFormatSettings } from "@/lib/format";
import type { ResumeDocument } from "@/lib/types";

export const SAMPLE_NAME = "Alex Morgan";

export const DEFAULT_DOCUMENT: ResumeDocument = {
  version: 1,
  template: "modern",
  meta: {
    slug: "alex-morgan",
  },
  personal: {
    fullName: SAMPLE_NAME,
    jobTitle: "Senior Product Designer",
    email: "alex.morgan@email.com",
    phone: "+1 (415) 555-0138",
    location: "San Francisco, CA",
    website: "alexmorgan.design",
    linkedin: "linkedin.com/in/alexmorgan",
    github: "github.com/alexmorgan",
    photo: "",
    summary:
      "Product designer with 8+ years of experience turning complex problems into clear, human-centered products. I partner closely with research and engineering to build design systems that scale — and experiences people genuinely enjoy using.",
  },
  sections: [
    {
      id: "section-experience",
      kind: "experience",
      title: "Experience",
      visible: true,
      entries: [
        {
          id: "entry-experience-1",
          title: "Senior Product Designer",
          subtitle: "Northstar Labs",
          location: "San Francisco, CA",
          startDate: "Mar 2022",
          endDate: "Present",
          url: "",
          description:
            "Led end-to-end design for Northstar's analytics platform, lifting new-user activation by 27%.\nBuilt and scaled a 6-person design system team, cutting feature design time by 35%.\nPartnered with product and engineering to ship 12 major releases across web and mobile.",
        },
        {
          id: "entry-experience-2",
          title: "Product Designer",
          subtitle: "Haven Studio",
          location: "Austin, TX",
          startDate: "Jun 2019",
          endDate: "Feb 2022",
          url: "",
          description:
            "Designed the core booking experience for a marketplace serving 40k+ monthly customers.\nRan 40+ usability sessions and turned findings into a prioritized product roadmap.\nCreated an accessible component library adopted by three product squads.",
        },
      ],
    },
    {
      id: "section-projects",
      kind: "projects",
      title: "Selected Projects",
      visible: true,
      entries: [
        {
          id: "entry-project-1",
          title: "Atlas Design System",
          subtitle: "Figma, Storybook, React",
          location: "",
          startDate: "2023",
          endDate: "",
          url: "atlas.design",
          description:
            "Created a multi-brand system of 80+ components used by 30 designers and engineers.\nDocumented accessibility patterns that brought WCAG issues down by 42%.",
        },
        {
          id: "entry-project-2",
          title: "Sidewalk",
          subtitle: "Civic technology",
          location: "",
          startDate: "2021",
          endDate: "",
          url: "sidewalk.app",
          description:
            "Designed a neighborhood accessibility map that helps residents report and find step-free routes.",
        },
      ],
    },
    {
      id: "section-skills",
      kind: "skills",
      title: "Skills",
      visible: true,
      display: "auto",
      skills: [
        { id: "skill-1", name: "Product Strategy", level: 5, display: "auto", description: "" },
        { id: "skill-2", name: "Design Systems", level: 5, display: "auto", description: "" },
        { id: "skill-3", name: "Interaction Design", level: 5, display: "auto", description: "" },
        { id: "skill-4", name: "User Research", level: 4, display: "auto", description: "" },
        { id: "skill-5", name: "Prototyping", level: 5, display: "auto", description: "" },
        { id: "skill-6", name: "Figma", level: 5, display: "auto", description: "" },
        { id: "skill-7", name: "Workshop Facilitation", level: 4, display: "auto", description: "" },
        { id: "skill-8", name: "HTML & CSS", level: 3, display: "auto", description: "" },
      ],
    },
    {
      id: "section-education",
      kind: "education",
      title: "Education",
      visible: true,
      entries: [
        {
          id: "entry-education-1",
          title: "BFA, Interaction Design",
          subtitle: "California College of the Arts",
          location: "San Francisco, CA",
          startDate: "2015",
          endDate: "2019",
          url: "",
          description: "Graduated with honors. Concentration in human-centered design.",
        },
      ],
    },
    {
      id: "section-certifications",
      kind: "certifications",
      title: "Certifications",
      visible: true,
      entries: [
        {
          id: "entry-certification-1",
          title: "Google UX Design Certificate",
          subtitle: "Google",
          location: "",
          startDate: "2021",
          endDate: "",
          url: "",
          description: "Professional certificate covering research, wireframing, and high-fidelity design.",
        },
      ],
    },
    {
      id: "section-languages",
      kind: "languages",
      title: "Languages",
      visible: true,
      display: "auto",
      skills: [
        { id: "language-1", name: "English", level: 5, display: "auto", description: "" },
        { id: "language-2", name: "Spanish", level: 3, display: "auto", description: "" },
      ],
    },
  ],
  design: { ...DEFAULT_DESIGN },
  format: { ...DEFAULT_FORMAT },
};

export function createBlankDocument(): ResumeDocument {
  return {
    version: 1,
    template: "modern",
    personal: {
      fullName: "",
      jobTitle: "",
      email: "",
      phone: "",
      location: "",
      website: "",
      linkedin: "",
      github: "",
      photo: "",
      summary: "",
    },
    sections: [
      {
        id: "section-experience",
        kind: "experience",
        title: "Experience",
        visible: true,
        entries: [],
      },
      {
        id: "section-education",
        kind: "education",
        title: "Education",
        visible: true,
        entries: [],
      },
      {
        id: "section-skills",
        kind: "skills",
        title: "Skills",
        visible: true,
        display: "auto",
        skills: [],
      },
      {
        id: "section-projects",
        kind: "projects",
        title: "Projects",
        visible: true,
        entries: [],
      },
    ],
    design: { ...DEFAULT_DESIGN },
    format: defaultFormatSettings(),
    meta: { slug: "my-resume" },
  };
}

export function cloneDocument(document: ResumeDocument): ResumeDocument {
  return JSON.parse(JSON.stringify(document)) as ResumeDocument;
}
