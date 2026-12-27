// Adds a sample menu to an empty database. Run: npx prisma db seed
import { PrismaClient } from "@prisma/client";

const db = new PrismaClient();

const options = () => ({
  Size: {
    create: [
      { name: "Small", price: 0 },
      { name: "Meduim", price: 40 },
      { name: "Large", price: 80 },
    ],
  },
  Dough: {
    create: [
      { name: "Pan", price: 0 },
      { name: "ThinAndCrispy", price: 10 },
      { name: "StuffedCrust", price: 35 },
    ],
  },
  extras: {
    create: [
      { name: "Cheese", price: 25 },
      { name: "Mushroom", price: 15 },
      { name: "Olives", price: 10 },
    ],
  },
});

// Photos in public/assets/menu are CC0 (Wikimedia Commons, WordPress Photos, rawpixel)
const menu = {
  "Classic Pizzas": [
    ["Margherita", "margherita", "Tomato sauce, mozzarella and fresh basil", 120],
    ["Pepperoni", "pepperoni", "Beef pepperoni and mozzarella", 160],
    ["Vegetarian", "vegetarian", "Peppers, tomatoes, onion and mozzarella", 140],
  ],
  "Special Pizzas": [
    ["Pesto Chicken", "pesto-chicken", "Chicken with basil pesto and tomatoes", 180],
    ["Chicken Supreme", "chicken-supreme", "Chicken, olives, green peppers and cheese", 200],
  ],
};

try {
  if (await db.category.count()) {
    console.log("A menu already exists, nothing was added");
  } else {
    for (const [name, products] of Object.entries(menu)) {
      await db.category.create({
        data: {
          name,
          products: {
            create: products.map(([name, photo, description, basePrice], i) => ({
              name,
              description,
              basePrice,
              image: `/assets/menu/${photo}.webp`,
              order: i + 1,
              ...options(),
            })),
          },
        },
      });
    }
    console.log(`Added ${await db.product.count()} products`);
  }
} finally {
  await db.$disconnect();
}
