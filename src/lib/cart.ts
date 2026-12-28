import type { CartItem } from '@/redux/features/cart/cartSlice';
import type { ProductWithRelations } from '@/types/product';

// What the browser sends to order: ids and quantities, never prices
export type CartLine = {
  id: string;
  sizeId?: string;
  doughId?: string;
  extraIds: string[];
  quantity: number;
};

export const deliveryFee = 25;

export const getCartQuantity = (cart: CartItem[]) => {
  return cart.reduce((quantity, item) => item.quantity! + quantity, 0);
};

// The same pizza with other options is another line in the cart
export const getLineKey = ({
  id,
  size,
  dough,
  extras = [],
}: Pick<CartItem, 'id' | 'size' | 'dough' | 'extras'>) =>
  [id, size?.id, dough?.id, ...extras.map((extra) => extra.id).sort()].join('|');

export const getItemQuantity = (key: string, cart: CartItem[]) => {
  return cart.find((item) => getLineKey(item) === key)?.quantity || 0;
};

export const getSubTotal = (cart: CartItem[]) => {
  return cart.reduce((total, cartItem) => {
    // item.basePrice + item.size.price + item.dough.price + extra prices
    const extrasTotal = cartItem.extras?.reduce(
      (sum, extra) => sum + (extra.price || 0),
      0
    );

    const itemTotal =
      cartItem.basePrice + (extrasTotal || 0) + (cartItem.size?.price || 0) + (cartItem.dough?.price || 0);

    return total + itemTotal * cartItem.quantity!;
  }, 0);
};

export const getTotalAmount = (cart: CartItem[]) => {
  return getSubTotal(cart) + deliveryFee;
};

export const toCartLines = (cart: CartItem[]): CartLine[] =>
  cart.map((item) => ({
    id: item.id,
    sizeId: item.size?.id,
    doughId: item.dough?.id,
    extraIds: item.extras?.map((extra) => extra.id) ?? [],
    quantity: item.quantity!,
  }));

// Rebuilds the cart from database rows, dropping lines the menu no longer offers
export const priceCart = (
  lines: CartLine[],
  products: ProductWithRelations[]
): CartItem[] =>
  lines.flatMap((line) => {
    const product = products.find(({ id }) => id === line.id);
    if (!product) return [];
    const size = product.Size.find(({ id }) => id === line.sizeId);
    const dough = product.Dough.find(({ id }) => id === line.doughId);
    const extras = product.extras.filter(({ id }) => line.extraIds.includes(id));
    if (
      (product.Size.length > 0 && !size) ||
      (product.Dough.length > 0 && !dough) ||
      extras.length !== line.extraIds.length
    ) {
      return [];
    }
    return [
      {
        id: product.id,
        name: product.name,
        image: product.image,
        basePrice: product.basePrice,
        quantity: line.quantity,
        size,
        dough,
        extras,
      },
    ];
  });