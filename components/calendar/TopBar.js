import Link from "next/link";
import Icon from "@/components/Icon";
import styles from "./TopBar.module.css";

// Knapperne øverst på siden: tilbage-pil, indstillinger og plus.
//
//   backHref  – hvor tilbage-pilen går hen
//   backLabel – tekst ved pilen, fx "2026". Uden tekst bliver knappen en lille firkant.
//   dateIso   – den dag, plus-knappen opretter noget på
export default function TopBar({ backHref, backLabel, dateIso }) {
  // Uden tekst får knappen et navn til skærmlæsere, fordi man kun ser pilen
  let barClass = styles.topBar;
  let backName = undefined;

  if (!backLabel) {
    barClass = `${styles.topBar} ${styles.compact}`;
    backName = "Tilbage";
  }

  return (
    <nav className={barClass}>
      <Link href={backHref} className={styles.back} aria-label={backName}>
        <Icon
          src="/icons/chevron-back.svg"
          width={27}
          height={27}
          color="currentColor"
          className={styles.topBarIcon}
        />

        {backLabel && <span>{backLabel}</span>}
      </Link>

      <div className={styles.actions}>
        <Link
          href="/indstillinger"
          className={styles.iconButton}
          aria-label="Indstillinger"
        >
          <Icon
            src="/icons/settings.svg"
            width={28}
            height={28}
            color="currentColor"
            className={styles.topBarIcon}
          />
        </Link>

        <Link
          href={`/opret?dato=${dateIso}`}
          className={styles.iconButton}
          aria-label="Opret ny"
        >
          <Icon
            src="/icons/plus.svg"
            width={24}
            height={24}
            color="currentColor"
            className={styles.topBarIcon}
          />
        </Link>
      </div>
    </nav>
  );
}
