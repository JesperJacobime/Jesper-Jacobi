import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

export const loadPulsePost = createServerFn({ method: "GET" })
  .inputValidator(z.object({ slug: z.string().min(1).max(200).regex(/^[a-z0-9-]+$/) }))
  .handler(async ({ data }) => {
    const { getPulsePost } = await import("@/lib/pulse.server");
    return getPulsePost(data.slug);
  });