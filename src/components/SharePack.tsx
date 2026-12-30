import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowUpFromBracket, faCheck, faLink } from "@fortawesome/free-solid-svg-icons";

export default function SharePack({ id, title }: { id: string; title: string }) {
  const { t } = useTranslation();
  const [status, setStatus] = useState<"ready" | "copied" | "manual">("ready");
  const url = `https://cards.songhai.site/packs/${encodeURIComponent(id)}/`;
  const native = typeof navigator.share === "function";
  const label = t(status === "copied" ? "gameLibrary.copied" : native ? "gameLibrary.share" : "gameLibrary.copy");

  useEffect(() => {
    if (status !== "copied") return;
    const timer = window.setTimeout(() => setStatus("ready"), 1800);
    return () => window.clearTimeout(timer);
  }, [status]);

  const share = async () => {
    if (native) {
      try {
        await navigator.share({ title: title + " · Frankie Cards", url });
        return;
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setStatus("copied");
    } catch {
      setStatus("manual");
    }
  };

  return (
    <div className="relative">
      <button type="button" className="material-control theme-secondary-control grid size-12 place-items-center rounded-full cursor-pointer"
        aria-label={label} title={label} onClick={share}>
        <FontAwesomeIcon icon={status === "copied" ? faCheck : native ? faArrowUpFromBracket : faLink} />
      </button>
      <span role="status" className="sr-only">{status === "copied" ? label : ""}</span>
      {status === "manual" && (
        <input autoFocus readOnly aria-label={t("gameLibrary.copy")} value={url} onFocus={(event) => event.target.select()}
          onBlur={() => setStatus("ready")} onKeyDown={(event) => { if (event.key === "Escape") setStatus("ready"); }}
          className="absolute right-0 top-0 h-12 w-[min(15rem,70vw)] rounded-xl bg-white px-3 text-base text-black" />
      )}
    </div>
  );
}
