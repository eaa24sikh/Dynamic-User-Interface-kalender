import Link from "next/link";
import styles from "./NoteList.module.css";

// Oversigten under fanen "Noter": en knap med titlen for hver note.
// Trykker man på en, åbner noten på kortet (nr i adressen).
//
//   notes   – noterne fra getNotes(), fx [{ id, title, content }]
//   dateIso – dagen, fx "2026-11-09"
export default function NoteList({ notes, dateIso }) {
  return (
    <ul className={styles.list}>
      {notes.map((note, index) => (
        <li key={note.id}>
          <Link href={`/dag?dato=${dateIso}&fane=noter&nr=${index}`} scroll={false} className={styles.note}>
            {note.title}
          </Link>
        </li>
      ))}
    </ul>
  );
}
