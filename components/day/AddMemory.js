"use client";

// "use client" betyder, at panelet kører i browseren.
// Det skal det, fordi billedet sendes af sted, så snart man har valgt det.

import { useActionState } from "react";
import Image from "next/image";
import Link from "next/link";
import { uploadPhoto } from "@/app/dag/actions";
import Icon from "@/components/Icon";
import styles from "./AddMemory.module.css";

// Panelet "Tilføj minde", der kommer op nederst på dagssiden.
// Man kan tage et billede med kameraet eller vælge et fra kamerarullen.
//
//   date      – dagen, fx "2026-11-09"
//   closeHref – adressen krydset går til (dagssiden uden panelet)
export default function AddMemory({ date, closeHref }) {
  // state er svaret (fx en fejlbesked), og pending er true, mens billedet uploades.
  const [state, formAction, pending] = useActionState(uploadPhoto, {});

  // Når man har valgt et billede, sendes formularen med det samme
  function sendPhoto(event) {
    if (event.target.files.length > 0) {
      event.target.form.requestSubmit();
    }
  }

  return (
    <div className={styles.overlay}>
      {/* Trykker man ved siden af panelet, lukker det */}
      <Link href={closeHref} scroll={false} className={styles.backdrop} aria-label="Luk" />

      <section className={styles.panel} aria-labelledby="add-memory-title">
        <h2 id="add-memory-title" className={styles.title}>
          <span>Tilføj minde</span>
        </h2>

        <Link href={closeHref} scroll={false} className={styles.close} aria-label="Luk">
          <Image src="/icons/dag/close.svg" alt="" width={26} height={26} />
        </Link>

        <div className={styles.options}>
          {/* capture="environment" åbner kameraet direkte på en telefon */}
          <form action={formAction}>
            <input type="hidden" name="date" value={date} />
            <label className={styles.option}>
              <input
                type="file"
                name="photo"
                accept="image/*"
                capture="environment"
                className={styles.fileInput}
                onChange={sendPhoto}
                disabled={pending}
              />
              <Icon src="/icons/dag/camera.svg" width={40} height={34} color="var(--maaned-oeverst)" />
              <span>Tag billede</span>
            </label>
          </form>

          <form action={formAction}>
            <input type="hidden" name="date" value={date} />
            <label className={styles.option}>
              <input
                type="file"
                name="photo"
                accept="image/*"
                className={styles.fileInput}
                onChange={sendPhoto}
                disabled={pending}
              />
              <Icon src="/icons/dag/gallery.svg" width={40} height={34} color="var(--maaned-oeverst)" />
              <span>
                Vælg fra
                <br />
                kamerarulle
              </span>
            </label>
          </form>
        </div>

        {pending && <p className={styles.message}>Uploader billede…</p>}
        {!pending && state.error && (
          <p className={styles.message} role="alert">
            {state.error}
          </p>
        )}
      </section>
    </div>
  );
}
