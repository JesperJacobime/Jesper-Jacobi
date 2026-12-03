import { createServerFn } from "@tanstack/react-start";
import { currentPortraitUrl } from "./vitrine.server";

// Returns a same-origin URL that checks the selected portrait on every request.
export const getVitrinePortraitUrl = createServerFn({ method: "GET" }).handler(async () => {
  try { return { url: await currentPortraitUrl() }; }
  catch (e) { console.error("vitrine portrait", e); return { url: null }; }
});
