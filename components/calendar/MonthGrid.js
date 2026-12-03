import Image from "next/image";
import Link from "next/link";
import { WEEKDAY_LABELS, formatLongDate, isoWeek } from "@/lib/calendar";
import styles from "./MonthGrid.module.css";

// Teksten skærmlæseren læser op for en dag, fx
// "tirsdag 17. november, 2 begivenheder: Tandlæge, Fødselsdag"
function dayLabel(date, eventsOnDay, sticker) {
  let dateText = formatLongDate(date);
  if (sticker) {
    dateText = `${dateText}, sticker: ${sticker}`;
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
//   stickers    – stickerne fra getDayStickers(), fx [{ date: "2026-11-10", sticker: "stjerne" }]
export default function MonthGrid({ weeks, selectedIso, events, stickers }) {
  return (
    <div>
      <div className={styles.weekdays}>
        {WEEKDAY_LABELS.map((label) => (
          <p key={label}>{label}</p>
        ))}
      </div>

      <div className={styles.grid}>
        {weeks.map((week) => (
          <div key={week[0].iso} className={styles.week}>
            {/* Ugenummeret. "Uge" er skjult, men bliver læst op af skærmlæseren. */}
            <p className={styles.weekNumber}>
              <span className="skjult">Uge </span>
              {isoWeek(week[0].date)}
            </p>

            {week.map((day) => {
              const isSelected = day.iso === selectedIso;
              const eventsOnDay = events.filter((event) => event.date === day.iso);

              // Stickeren på dagen (null hvis der ikke er nogen)
              let sticker = null;
              for (const row of stickers) {
                if (row.date === day.iso) {
                  sticker = row.sticker;
                }
              }

              // Grå for dage i måneden før/efter, lyserød ramme for den valgte dag,
              // blå for dage med en begivenhed – ellers hvid
              let dayClass = styles.day;
              if (!day.inMonth) {
                dayClass = `${styles.day} ${styles.outside}`;
              } else if (isSelected) {
                dayClass = `${styles.day} ${styles.selected}`;
              } else if (eventsOnDay.length > 0) {
                dayClass = `${styles.day} ${styles.hasEvent}`;
              }

              return (
                <Link
                  key={day.iso}
                  href={`/dag?dato=${day.iso}`}
                  className={dayClass}
                  aria-label={dayLabel(day.date, eventsOnDay, sticker)}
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
