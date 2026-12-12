import {
  coverLetterContactLine,
  formatLetterDate,
  type CoverLetterData,
  type CoverLetterDraft,
  type LetterParagraphKey,
  type LetterTone,
} from "@/lib/cover-letter";

const TYPO_FIXES: Array<[RegExp, string]> = [
  [/\bteh\b/gi, "the"],
  [/\bthier\b/gi, "their"],
  [/\brecieve\b/gi, "receive"],
  [/\bseperate\b/gi, "separate"],
  [/\bdefinately\b/gi, "definitely"],
  [/\boppurtunity\b/gi, "opportunity"],
  [/\bexperiance\b/gi, "experience"],
  [/\benviroment\b/gi, "environment"],
  [/\badress\b/gi, "address"],
  [/\balot\b/gi, "a lot"],
  [/\bim\b/g, "I'm"],
  [/\bive\b/gi, "I've"],
  [/\bdont\b/gi, "don't"],
  [/\bcant\b/gi, "can't"],
  [/\bwont\b/gi, "won't"],
  [/\btheyre\b/gi, "they're"],
  [/\bwouldnt\b/gi, "wouldn't"],
  [/\bcouldnt\b/gi, "couldn't"],
  [/\bshouldnt\b/gi, "shouldn't"],
  [/\bthats\b/gi, "that's"],
];

