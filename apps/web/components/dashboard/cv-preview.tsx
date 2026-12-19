import type { CvData } from "./cv-data";

export function CvPreview({ cv, template }: { cv: CvData; template: number }) {
  const accent = ["border-neutral-800", "border-lime-500", "border-neutral-400"][template] ?? "border-neutral-800";
  const center = template === 2;
  const skills = cv.skills.split(",").map((s) => s.trim()).filter(Boolean);

  return (
    <div className="aspect-[1/1.414] w-full overflow-hidden rounded-md bg-white p-5 text-[9px] leading-snug text-neutral-800 shadow-lg ring-1 ring-black/10">
      <header className={`border-b-2 pb-2 ${accent} ${center ? "text-center" : ""}`}>
        <h3 className="text-base font-bold">{cv.name || "—"}</h3>
        <p className="text-neutral-500">{cv.jobTitle}</p>
        <p className="text-neutral-500">{[cv.email, cv.phone].filter(Boolean).join(" · ")}</p>
      </header>
      {cv.summary && <p className="mt-2">{cv.summary}</p>}
      {(cv.role || cv.company) && (
        <section className="mt-2">
          <h4 className="font-bold uppercase tracking-wide">
            {[cv.role, cv.company].filter(Boolean).join(" · ")}
          </h4>
          <p>{cv.description}</p>
        </section>
      )}
      {(cv.school || cv.degree) && (
        <section className="mt-2">
          <h4 className="font-bold uppercase tracking-wide">{cv.school}</h4>
          <p>{cv.degree}</p>
        </section>
      )}
      {skills.length > 0 && (
        <p className="mt-2 flex flex-wrap gap-1">
          {skills.map((s) => (
            <span key={s} className="rounded-md bg-neutral-200 px-1.5 py-0.5">
              {s}
            </span>
          ))}
        </p>
      )}
      {cv.project && <p className="mt-2 font-semibold">{cv.project}</p>}
    </div>
  );
}
