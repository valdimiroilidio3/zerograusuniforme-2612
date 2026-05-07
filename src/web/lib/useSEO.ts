import { useEffect } from "react";

const BASE_TITLE = "Zero Graus";

export function usePageTitle(title?: string) {
  useEffect(() => {
    document.title = title ? `${title} — ${BASE_TITLE}` : `${BASE_TITLE} · Uniformes & Equipamentos`;
    return () => { document.title = `${BASE_TITLE} · Uniformes & Equipamentos`; };
  }, [title]);
}

export function useMetaDescription(desc: string) {
  useEffect(() => {
    let tag = document.querySelector('meta[name="description"]') as HTMLMetaElement | null;
    if (!tag) {
      tag = document.createElement("meta");
      tag.name = "description";
      document.head.appendChild(tag);
    }
    const prev = tag.content;
    tag.content = desc;
    return () => { tag!.content = prev; };
  }, [desc]);
}