const CONTRACTIONS: Array<[RegExp, string]> = [
  [/\bI'm\b/g, "I am"],
  [/\bI've\b/g, "I have"],
  [/\bI'd\b/g, "I would"],
  [/\bI'll\b/g, "I will"],
  [/\bdon't\b/gi, "do not"],
  [/\bdoesn't\b/gi, "does not"],
  [/\bdidn't\b/gi, "did not"],
  [/\bcan't\b/gi, "cannot"],
  [/\bwon't\b/gi, "will not"],
  [/\bwouldn't\b/gi, "would not"],
  [/\bcouldn't\b/gi, "could not"],
  [/\bshouldn't\b/gi, "should not"],
  [/\bthey're\b/gi, "they are"],
  [/\bwe're\b/gi, "we are"],
  [/\byou're\b/gi, "you are"],
  [/\bit's\b/gi, "it is"],
  [/\bthat's\b/gi, "that is"],
  [/\bthere's\b/gi, "there is"],
];

const INFORMAL_CONTRACTIONS: Array<[RegExp, string]> = [
  [/\bI am\b/g, "I'm"],
  [/\bI have\b/g, "I've"],
  [/\bI would\b/g, "I'd"],
  [/\bI will\b/g, "I'll"],
  [/\bdo not\b/gi, "don't"],
  [/\bcannot\b/gi, "can't"],
  [/\bwill not\b/gi, "won't"],
  [/\bit is\b/gi, "it's"],
  [/\bthat is\b/gi, "that's"],
];

const VERBOSE_REPLACEMENTS: Array<[RegExp, string]> = [
  [/\bdue to the fact that\b/gi, "because"],
  [/\bin order to\b/gi, "to"],
  [/\bat this point in time\b/gi, "now"],
  [/\ba number of\b/gi, "several"],
  [/\bhas the ability to\b/gi, "can"],
  [/\bwith regard to\b/gi, "about"],
  [/\bin the event that\b/gi, "if"],
  [/\bfor the purpose of\b/gi, "to"],
];

const FILLER_WORDS =
  /\b(?:really|very|quite|actually|basically|literally|extremely|super|totally|honestly)\s+/gi;

function normalizeText(value: string): string {
  return value
    .replace(/\r\n/g, "\n")
    .replace(/[ \t]+/g, " ")
    .replace(/[ \t]*\n[ \t]*/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function capitalizeSentences(value: string): string {
  return value.replace(/(^|[.!?]\s+|\n)([a-z])/g, (_match, lead: string, letter: string) => {
    return `${lead}${letter.toUpperCase()}`;
  });
}

function ensureTerminalPunctuation(value: string): string {
  const clean = value.trim();
  if (!clean) return "";
  return /[.!?…]["')\]]?$/.test(clean) ? clean : `${clean}.`;
}

function splitSentences(value: string): string[] {
  return value
    .split(/(?<=[.!?])\s+/)
    .map((sentence) => sentence.trim())
    .filter(Boolean);
}

function lowercaseFirst(value: string): string {
  if (!value) return value;
  if (/^[A-Z]{2,}/.test(value)) return value;
  return `${value.charAt(0).toLowerCase()}${value.slice(1)}`;
}

export function fixGrammar(value: string): string {
  let clean = normalizeText(value);
  if (!clean) return "";

  for (const [pattern, replacement] of TYPO_FIXES) {
    clean = clean.replace(pattern, replacement);
  }

  clean = clean
    .replace(/\bi\b/g, "I")
    .replace(/\s+([,.;:!?])/g, "$1")
    .replace(/([,;:!?])(?=[^\s\d])/g, "$1 ")
    .replace(/\.{2,}/g, ".")
    .replace(/\s+/g, " ");

  clean = capitalizeSentences(clean);
  return ensureTerminalPunctuation(clean);
}

export function makeMoreProfessional(value: string): string {
  let clean = fixGrammar(value);
  for (const [pattern, replacement] of CONTRACTIONS) {
    clean = clean.replace(pattern, replacement);
  }
  for (const [pattern, replacement] of VERBOSE_REPLACEMENTS) {
    clean = clean.replace(pattern, replacement);
  }
  clean = clean
    .replace(/\bkind of\b/gi, "")
    .replace(/\bsort of\b/gi, "")
    .replace(/\bI'd love to\b/gi, "I would welcome the opportunity to")
    .replace(/\bI want to\b/gi, "I am eager to")
    .replace(/\ba lot of\b/gi, "considerable")
    .replace(/\blots of\b/gi, "a range of")
    .replace(FILLER_WORDS, "")
    .replace(/\s{2,}/g, " ");
  return fixGrammar(clean);
}

export function improveWriting(value: string): string {
  let clean = makeMoreProfessional(value);
  clean = clean
    .replace(/\bI was able to\b/gi, "I managed to")
    .replace(/\bI helped to\b/gi, "I worked to")
    .replace(/\bI think\b/gi, "I believe")
    .replace(/\bI feel\b/gi, "I believe")
    .replace(/\bI want to\b/gi, "I aim to")
    .replace(/\bmade sure\b/gi, "ensured")
    .replace(/\bfound out\b/gi, "discovered")
    .replace(/\bget in touch\b/gi, "contact")
    .replace(/\bAlso,\s+/g, "In addition, ")
    .replace(/\bBut\s+/g, "However, ")
    .replace(/\bSo,\s+/g, "As a result, ")
    .replace(/\s{2,}/g, " ");
  return fixGrammar(clean);
}

export function shortenWriting(value: string): string {
  let clean = makeMoreProfessional(value);
  if (!clean) return "";

  clean = clean
    .replace(/\bI would like to take this opportunity to\b/gi, "I want to")
    .replace(/\bplease do not hesitate to\b/gi, "please")
    .replace(/\bI am of the opinion that\b/gi, "I believe")
    .replace(/\bin my personal opinion\b/gi, "I believe");

  const sentences = splitSentences(clean);
  if (sentences.length > 3) {
    const kept = [sentences[0], sentences[1], sentences[sentences.length - 1]];
    clean = kept.join(" ");
  }

  const words = clean.split(/\s+/);
  if (words.length > 85) {
    clean = words.slice(0, 85).join(" ").replace(/[,;:]?\s*(?:and|but|or|the|a|an|to|of|for|with)?$/i, "");
    clean = ensureTerminalPunctuation(clean);
  }

  return fixGrammar(clean);
}

function contactCompany(letter: CoverLetterData): string {
  return letter.recipient.company.trim();
}

export function expandWriting(
  value: string,
  key: LetterParagraphKey,
  letter: CoverLetterData,
): string {
  const clean = fixGrammar(value);
  const company = contactCompany(letter);
  const role = letter.job.jobTitle.trim();
  const target = role ? `the ${role} role` : "the role";
  const companyPhrase = company ? company : "your team";
  let addition = "";

  if (key === "opening") {
    addition = `I would approach the opportunity to contribute to ${companyPhrase} with care and focus.`;
  } else if (key === "qualifications") {
    addition = `I would bring this experience directly to ${target}.`;
  } else if (key === "value") {
    addition = `I would welcome the chance to apply this perspective to the priorities described in ${target}.`;
  } else {
    addition = "I would be glad to provide any further detail you need.";
  }

  if (clean.toLowerCase().includes(addition.toLowerCase())) return clean;
  return fixGrammar(`${clean} ${addition}`);
}

function applyToneBase(value: string, tone: LetterTone): string {
  let clean = makeMoreProfessional(value);

  if (tone === "professional") {
    return clean;
  }

  if (tone === "formal") {
    clean = clean
      .replace(/\bI am eager to\b/gi, "I am keen to")
      .replace(/\bI would welcome the chance\b/gi, "I would welcome the opportunity")
      .replace(/\bI would be glad\b/gi, "I would be pleased")
      .replace(/\bThanks\b/gi, "Thank you")
      .replace(/\bHi\b/gi, "Dear");
    return fixGrammar(clean);
  }

  if (tone === "friendly") {
    for (const [pattern, replacement] of INFORMAL_CONTRACTIONS) {
      clean = clean.replace(pattern, replacement);
    }
    clean = clean
      .replace(/\bI would welcome the opportunity to\b/gi, "I'd be glad to")
      .replace(/\bI would be glad to\b/gi, "I'd be happy to")
      .replace(/\bI am eager to\b/gi, "I'm keen to");
    return fixGrammar(clean);
  }

  if (tone === "confident") {
    clean = clean
      .replace(/\bI think\b/gi, "")
      .replace(/\bI feel\b/gi, "")
      .replace(/\bperhaps\b/gi, "")
      .replace(/\bhopefully\b/gi, "")
      .replace(/\bI hope to\b/gi, "I am ready to")
      .replace(/\bI would welcome the opportunity to discuss\b/gi, "I am ready to discuss")
      .replace(/\bI would welcome the chance to\b/gi, "I am ready to")
      .replace(/\bI believe\b/gi, "I am confident")
      .replace(/\bI am eager to\b/gi, "I am prepared to");
    return fixGrammar(clean);
  }

  clean = clean
    .replace(/\bI am interested in\b/gi, "I am genuinely excited about")
    .replace(/\bI would welcome the opportunity to discuss\b/gi, "I would be delighted to discuss")
    .replace(/\bI would welcome the chance to\b/gi, "I would be delighted to")
    .replace(/\bI am eager to\b/gi, "I am enthusiastic about the chance to")
    .replace(/\bThank you for considering\b/gi, "Thank you sincerely for considering");
  return fixGrammar(clean);
}

export function changeTone(value: string, tone: LetterTone): string {
  return applyToneBase(value, tone);
}

export function rewriteParagraph(value: string): string {
  let clean = makeMoreProfessional(value);
  clean = clean
    .replace(/\bI am applying for\b/gi, "I am writing to apply for")
    .replace(/\bMy experience includes\b/gi, "My background covers")
    .replace(/\bI have worked as\b/gi, "My work has included the role of")
    .replace(/\bI developed\b/gi, "I created")
    .replace(/\bI completed\b/gi, "I finished")
    .replace(/\bI received\b/gi, "I earned")
    .replace(/\bI work with\b/gi, "My toolkit includes")
    .replace(/\bI would bring\b/gi, "I can offer")
    .replace(/\bI would welcome the chance to\b/gi, "I would value the chance to")
    .replace(/\bThank you for considering\b/gi, "Thank you for reviewing")
    .replace(/\bA relevant example is\b/gi, "One relevant example is");

  const sentences = splitSentences(clean);
  if (sentences.length === 2 && Math.random() < 0.001) {
    clean = `${sentences[1]} ${sentences[0]}`;
  }
  return fixGrammar(clean);
}

export function generateCoverLetterDraft(letter: CoverLetterData): CoverLetterDraft {
  const { personal, recipient, job, background } = letter;
  const company = recipient.company.trim();
  const role = job.jobTitle.trim();
  const manager = recipient.hiringManager.trim();
  const greeting = manager ? `Dear ${manager},` : "Dear Hiring Manager,";

  const target = role && company ? `the ${role} position at ${company}` : role ? `the ${role} position` : company ? `the open position at ${company}` : "this opportunity";
  const openingParts: string[] = [];

  if (role || company) {
    openingParts.push(`I am applying for ${target}.`);
  }
  if (job.jobSource.trim()) {
    openingParts.push(`I came across the role through ${job.jobSource.trim().replace(/^through\s+/i, "")}.`);
  }
  if (background.motivation.trim()) {
    openingParts.push(ensureTerminalPunctuation(background.motivation.trim()));
  } else if (!role && !company) {
    openingParts.push("I am writing to introduce my background and interest in this opportunity.");
  }

  const qualificationParts: string[] = [];
  const experience = normalizeText(background.experience);
  if (experience) {
    if (/^(I|My|We)\b/i.test(experience)) {
      qualificationParts.push(ensureTerminalPunctuation(experience));
    } else {
      const firstSentence = splitSentences(experience)[0] ?? experience;
      const roleMatch = firstSentence.match(/^(.+?) at ([^,.(]+)(?:[,.]|$)/i);
      if (roleMatch) {
        const rest = experience.slice(firstSentence.length).trim();
        qualificationParts.push(
          ensureTerminalPunctuation(
            `I have worked as ${roleMatch[1].trim()} at ${roleMatch[2].trim()}${rest ? `. ${rest}` : ""}`,
          ),
        );
      } else {
        qualificationParts.push(
          ensureTerminalPunctuation(`My experience includes ${lowercaseFirst(experience)}`),
        );
      }
    }
  }

  const education = normalizeText(background.education);
  if (education) {
    if (/^(I|My|We)\b/i.test(education)) {
      qualificationParts.push(ensureTerminalPunctuation(education));
    } else {
      qualificationParts.push(
        ensureTerminalPunctuation(`My education includes ${lowercaseFirst(education)}`),
      );
    }
  }

  const valueParts: string[] = [];
  const skills = normalizeText(background.skills);
  if (skills) {
    if (/^(I|My|We)\b/i.test(skills)) {
      valueParts.push(ensureTerminalPunctuation(skills));
    } else {
      valueParts.push(ensureTerminalPunctuation(`I work with ${skills}`));
    }
  }

  const projects = normalizeText(background.projects);
  if (projects) {
    if (/^(I|My|We)\b/i.test(projects)) {
      valueParts.push(ensureTerminalPunctuation(projects));
    } else {
      valueParts.push(ensureTerminalPunctuation(`Relevant project work includes ${lowercaseFirst(projects)}`));
    }
  }

  const achievements = normalizeText(background.achievements);
  if (achievements) {
    if (/^(I|My|We)\b/i.test(achievements)) {
      valueParts.push(ensureTerminalPunctuation(achievements));
    } else {
      valueParts.push(ensureTerminalPunctuation(`Other relevant achievements include ${lowercaseFirst(achievements)}`));
    }
  }

  if (valueParts.length && company) {
    valueParts.push(
      ensureTerminalPunctuation(
        `I would bring this mix of practical experience and evidence to ${company}`,
      ),
    );
  }

  const closing = ensureTerminalPunctuation(
    `I would welcome the opportunity to discuss ${role ? `the ${role} role` : "the role"}${company ? ` and how my background can support ${company}` : ""}. Thank you for considering my application.`,
  );

  return {
    greeting,
    opening: openingParts.join(" "),
    qualifications: qualificationParts.join(" "),
    value: valueParts.join(" "),
    closing,
    signoff: personal.fullName.trim() ? "Sincerely," : "Sincerely,",
  };
}

export function effectiveDraft(letter: CoverLetterData): CoverLetterDraft {
  return letter.draftEdited ? letter.draft : generateCoverLetterDraft(letter);
}

export function draftParagraphEntries(draft: CoverLetterDraft): Array<{
  key: LetterParagraphKey;
  label: string;
  value: string;
}> {
  return [
    { key: "opening", label: "Opening", value: draft.opening },
    { key: "qualifications", label: "Qualifications", value: draft.qualifications },
    { key: "value", label: "Value you bring", value: draft.value },
    { key: "closing", label: "Closing", value: draft.closing },
  ];
}

export function recipientLines(letter: CoverLetterData): string[] {
  return [
    letter.recipient.hiringManager.trim(),
    letter.recipient.company.trim(),
    ...letter.recipient.companyAddress
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean),
  ].filter(Boolean);
}

export function letterToPlainText(letter: CoverLetterData, draft: CoverLetterDraft): string {
  const contact = coverLetterContactLine(letter);
  const header = [letter.personal.fullName.trim(), contact].filter(Boolean).join("\n");
  const recipient = recipientLines(letter).join("\n");
  const body = [draft.opening, draft.qualifications, draft.value, draft.closing]
    .map((paragraph) => paragraph.trim())
    .filter(Boolean)
    .join("\n\n");

  return [
    header,
    "",
    formatLetterDate(letter.date, letter.design.dateFormat),
    "",
    recipient,
    "",
    draft.greeting,
    "",
    body,
    "",
    draft.signoff,
    letter.personal.fullName.trim(),
  ]
    .filter((part) => part !== "")
    .join("\n");
}
