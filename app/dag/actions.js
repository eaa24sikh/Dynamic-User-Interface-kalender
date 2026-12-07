"use server";

// Denne fil kører på serveren. deleteItem bliver kaldt,
// når man trykker på skraldespanden på dagssiden, og uploadPhoto,
// når man vælger et billede i "Tilføj minde".

import { redirect } from "next/navigation";
import { createClient, getEventImages } from "@/lib/supabase/server";
import { parseIsoDate } from "@/lib/calendar";

// Billederne (minder) ligger i denne mappe i Supabase Storage
const IMAGE_BUCKET = "event-images";

// Gemmer et billede som et minde på en dag og viser det bagefter under "Minder".
// Formularen sender photo (billedfilen) og date (dagen).
// Går det galt, gives en fejlbesked tilbage, som panelet viser.
export async function uploadPhoto(previousState, formData) {
  const photo = formData.get("photo");
  const date = formData.get("date");

  if (!parseIsoDate(date)) {
    return { error: "Dagen findes ikke" };
  }
  if (!photo || typeof photo === "string" || photo.size === 0) {
    return { error: "Vælg et billede" };
  }
  if (!photo.type.startsWith("image/")) {
    return { error: "Filen er ikke et billede" };
  }

  // Filen får et unikt navn i en mappe for dagen, fx "2026-11-09/1765101234567.jpg"
  let extension = "jpg";
  const parts = photo.name.split(".");
  if (parts.length > 1) {
    extension = parts[parts.length - 1].toLowerCase();
  }
  const path = `${date}/${Date.now()}.${extension}`;

  const supabase = createClient();
  const upload = await supabase.storage.from(IMAGE_BUCKET).upload(path, photo, {
    contentType: photo.type,
  });
  if (upload.error) {
    console.error(`Kunne ikke uploade billede: ${upload.error.message}`);
    return { error: "Billedet kunne ikke uploades" };
  }

  const insert = await supabase.from("event_images").insert({ date: date, storage_path: path });
  if (insert.error) {
    console.error(`Kunne ikke gemme billede: ${insert.error.message}`);
    return { error: "Billedet kunne ikke gemmes" };
  }

  // Det nye billede er det sidste på dagen, så det vises med det samme
  const images = await getEventImages(date);
  redirect(`/dag?dato=${date}&fane=minder&nr=${images.length - 1}`);
}

// Hvilken tabel hver type ligger i
const TABLES = {
  begivenhed: "events",
  paamindelse: "reminders",
  note: "event_notes",
};

// Sletter en begivenhed, påmindelse eller note og går tilbage til dagssiden.
// Formularen sender type, id, date (dagen) og tab (fanen man stod på).
export async function deleteItem(formData) {
  const type = formData.get("type");
  const id = formData.get("id");
  const date = formData.get("date");
  const tab = formData.get("tab");

  const table = TABLES[type];
  if (!table || !id || !parseIsoDate(date)) {
    return;
  }

  const supabase = createClient();
  const result = await supabase.from(table).delete().eq("id", id);
  if (result.error) {
    console.error(`Kunne ikke slette: ${result.error.message}`);
  }

  // Tilbage til dagen. nr fjernes, så det første kort vises.
  redirect(`/dag?dato=${date}&fane=${tab}`);
}
