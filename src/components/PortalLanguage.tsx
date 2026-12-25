import { useEffect, useRef } from "react";
import { Check, ChevronDown, Globe } from "lucide-react";
import { useLang, type Lang } from "../locale";

const languages: { code: Lang; label: string }[] = [
  { code: "ru", label: "Русский" },
  { code: "en", label: "English" },
];

export default function PortalLanguage() {
  const { lang, L, selectLanguage } = useLang();
  const pickerRef = useRef<HTMLDetailsElement>(null);
  const summaryRef = useRef<HTMLElement>(null);

  function close(restoreFocus = false) {
    if (pickerRef.current) pickerRef.current.open = false;
    if (restoreFocus) summaryRef.current?.focus();
  }

  useEffect(() => {
    function dismissOutside(event: PointerEvent) {
      if (event.target instanceof Node && !pickerRef.current?.contains(event.target)) {
        close();
      }
    }

    document.addEventListener("pointerdown", dismissOutside);
    return () => document.removeEventListener("pointerdown", dismissOutside);
  }, []);

  return (
    <details
      className="portal-language"
      ref={pickerRef}
      onBlur={(event) => {
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) close();
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape" && event.currentTarget.open) {
          event.preventDefault();
          event.stopPropagation();
          close(true);
        }
      }}
    >
      <summary ref={summaryRef} aria-label={`${L.lang_label} (${lang.toUpperCase()})`}>
        <Globe className="portal-language-globe" size={17} aria-hidden />
        {lang.toUpperCase()}
        <ChevronDown className="portal-language-chevron" size={14} aria-hidden />
      </summary>
      <div className="portal-language-options">
        {languages.map(({ code, label }) => (
          <button key={code} type="button" lang={code} aria-pressed={lang === code} onClick={() => {
            selectLanguage(code);
            close(true);
          }}>
            {label}
            {lang === code && <Check size={16} aria-hidden />}
          </button>
        ))}
      </div>
    </details>
  );
}
