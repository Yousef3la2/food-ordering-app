"use server";
import { Pages, Routes } from "@/constants/enums";
import cloudinary from "@/lib/cloudinary";
import { getCurrentLocale } from "@/lib/getCurrentLocale";
import { db } from "@/lib/prisma";
import getTrans from "@/lib/translation";
import { authOptions } from "@/server/auth";
import { updateProfileSchema } from "@/validations/profile";
import { UserRole } from "@prisma/client";
import { getServerSession } from "next-auth";
import { revalidatePath } from "next/cache";

export const updateProfile = async (
  isAdmin: boolean,
  prevState: unknown,
  formData: FormData
) => {
  const locale = await getCurrentLocale();
  const translations = await getTrans(locale);
  // Anyone can call a server action, so the account comes from the session, never from the form
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) {
    return {
      message: translations.messages.userNotFound,
      status: 401,
      formData,
    };
  }
  const result = updateProfileSchema(translations).safeParse(
    Object.fromEntries(formData.entries())
  );

  if (result.success === false) {
    return {
      error: result.error.formErrors.fieldErrors,
      formData,
    };
  }
  const data = result.data;
  const imageFile = data.image as File | undefined;
  if (imageFile?.size && !IMAGE_TYPES.includes(imageFile.type)) {
    return {
      message: translations.messages.invalidImage,
      status: 400,
      formData,
    };
  }

  try {
    const user = await db.user.findUnique({
      where: {
        email: session.user.email,
      },
    });
    if (!user) {
      return {
        message: translations.messages.userNotFound,
        status: 401,
        formData,
      };
    }
    await db.user.update({
      where: {
        email: user.email,
      },
      data: {
        name: data.name,
        phone: data.phone,
        streetAddress: data.streetAddress,
        image: imageFile?.size ? await getImageUrl(imageFile) : user.image,
        // Only an admin may change a role
        role:
          user.role === UserRole.ADMIN && !isAdmin ? UserRole.USER : user.role,
      },
    });
    revalidatePath(`/${locale}/${Routes.PROFILE}`);
    revalidatePath(`/${locale}/${Routes.ADMIN}`);
    revalidatePath(`/${locale}/${Routes.ADMIN}/${Pages.USERS}`);
    revalidatePath(
      `/${locale}/${Routes.ADMIN}/${Pages.USERS}/${user.id}/${Pages.EDIT}`
    );
    return {
      status: 200,
      message: translations.messages.updateProfileSucess,
    };
  } catch (error) {
    console.error(error);
    return {
      status: 500,
      message: translations.messages.unexpectedError,
    };
  }
};

// Next refuses a server action body over 1 MB, so the size needs no check here
const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

const getImageUrl = async (imageFile: File) => {
  const base64File = Buffer.from(await imageFile.arrayBuffer()).toString("base64");
  const uploaded = await cloudinary.uploader.upload(
    `data:${imageFile.type};base64,${base64File}`,
    {
      folder: "profile_images",
      transformation: [
        { width: 200, height: 200, crop: "fill", gravity: "face" },
      ],
    }
  );
  return uploaded.secure_url;
};
