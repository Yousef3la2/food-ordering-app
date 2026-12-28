"use server";

import { tooManyAttempts } from "@/lib/attempts";
import {
  CartLine,
  deliveryFee,
  getSubTotal,
  getTotalAmount,
  priceCart,
} from "@/lib/cart";
import { getCurrentLocale } from "@/lib/getCurrentLocale";
import { db } from "@/lib/prisma";
import getTrans from "@/lib/translation";
import { CartItem } from "@/redux/features/cart/cartSlice";
import { authOptions } from "@/server/auth";
import { ValidationErrors } from "@/validations/auth";
import { cartLinesSchema, orderSchema } from "@/validations/order";
import { getServerSession } from "next-auth";

export type OrderState = {
  status?: number;
  message?: string;
  error?: ValidationErrors;
  formData?: FormData;
  // The cart at current prices, when it no longer matches what the customer saw
  items?: CartItem[];
  order?: { id: string; totalPrice: number };
};

export const createOrder = async (
  cartLines: CartLine[],
  shownTotal: number,
  prevState: OrderState,
  formData: FormData
): Promise<OrderState> => {
  const translations = await getTrans(await getCurrentLocale());
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) {
    return {
      status: 401,
      message: translations.cart.signInToOrder,
      formData,
    };
  }
  const result = orderSchema(translations).safeParse(
    Object.fromEntries(formData.entries())
  );
  if (result.success === false) {
    return { error: result.error.formErrors.fieldErrors, formData };
  }
  const lines = cartLinesSchema.safeParse(cartLines);
  if (lines.success === false) {
    return {
      status: 400,
      message: translations.messages.unexpectedError,
      formData,
    };
  }

  try {
    const user = await db.user.findUnique({
      where: { email: session.user.email },
    });
    if (!user) {
      return {
        status: 401,
        message: translations.messages.userNotFound,
        formData,
      };
    }
    if (await tooManyAttempts(db, `order:${user.id}`, 10, 60)) {
      return {
        status: 429,
        message: translations.messages.tooManyAttempts,
        formData,
      };
    }
    // Read straight from the database: the menu queries are cached for an hour
    const products = await db.product.findMany({
      where: { id: { in: lines.data.map((line) => line.id) } },
      include: { Size: true, extras: true, Dough: true },
    });
    const items = priceCart(lines.data, products);
    const totalPrice = getTotalAmount(items);
    if (
      items.length !== lines.data.length ||
      Math.abs(totalPrice - shownTotal) > 0.005
    ) {
      return {
        status: 409,
        message: translations.cart.cartChanged,
        items,
        formData,
      };
    }
    const order = await db.order.create({
      data: {
        ...result.data,
        subTotal: getSubTotal(items),
        deliveryFee,
        totalPrice,
        userEmail: user.email,
        products: {
          create: items.map((item) => ({
            productId: item.id,
            userId: user.id,
            quantity: item.quantity!,
            unitPrice: getSubTotal([{ ...item, quantity: 1 }]),
            size: item.size?.name,
            dough: item.dough?.name,
            extras: item.extras?.map((extra) => extra.name),
          })),
        },
      },
    });
    return {
      status: 201,
      message: translations.cart.orderPlaced,
      order: { id: order.id, totalPrice },
    };
  } catch (error) {
    console.error(error);
    return {
      status: 500,
      message: translations.messages.unexpectedError,
      formData,
    };
  }
};
