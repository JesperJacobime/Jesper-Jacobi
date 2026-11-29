import { createServerFn } from "@tanstack/react-start";
import { signCurrentPortrait } from "./vitrine.server";

// Only ever signs the one portrait chosen in /admin — never an arbitrary file.
export const getVitrinePortraitUrl = createServerFn({ method: "GET" }).handler(async () => {
  try { return { url: await signCurrentPortrait() }; }
  catch (e) { console.error("vitrine portrait", e); return { url: null }; }
});
