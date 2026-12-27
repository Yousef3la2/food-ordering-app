import assert from "node:assert/strict";
import test from "node:test";
import { getTotalAmount, priceCart } from "./cart.ts";

const pizza = {
  id: "pizza",
  name: "Pizza",
  image: "",
  basePrice: 100,
  Size: [{ id: "small", price: 0 }, { id: "large", price: 50 }],
  Dough: [{ id: "pan", price: 10 }],
  extras: [{ id: "cheese", price: 15 }, { id: "olives", price: 5 }],
};
const line = { id: "pizza", sizeId: "large", doughId: "pan", extraIds: ["cheese"], quantity: 2 };

test("prices come from the menu, not from the line", () => {
  const cart = priceCart([{ ...line, basePrice: 1, price: 0 }], [pizza]);
  // (100 + 50 + 10 + 15) * 2 + 25 delivery
  assert.equal(getTotalAmount(cart), 375);
});

test("drops lines the menu does not offer", () => {
  for (const bad of [
    { id: "gone" },
    { sizeId: undefined },
    { sizeId: "other-products-size" },
    { doughId: undefined },
    { extraIds: ["other-products-extra"] },
    { extraIds: ["cheese", "cheese"] },
  ]) {
    assert.deepEqual(priceCart([{ ...line, ...bad }], [pizza]), [], JSON.stringify(bad));
  }
});

test("a product without sizes or dough needs neither", () => {
  const drink = { ...pizza, id: "drink", basePrice: 20, Size: [], Dough: [], extras: [] };
  const cart = priceCart([{ id: "drink", extraIds: [], quantity: 1 }], [drink]);
  assert.equal(getTotalAmount(cart), 45);
});
