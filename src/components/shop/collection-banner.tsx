"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

/** The cream title band above a product listing. */
export function CollectionBanner({ title, text, art }: { title: string; text: string; art: string[] }) {
  const [expanded, setExpanded] = useState(false);
  const [cutOff, setCutOff] = useState(false);
  const textRef = useRef<HTMLParagraphElement>(null);

  // "Read More" appears only when the two lines really do hide something.
  useEffect(() => {
    const element = textRef.current;
    if (!element || expanded) return;
    const observer = new ResizeObserver(() => setCutOff(element.scrollHeight > element.clientHeight + 1));
    observer.observe(element);
    return () => observer.disconnect();
  }, [expanded, text]);

  return (
    <div className="flex min-h-[101px] items-center justify-between gap-6 rounded-sm bg-[#f5e9c4] px-5 py-3 lg:min-h-[138px]">
      <div className="min-w-0">
        <h1 className="text-xl font-semibold! text-ink lg:text-[30px]">{title}</h1>
        {/* One short paragraph: cut to two lines on small screens until asked for. */}
        <p ref={textRef} className={cn("mt-1 max-w-3xl text-sm text-ink/75 lg:mt-2", !expanded && "max-lg:line-clamp-2")}>{text}</p>
        {cutOff || expanded ? (
          <button type="button" onClick={() => setExpanded((value) => !value)} aria-expanded={expanded} className="text-sm font-medium text-ink/45 lg:hidden">
            {expanded ? "Read Less" : "Read More"}
          </button>
        ) : null}
      </div>
      <div aria-hidden="true" className="hidden h-32 shrink-0 items-center lg:flex">
        {art.map((name, index) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={name} src={`/art/${name}.svg`} alt="" className={cn("object-contain", art.length > 1 ? "h-28 w-28" : "h-32 w-32", index > 0 && "-ml-8")} />
        ))}
      </div>
    </div>
  );
}
