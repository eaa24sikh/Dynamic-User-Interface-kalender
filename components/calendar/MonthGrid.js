import Image from "next/image";
import Link from "next/link";
import { WEEKDAY_LABELS, formatLongDate, isoWeek } from "@/lib/calendar";
import styles from "./MonthGrid.module.css";

// Teksten skærmlæseren læser op for en dag, fx
// "tirsdag 17. november, 1 påmindelse, 2 begivenheder: Tandlæge, Fødselsdag"
function dayLabel(date, eventsOnDay, remindersOnDay, notesOnDay, sticker) {
  let dateText = formatLongDate(date);
  if (sticker) {
    dateText = `${dateText}, sticker: ${sticker}`;
  }

  // Farven på dagen kan man ikke se med en skærmlæser, så vi siger det også med ord
  if (remindersOnDay.length === 1) {
    dateText = `${dateText}, 1 påmindelse`;
  } else if (remindersOnDay.length > 1) {
    dateText = `${dateText}, ${remindersOnDay.length} påmindelser`;
  }
  if (notesOnDay.length === 1) {
    dateText = `${dateText}, 1 note`;
  } else if (notesOnDay.length > 1) {
    dateText = `${dateText}, ${notesOnDay.length} noter`;
  }

  if (eventsOnDay.length === 0) {
    return dateText;
  }

  const titles = [];
  for (const event of eventsOnDay) {
    titles.push(event.title);
  }

  let countText = "1 begivenhed";
  if (eventsOnDay.length > 1) {
    countText = `${eventsOnDay.length} begivenheder`;
  }

  return `${dateText}, ${countText}: ${titles.join(", ")}`;
}

// Selve kalenderen på månedssiden: ugedagene øverst, ugenummeret til venstre
// for hver uge og en kasse for hver dag.
//
//   weeks       – ugerne fra getMonthGrid() i lib/calendar.js
//   selectedIso – den valgte dag, fx "2026-11-09"
//   events      – begivenhederne fra getEvents() for de dage, der vises
//   reminders   – påmindelserne fra getReminders() for de dage, der vises
//   notes       – noterne fra getNotes() for de dage, der vises
//   stickers    – stickerne fra getDayStickers(), fx [{ date: "2026-11-10", sticker: "stjerne" }]
//   weekNumbers – true hvis ugenumrene skal vises
export default function MonthGrid({ weeks, selectedIso, events, reminders, notes, stickers, weekNumbers }) {
  // Uden ugenumre skal der ikke være plads til dem til venstre
  let className = "";
  if (!weekNumbers) {
    className = styles.noWeekNumbers;
  }

  return (
    <div className={className}>
      <div className={styles.weekdays}>
        {WEEKDAY_LABELS.map((label) => (
          <p key={label}>{label}</p>
        ))}
      </div>

      <div className={styles.grid}>
        {weeks.map((week) => (
          <div key={week[0].iso} className={styles.week}>
            {/* Ugenummeret. "Uge" er skjult, men bliver læst op af skærmlæseren. */}
            {weekNumbers && (
              <p className={styles.weekNumber}>
                <span className="skjult">Uge </span>
                {isoWeek(week[0].date)}
              </p>
            )}

            {week.map((day) => {
              const isSelected = day.iso === selectedIso;
              const eventsOnDay = (events ?? []).filter(
                (event) => event.date === day.iso,
              );
              const remindersOnDay = (reminders ?? []).filter(
                (reminder) => reminder.date === day.iso,
              );
              const notesOnDay = (notes ?? []).filter(
                (note) => note.date === day.iso,
              );

              // Stickeren på dagen (null hvis der ikke er nogen)
              let sticker = null;
             for (const row of stickers ?? []) {
               if (row.date === day.iso) {
                 sticker = row.sticker;
               }
             }

              // Grå for dage i måneden før/efter, lyserød ramme for den valgte dag,
              // blå for en begivenhed, rosa for en påmindelse, lilla for en note – ellers hvid.
              // Har dagen flere ting, vinder begivenheden, så påmindelsen og til sidst noten.
              let dayClass = styles.day;
              if (!day.inMonth) {
                dayClass = `${styles.day} ${styles.outside}`;
              } else if (isSelected) {
                dayClass = `${styles.day} ${styles.selected}`;
              } else if (eventsOnDay.length > 0) {
                dayClass = `${styles.day} ${styles.hasEvent}`;
              } else if (remindersOnDay.length > 0) {
                dayClass = `${styles.day} ${styles.hasReminder}`;
              } else if (notesOnDay.length > 0) {
                dayClass = `${styles.day} ${styles.hasNote}`;
              }

              return (
                <Link
                  key={day.iso}
                  href={`/dag?dato=${day.iso}`}
                  className={dayClass}
                  aria-label={dayLabel(day.date, eventsOnDay, remindersOnDay, notesOnDay, sticker)}
                  aria-current={isSelected ? "date" : undefined}
                  data-dato={day.iso}
                >
                  {day.date.getUTCDate()}
                  {sticker && (
                    <Image
                      src={`/icons/sticker-${sticker}.svg`}
                      alt=""
                      width={19}
                      height={19}
                      className={styles.sticker}
                    />
                  )}
                </Link>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
