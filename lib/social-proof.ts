export interface SocialProofItem {
  /** A real quote, with the person's permission to publish it. */
  quote: string;
  /** Real name or the name the person asked you to use. */
  name: string;
  /** Their role, company, or context. */
  role: string;
  /** Optional verified outcome, for example "cut editing time to 20 minutes". */
  metric?: string;
  /** Optional public link that supports the quote or result. */
  href?: string;
}

/**
 * Deliberately empty. Add only real, permission-checked quotes and verifiable
 * outcomes here. The landing page renders transparent placeholders until this
 * array has content, so no invented testimonials are ever published.
 */
export const SOCIAL_PROOF_ITEMS: SocialProofItem[] = [];

export const SOCIAL_PROOF_PLACEHOLDERS = [
  {
    label: "Add a quote",
    detail: "A real sentence from someone who used KriCV, published with their permission.",
  },
  {
    label: "Add a result",
    detail: "A specific, verifiable outcome — not a vague claim or an invented metric.",
  },
  {
    label: "Add a link",
    detail: "A public profile, case study, or reference that supports the story.",
  },
] as const;
