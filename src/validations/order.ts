import { Translations } from "@/types/translations";
import { z } from "zod";
import { PHONE_REGEX } from "./profile";

export const cartLinesSchema = z
  .array(
    z.object({
      id: z.string(),
      sizeId: z.string().optional(),
      doughId: z.string().optional(),
      extraIds: z.array(z.string()),
      quantity: z.number().int().min(1).max(100),
    })
  )
  .min(1)
  .max(100);

export const orderSchema = ({ profile: { form } }: Translations) =>
  z.object({
    phone: z
      .string()
      .trim()
      .min(1, { message: form.phone.validation?.required })
      .regex(PHONE_REGEX, { message: form.phone.validation?.invalid }),
    streetAddress: z
      .string()
      .trim()
      .min(1, { message: form.address.validation?.required })
      .max(500),
    specialRequest: z.string().trim().max(1000),
  });
