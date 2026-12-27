import type { ChatConfig, ReceptionistConfig, VoiceStyle } from "./workspace";

function applyVoice(style: VoiceStyle, line: string) {
  if (style === "energetic") return `Great question. ${line.replace(/\.$/, "!")}`;
  if (style === "calm") return `Sure. ${line} Take your time.`;
  if (style === "warm") return `Of course. ${line}`;
  return line;
}

export function receptionistReply(utterance: string, config: ReceptionistConfig) {
  const q = utterance.toLowerCase();
  const name = config.businessName || "the office";
  let line: string;

  if (/hour|open|close|saturday|sunday|weekend/.test(q)) {
    line = `${name} is open ${config.hours}. I can take a message or hold the next open visit.`;
  } else if (/price|cost|how much|fee|consult/.test(q)) {
    line = `For ${config.services}, the team confirms the exact fee on the booking. I can get that visit on the calendar.`;
  } else if (/book|appointment|schedule|visit|come in|reserve/.test(q)) {
    line = `I can reserve time with ${name}. Which day should I aim for, and what is the best callback number?`;
  } else if (/human|person|staff|manager|representative|someone/.test(q)) {
    line = `I will flag this for a teammate at ${name}. Say your name and the best number, and they will call you back.`;
  } else if (/service|offer|do you|what do|implant|cleaning/.test(q)) {
    line = `${name} currently covers ${config.services}. Which of those should I note on the call?`;
  } else if (/emergency|urgent|asap|pain|tonight/.test(q)) {
    line = config.afterHours
      ? `I am marking this urgent for ${name}. Leave the best callback number and a one-line reason.`
      : `I will mark this for the first open chair at ${name}. What is the best number to reach you?`;
  } else {
    line = `I can help with hours, ${config.services}, or a booking. What do you need from ${name}?`;
  }

  return applyVoice(config.voiceStyle, line);
}

export function openingLine(config: ReceptionistConfig) {
  if (!config.afterHours) return config.greeting;
  return `${config.greeting} You have reached us outside ${config.hours}. I can take a message or flag an urgent visit.`;
}

export function chatGreeting(config: ChatConfig) {
  return `Hi, I am the assistant for ${config.businessName}. ${config.description} Ask about hours, pricing, or booking.`;
}

export function chatReply(utterance: string, config: ChatConfig) {
  const q = utterance.toLowerCase();
  const name = config.businessName || "the team";

  if (/hour|open|close|saturday|sunday|weekend/.test(q)) {
    return {
      text: `${name} is open ${config.hours}. I can pass along a preferred time if you share it.`,
      capture: false,
    };
  }
  if (/price|cost|how much|fee|pricing|package/.test(q)) {
    return {
      text: config.pricing,
      capture: false,
    };
  }
  if (/service|offer|what do|help with|implant|cleaning/.test(q)) {
    return {
      text: `${name} can help with ${config.services}. Tell me which one you want and I will collect your details.`,
      capture: false,
    };
  }
  if (/where|address|location|website|whatsapp/.test(q)) {
    return {
      text: `You can reach ${name} on the site at ${config.website} or on WhatsApp at ${config.whatsapp}.`,
      capture: false,
    };
  }
  if (/book|appointment|schedule|quote|call me|human|person|callback|reserve/.test(q)) {
    return {
      text: `I can send this to ${name}. Add your name and the best email or phone, and the team will follow up.`,
      capture: true,
    };
  }
  return {
    text: `I can answer hours, pricing, and ${config.services}. If you want a person to follow up, say “book a visit.”`,
    capture: false,
  };
}
