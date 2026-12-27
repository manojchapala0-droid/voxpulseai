export type CopyInput = {
  niche: string;
  topic: string;
  offer: string;
  tone: string;
  audience: string;
};

export type GeneratedPack = {
  posts: { channel: string; text: string }[];
  email: { subject: string; body: string };
  ads: { headline: string; primary: string; cta: string }[];
};

export const DEFAULT_COPY_INPUT: CopyInput = {
  niche: "cosmetic dentistry",
  topic: "same-week implant consults",
  offer: "a complimentary 3D scan this month",
  tone: "Confident",
  audience: "adults nearby who have been putting off treatment",
};

export type ContentRecord = {
  id: string;
  input: CopyInput;
  pack: GeneratedPack;
  source: "openai" | "local";
};

const TONE_LINE: Record<string, string> = {
  Confident: "Write with quiet certainty and short sentences.",
  Friendly: "Write like a helpful front desk, warm and plainspoken.",
  Direct: "Write short, specific lines with no filler.",
  Premium: "Write with restraint, precise nouns, and no hype.",
};

export function normalizeCopyInput(value: unknown): CopyInput {
  const source = value && typeof value === "object" ? (value as Record<string, unknown>) : {};
  function clip(field: keyof CopyInput, max: number) {
    const incoming = source[field];
    return typeof incoming === "string" && incoming.trim()
      ? incoming.slice(0, max)
      : DEFAULT_COPY_INPUT[field];
  }
  const tone = clip("tone", 40);
  return {
    niche: clip("niche", 80),
    topic: clip("topic", 120),
    offer: clip("offer", 160),
    tone: TONE_LINE[tone] ? tone : DEFAULT_COPY_INPUT.tone,
    audience: clip("audience", 160),
  };
}

function angle(input: CopyInput, variant: number) {
  const hooks = [
    `${input.topic} is the work ${input.audience} keep postponing.`,
    `Open the week with a clear offer: ${input.offer}.`,
    `If you are searching for ${input.niche}, start with one specific next step.`,
  ];
  return hooks[variant % hooks.length];
}

export function generateLocalPack(input: CopyInput, variant: number): GeneratedPack {
  const hook = angle(input, variant);
  const tone = input.tone.toLowerCase();
  return {
    posts: [
      {
        channel: "LinkedIn",
        text: `${hook}\n\nFor ${input.niche} teams, the useful move is not a louder ad. It is a faster answer. We are offering ${input.offer} for ${input.audience}.\n\nReply with “scan” and I will send the booking link.\n\nTone: ${tone}. No invented reviews.`,
      },
      {
        channel: "Instagram",
        text: `${input.topic}.\n${input.offer}.\nBuilt for ${input.audience}.\n\nSave this if you have been waiting for a simpler way to start. Link in bio to book.`,
      },
      {
        channel: "Facebook",
        text: `${hook}\n\nHere is the offer: ${input.offer}.\nIt is for ${input.audience} looking into ${input.niche}.\n\nComment “details” or send a message and the team will follow up with times.`,
      },
    ],
    email: {
      subject: `${input.topic}: ${input.offer}`,
      body: `Hi {{first_name}},\n\n${hook}\n\nI am writing because ${input.audience} usually hit the same stall: they want ${input.niche} help, then the next step is unclear.\n\nThis month the offer is simple: ${input.offer}.\n\nIf you want the next available time, reply with a day that works. If this is not relevant, reply “no” and I will close the loop.\n\n— The ${input.niche} team`,
    },
    ads: [
      {
        headline: input.topic.slice(0, 40),
        primary: `${input.offer}. For ${input.audience}. See times for ${input.niche} without sitting on hold.`,
        cta: "Book now",
      },
      {
        headline: `Start with ${input.niche}`.slice(0, 40),
        primary: `${hook} ${input.offer}. Tell us the day you want and the team confirms by message.`,
        cta: "Get the offer",
      },
    ],
  };
}

export function packToText(pack: GeneratedPack) {
  const posts = pack.posts.map((post) => `${post.channel}\n${post.text}`).join("\n\n");
  const ads = pack.ads
    .map((ad) => `${ad.headline}\n${ad.primary}\nCTA: ${ad.cta}`)
    .join("\n\n");
  return `${posts}\n\nEMAIL\n${pack.email.subject}\n${pack.email.body}\n\nADS\n${ads}`;
}

export function parsePack(value: unknown): GeneratedPack | null {
  if (!value || typeof value !== "object") return null;
  const pack = value as Partial<GeneratedPack>;
  if (!Array.isArray(pack.posts) || !pack.email || !Array.isArray(pack.ads)) return null;
  const posts = pack.posts
    .filter(
      (post): post is { channel: string; text: string } =>
        !!post &&
        typeof post === "object" &&
        typeof (post as { channel?: string }).channel === "string" &&
        typeof (post as { text?: string }).text === "string",
    )
    .slice(0, 4)
    .map((post) => ({ channel: post.channel.slice(0, 40), text: post.text.slice(0, 1200) }));
  const ads = pack.ads
    .filter(
      (ad): ad is { headline: string; primary: string; cta: string } =>
        !!ad &&
        typeof ad === "object" &&
        typeof (ad as { headline?: string }).headline === "string" &&
        typeof (ad as { primary?: string }).primary === "string" &&
        typeof (ad as { cta?: string }).cta === "string",
    )
    .slice(0, 3)
    .map((ad) => ({
      headline: ad.headline.slice(0, 80),
      primary: ad.primary.slice(0, 500),
      cta: ad.cta.slice(0, 40),
    }));
  const subject = pack.email.subject;
  const body = pack.email.body;
  if (!posts.length || !ads.length || typeof subject !== "string" || typeof body !== "string") return null;
  return {
    posts,
    ads,
    email: { subject: subject.slice(0, 140), body: body.slice(0, 2000) },
  };
}

export function buildCopyPrompt(input: CopyInput) {
  const tone = TONE_LINE[input.tone] ?? `Write in a ${input.tone} voice.`;
  return [
    "Return JSON only with this shape:",
    '{"posts":[{"channel":"LinkedIn","text":""},{"channel":"Instagram","text":""},{"channel":"Facebook","text":""}],"email":{"subject":"","body":""},"ads":[{"headline":"","primary":"","cta":""},{"headline":"","primary":"","cta":""}]}',
    tone,
    "Write original promotional copy for a local business.",
    "Do not invent statistics, testimonials, star ratings, guarantees, or medical outcomes.",
    "Use the offer exactly. Keep headlines under 40 characters.",
    `Niche: ${input.niche}`,
    `Topic: ${input.topic}`,
    `Offer: ${input.offer}`,
    `Audience: ${input.audience}`,
  ].join("\n");
}
