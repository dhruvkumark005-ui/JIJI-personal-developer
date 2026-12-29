import { z } from "zod";

export const contactSchema = z.object({
  name: z.string().trim().min(2, "Enter at least 2 characters.").max(80, "Name is too long."),
  email: z.string().trim().email("Enter a valid email address.").max(254, "Email is too long."),
  message: z.string().trim().min(20, "Add a little more context (20 characters minimum).").max(4_000, "Message is too long."),
  company: z.string().max(0, "Spam detected.").optional().default("")
});

export type ContactPayload = z.infer<typeof contactSchema>;
