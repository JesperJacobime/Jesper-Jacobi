import { supabase } from "@/integrations/supabase/client";

export const CONTACT_TOPICS = ["collaboration", "business", "music", "media"] as const;
export type ContactTopic = (typeof CONTACT_TOPICS)[number];
export type ContactInput = { name: string; email: string; topic: ContactTopic; message: string };

export function validateContact(i: ContactInput): string | null {
  if (!i.name.trim() || i.name.length > 120) return "Please add your name.";
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(i.email.trim())) return "Please add a valid email.";
  if (!CONTACT_TOPICS.includes(i.topic)) return "Pick a topic.";
  if (!i.message.trim() || i.message.length > 4000) return "Please write a message (max 4000 characters).";
  return null;
}

export async function sendContact(i: ContactInput) {
  const err = validateContact(i);
  if (err) throw new Error(err);
  const { error } = await (supabase as any).from("contact_messages").insert({
    name: i.name.trim(), email: i.email.trim(), topic: i.topic, message: i.message.trim(),
  });
  if (error) throw new Error("Couldn't send your message. Please try again.");
}
