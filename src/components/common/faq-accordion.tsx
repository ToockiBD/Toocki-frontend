import { Minus, Plus } from "lucide-react";

export interface FaqItem {
  question: string;
  answer: string;
}

/** Separate white rows with a plus, as on a support page. */
export function FaqAccordion({ items }: { items: FaqItem[] }) {
  return (
    <div className="space-y-4">
      {items.map((item) => (
        <details key={item.question} className="group rounded-sm bg-white">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 text-base font-medium text-ink md:px-7 [&::-webkit-details-marker]:hidden">
            {item.question}
            <Plus className="h-4 w-4 shrink-0 group-open:hidden" aria-hidden="true" />
            <Minus className="hidden h-4 w-4 shrink-0 group-open:block" aria-hidden="true" />
          </summary>
          <p className="px-5 pb-5 text-sm leading-6 text-ink-soft md:px-7">{item.answer}</p>
        </details>
      ))}
    </div>
  );
}
