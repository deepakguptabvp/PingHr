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
  experience = "",
  currentCompany = "",
  candidateName = ""
): string {
  return text
    .replace(/\{\{position\}\}/g, position || "Frontend Developer")
    .replace(/\{\{companyName\}\}/g, "your organization")
    .replace(/\{\{experience\}\}/g, experience.trim() || "[Your Experience]")
    .replace(
      /\{\{currentCompany\}\}/g,
      currentCompany.trim() || "[Your Current Company]"
    )
    .replace(/\{\{candidateName\}\}/g, candidateName.trim() || "[Your Name]");
}

export function renderFormattedPreview(
  text: string,
  position: string,
  experience = "",
  currentCompany = "",
  candidateName = ""
) {
  const filled = applyPreviewPlaceholders(
    text,
    position,
    experience,
    currentCompany,
    candidateName
  );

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
