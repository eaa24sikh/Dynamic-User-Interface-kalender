"use client";

// "use client" betyder, at kontakten kører i browseren.
// Det skal den, fordi valget gemmes med det samme, når man trykker (onChange).

import { chooseWeekNumbers } from "@/app/indstillinger/actions";
import Toggle from "@/components/Toggle";

// Kontakten der slår ugenumrene på månedssiden til og fra.
//
//   defaultChecked – true hvis ugenumrene vises nu
export default function WeekNumberToggle({ defaultChecked }) {
  function handleChange(event) {
    chooseWeekNumbers(event.target.checked);
  }

  return <Toggle defaultChecked={defaultChecked} onChange={handleChange} />;
}
