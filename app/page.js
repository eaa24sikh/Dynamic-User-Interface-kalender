import { cookies } from "next/headers";
import { showWeekNumbers } from "@/lib/settings";
import {
  getDayStickers,
  getEvents,
  getNotes,
  getReminders,
} from "@/lib/supabase/server";
import {
  formatMonth,
  getMonthGrid,
  parseIsoDate,
  toIsoDate,
  today,
} from "@/lib/calendar";
import TopBar from "@/components/calendar/TopBar";
import MonthCarousel from "@/components/calendar/MonthCarousel";
import MonthGrid from "@/components/calendar/MonthGrid";
import DayDetails from "@/components/calendar/DayDetails";
import StickerTray from "@/components/calendar/StickerTray";
import styles from "./page.module.css";

// Flytter en dato én eller flere måneder og beholder dagnummeret, når det findes.
// Fx bliver 31. januar til 28. februar i et almindeligt år.
function shiftMonth(date, offset) {
  const year = date.getUTCFullYear();
  const month = date.getUTCMonth() + offset;
  const lastDay = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  const day = Math.min(date.getUTCDate(), lastDay);
  return new Date(Date.UTC(year, month, day));
}

// Månedsoversigten (forsiden). Adressen kan være fx /?dato=2026-11-09
export default async function Home({ searchParams }) {
  const params = await searchParams;

  // Den valgte dag står i adressen. Står der ingen (eller en forkert) dato, bruges i dag.
  let selected = parseIsoDate(params.dato);
  if (!selected) {
    selected = today();
  }
  const selectedIso = toIsoDate(selected);
  const year = selected.getUTCFullYear();

  // Måneden før og efter ligger ved siden af den valgte måned, så de kan swipes frem.
  const monthDates = [
    shiftMonth(selected, -1),
    selected,
    shiftMonth(selected, 1),
  ];
  const months = monthDates.map((date) => ({
    date: date,
    iso: toIsoDate(date),
    grid: getMonthGrid(date),
  }));

  // Hent alt for alle tre paneler i én omgang.
  const fromDate = months[0].grid.start;
  const toDate = months[2].grid.end;
  const events = await getEvents(fromDate, toDate);
  const notes = await getNotes(fromDate, toDate);
  const reminders = await getReminders(fromDate, toDate);
  const stickers = await getDayStickers(fromDate, toDate);

  // Om ugenumrene skal vises (kan slås fra under /indstillinger?fane=generelt)
  const cookieStore = await cookies();
  const weekNumbers = showWeekNumbers(cookieStore);

  // Kortet under kalenderen viser kun det, der sker på den valgte dag
  const eventsOnDay = events.filter((event) => event.date === selectedIso);
  const notesOnDay = notes.filter((note) => note.date === selectedIso);
  const remindersOnDay = reminders.filter(
    (reminder) => reminder.date === selectedIso,
  );
return (
  <main className={styles.page}>
    <TopBar
      backHref={`/aar?aar=${year}`}
      backLabel={year}
      dateIso={selectedIso}
    />

    <MonthCarousel
      previousIso={months[0].iso}
      currentIso={selectedIso}
      nextIso={months[2].iso}
    >
      {months.map((month, index) => {
        const MonthTitle = index === 1 ? "h1" : "h2";

        return (
          <section key={month.iso} aria-label={formatMonth(month.date)}>
            <MonthTitle className={styles.month}>
              <span>{formatMonth(month.date)}</span>
            </MonthTitle>

            <MonthGrid
              weeks={month.grid.weeks}
              selectedIso={index === 1 ? selectedIso : null}
              events={events}
              reminders={reminders}
              notes={notes}
              stickers={stickers}
            />
          </section>
        );
      })}
    </MonthCarousel>

              <MonthGrid
                weeks={month.grid.weeks}
                selectedIso={index === 1 ? selectedIso : null}
                events={events}
                reminders={reminders}
                notes={notes}
                stickers={stickers}
                weekNumbers={weekNumbers}
              />
            </section>
          );
        })}
      </MonthCarousel>

    <StickerTray />
  </main>
);
}