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
  currentCompany = ""
): string {
  return text
    .replace(/\{\{position\}\}/g, position || "Frontend Developer")
    .replace(/\{\{companyName\}\}/g, "your organization")
    .replace(/\{\{experience\}\}/g, experience.trim() || "3.6 Years")
    .replace(
      /\{\{currentCompany\}\}/g,
      currentCompany.trim() || "CETPA Infotech (Govt. Client: DFCCIL)"
    );
}

export function renderFormattedPreview(
  text: string,
  position: string,
  experience = "",
  currentCompany = ""
) {
  const filled = applyPreviewPlaceholders(
    text,
    position,
    experience,
    currentCompany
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
