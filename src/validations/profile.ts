import { Translations } from "@/types/translations";
import { z } from "zod";

// Allows a leading 0, as in local numbers like 010...
export const PHONE_REGEX = /^\+?\d{8,15}$/;

export const updateProfileSchema = (translations: Translations) => {
  return z.object({
    name: z
      .string()
      .trim()
      .min(1, { message: translations.validation.nameRequired }),
    email: z.string().trim().email({
      message: translations.validation.validEmail,
    }),
    phone: z
      .string()
      .trim()
      .optional()
      .refine(
        (value) => {
          if (!value) return true;
          return PHONE_REGEX.test(value);
        },
        {
          message: translations.profile.form.phone.validation?.invalid,
        }
      ),
    streetAddress: z.string().optional(),
    image: z.custom((val) => val instanceof File).optional(),
  });
};