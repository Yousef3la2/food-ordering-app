"use client";

import { Button } from "@/components/ui/button";
import { deliveryFee, getLineKey, getSubTotal } from "@/lib/cart";
import { formatCurrency } from "@/lib/formatters";
import {
  removeItemFromCart,
  selectCartItems,
} from "@/redux/features/cart/cartSlice";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { Translations } from "@/types/translations";
import { Trash2 } from "lucide-react";
import Image from "next/image";
import { useEffect } from "react";

function CartItems({ translations }: { translations: Translations }) {
  const { cart: text, menuItem } = translations;
  const cart = useAppSelector(selectCartItems);
  const dispatch = useAppDispatch();
  const subTotal = getSubTotal(cart);

  useEffect(() => {
    localStorage.setItem("cartItems", JSON.stringify(cart));
  }, [cart]);

  return (
    <div>
      {cart && cart.length > 0 ? (
        <>
          <ul>
            {cart.map((item) => (
              <li key={getLineKey(item)}>
                <div className="flex flex-col md:flex-row gap-6 justify-between m-5">
                  <div className="flex items-center gap-2">
                    <div className="relative w-24 h-24">
                      <Image
                        src={item.image}
                        className="object-contain"
                        alt={item.name}
                        fill
                      />
                    </div>
                    <div>
                      <h4 className="font-semibold md:text-lg">{item.name}</h4>
                      <div className="relative">
                        {item.size && (
                          <span className="text-sm text-accent">
                            {menuItem.size}: {menuItem.options[item.size.name]}{" "}
                          </span>
                        )}
                        {item.dough && (
                          <span className="text-sm text-accent">
                            | {menuItem.dough}: {menuItem.options[item.dough.name]}
                            {"   | "}
                          </span>
                        )}
                        {
                          <span className="text-sm text-black">
                            x{item.quantity}
                          </span>
                        }
                        {item.extras && item.extras.length > 0 && (
                          <div className="flex gap-1">
                            <span>{menuItem.extras}:</span>
                            <ul>
                              {item.extras.map((extra) => (
                                <li key={extra.id}>
                                  <span className="text-sm text-accent">
                                    {menuItem.options[extra.name]}{" "}
                                    {formatCurrency(extra.price)}{" "}
                                  </span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex-1 flex items-center gap-4 justify-end">
                    <strong className="text-black ">
                      {formatCurrency(getSubTotal([item]))}
                    </strong>
                    <Button
                      onClick={() =>
                        dispatch(removeItemFromCart(getLineKey(item)))
                      }
                      aria-label={`${menuItem.remove} ${item.name}`}
                      variant="secondary"
                      className="border"
                    >
                      <Trash2 />
                    </Button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
          <div className="flex flex-col justify-end items-end pt-6">
            <span className="text-accent font-medium">
              {text.subtotal}:{" "}
              <strong className="text-black">{formatCurrency(subTotal)}</strong>
            </span>
            <span className="text-accent font-medium">
              {text.delivery}:{" "}
              <strong className="text-black">
                {formatCurrency(deliveryFee)}
              </strong>
            </span>
            <span className="text-accent font-medium">
              {text.total}:{" "}
              <strong className="text-black">
                {formatCurrency(subTotal + deliveryFee)}
              </strong>
            </span>
          </div>
        </>
      ) : (
        <p className="text-accent">{text.noItemsInCart}</p>
      )}
    </div>
  );
}

export default CartItems;
