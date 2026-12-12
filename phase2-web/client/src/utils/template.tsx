export function countEmailTokens(rawEmails: string): number {
  return rawEmails
    .replace(/mailto:/gi, "")
    .split(/[\s,;]+/)
    .map((s) => s.trim())
    .filter(Boolean).length;
}

export function applyPreviewPlaceholders(
  text: string,
  position: string,
  companyName = "Acme Corp"
): string {
  return text
    .replace(/\{\{position\}\}/g, position || "Frontend Developer")
    .replace(/\{\{companyName\}\}/g, companyName);
}

export function renderFormattedPreview(text: string, position: string) {
  const filled = applyPreviewPlaceholders(text, position);

  return filled.split(/\n{2,}/).map((para, idx) => (
    <p key={idx} className="mb-3 last:mb-0 leading-relaxed text-slate-800">
      {para.split("\n").map((line, lIdx) => (
        <span key={lIdx}>
          {lIdx > 0 && <br />}
          {line.split(/(\*\*.*?\*\*)/g).map((part, pIdx) =>
            part.startsWith("**") && part.endsWith("**") ? (
              <strong key={pIdx} className="font-semibold text-slate-950">
                {part.slice(2, -2)}
              </strong>
            ) : (
              <span key={pIdx}>{part}</span>
            )
          )}
        </span>
      ))}
    </p>
  ));
}
