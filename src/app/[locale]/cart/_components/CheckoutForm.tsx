"use client";

import Link from "@/components/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Loader from "@/components/ui/loader";
import { Textarea } from "@/components/ui/textarea";
import { Pages, Routes } from "@/constants/enums";
import { toast } from "@/hooks/use-toast";
import { Locale } from "@/i18n.config";
import { getTotalAmount, toCartLines } from "@/lib/cart";
import { formatCurrency } from "@/lib/formatters";
import {
  clearCart,
  selectCartItems,
  setCartItems,
} from "@/redux/features/cart/cartSlice";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { createOrder, OrderState } from "@/server/_actions/order";
import { Translations } from "@/types/translations";
import { Session } from "next-auth";
import { useActionState, useEffect } from "react";

function CheckoutForm({
  translations,
  locale,
  user,
}: {
  translations: Translations;
  locale: Locale;
  user?: Session["user"];
}) {
  const { cart: text, profile } = translations;
  const cart = useAppSelector(selectCartItems);
  const dispatch = useAppDispatch();
  const totalAmount = getTotalAmount(cart);
  const [state, action, pending] = useActionState<OrderState, FormData>(
    createOrder.bind(null, toCartLines(cart), totalAmount),
    {}
  );

  useEffect(() => {
    if (state.items) dispatch(setCartItems(state.items));
    if (state.order) dispatch(clearCart());
    if (state.message) {
      toast({
        title: state.message,
        className: state.status === 201 ? "text-green-400" : "text-destructive",
      });
    }
  }, [state, dispatch]);

  if (state.order) {
    return (
      <div className="grid gap-2 bg-gray-100 rounded-md p-4 text-black">
        <h2 className="text-2xl font-semibold">{text.orderPlaced}</h2>
        <p>
          {text.orderNumber}: <strong>{state.order.id.slice(0, 8)}</strong>
        </p>
        <p>
          {text.payOnDelivery}: {formatCurrency(state.order.totalPrice)}
        </p>
      </div>
    );
  }

  const fields = [
    { name: "phone", ...profile.form.phone, value: user?.phone },
    { name: "streetAddress", ...profile.form.address, value: user?.streetAddress },
    { name: "specialRequest", ...profile.form.specialRequest, value: "" },
  ];

  return (
    cart &&
    cart.length > 0 && (
      <div className="grid gap-6 bg-gray-100 rounded-md p-4">
        <h2 className="text-2xl text-black font-semibold">{text.checkout}</h2>
        {user ? (
          <form action={action}>
            <div className="grid gap-4">
              {fields.map(({ name, label, placeholder, value }) => {
                const error = state.error?.[name]?.[0];
                const props = {
                  id: name,
                  name,
                  placeholder,
                  defaultValue:
                    (state.formData?.get(name) as string) ?? value ?? "",
                  "aria-invalid": Boolean(error),
                  "aria-describedby": error && `${name}-error`,
                };
                return (
                  <div key={name} className="grid gap-1">
                    <Label htmlFor={name} className="text-accent">
                      {label}
                    </Label>
                    {name === "phone" ? (
                      <Input type="tel" {...props} />
                    ) : (
                      <Textarea className="resize-none" {...props} />
                    )}
                    {error && (
                      <p id={`${name}-error`} className="text-sm text-destructive">
                        {error}
                      </p>
                    )}
                  </div>
                );
              })}
              <p className="text-sm text-accent">{text.payOnDelivery}</p>
              <Button className="h-10" disabled={pending}>
                {pending ? (
                  <Loader />
                ) : (
                  `${text.placeOrder} ${formatCurrency(totalAmount)}`
                )}
              </Button>
            </div>
          </form>
        ) : (
          <Button asChild className="h-10">
            <Link href={`/${locale}/${Routes.AUTH}/${Pages.LOGIN}`}>
              {text.signInToOrder}
            </Link>
          </Button>
        )}
      </div>
    )
  );
}

export default CheckoutForm;
