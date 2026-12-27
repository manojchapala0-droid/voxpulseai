export function Icon({
  name,
  className = "h-4 w-4",
}: {
  name: "grid" | "phone" | "chat" | "pen" | "key" | "menu" | "close" | "check";
  className?: string;
}) {
  const props = {
    className,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.7,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };

  if (name === "grid") {
    return (
      <svg {...props}>
        <path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z" />
      </svg>
    );
  }
  if (name === "phone") {
    return (
      <svg {...props}>
        <path d="M6.5 3.5h2.2l1.3 3.2-1.6 1a12.5 12.5 0 0 0 6 6l1-1.6 3.2 1.3v2.2A2 2 0 0 1 16.6 17 15.5 15.5 0 0 1 5 5.4a2 2 0 0 1 1.5-1.9z" />
      </svg>
    );
  }
  if (name === "chat") {
    return (
      <svg {...props}>
        <path d="M6 16.5 3.8 19V6.8A2.3 2.3 0 0 1 6.1 4.5h11.8A2.3 2.3 0 0 1 20.2 6.8v7.4a2.3 2.3 0 0 1-2.3 2.3H6z" />
        <path d="M8 9.2h8M8 12.2h5" />
      </svg>
    );
  }
  if (name === "pen") {
    return (
      <svg {...props}>
        <path d="M4 20h4l10.2-10.2a2.1 2.1 0 0 0-3-3L5 17v3z" />
        <path d="m13.2 6.8 3 3" />
      </svg>
    );
  }
  if (name === "key") {
    return (
      <svg {...props}>
        <circle cx="8" cy="14" r="3.2" />
        <path d="M11 14h9l-2 2 1.5 1.5L18 19" />
      </svg>
    );
  }
  if (name === "menu") {
    return (
      <svg {...props}>
        <path d="M4 7h16M4 12h16M4 17h16" />
      </svg>
    );
  }
  if (name === "close") {
    return (
      <svg {...props}>
        <path d="M6 6l12 12M18 6 6 18" />
      </svg>
    );
  }
  return (
    <svg {...props}>
      <path d="m5 12 4.2 4.2L19 7.5" />
    </svg>
  );
}
