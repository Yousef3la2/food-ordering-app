"use client";

import { setCartItems } from "@/redux/features/cart/cartSlice";
import { store } from "@/redux/store";
import { useEffect } from "react";
import { Provider } from "react-redux";

export default function ReduxProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  useEffect(() => {
    const savedCart = localStorage.getItem("cartItems");
    if (savedCart) store.dispatch(setCartItems(JSON.parse(savedCart)));
  }, []);
  return <Provider store={store}>{children}</Provider>;
}
