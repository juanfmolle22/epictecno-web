import { Plus } from "lucide-react";
import { PREGUNTAS } from "@/content/site";

export function PreguntasFrecuentes({
  preguntas = PREGUNTAS,
}: {
  preguntas?: { pregunta: string; respuesta: string }[];
}) {
  return (
    <div className="divide-y divide-bruma border-y border-tinta">
      {preguntas.map((p) => (
        <details key={p.pregunta} className="group">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-6 [&::-webkit-details-marker]:hidden">
            <h3 className="text-xl font-semibold md:text-2xl">{p.pregunta}</h3>
            <span className="grid size-10 shrink-0 place-items-center rounded-full border border-tinta/20 transition-transform duration-300 group-open:rotate-45 group-open:border-cobalto group-open:bg-cobalto group-open:text-white motion-reduce:transition-none">
              <Plus className="size-5" aria-hidden />
            </span>
          </summary>
          <p className="max-w-3xl pb-7 text-lg text-tinta-suave">{p.respuesta}</p>
        </details>
      ))}
    </div>
  );
}
