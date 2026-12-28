import { useAppDispatch } from "@/redux/hooks";
import { Translations } from "@/types/translations";
import {
  removeCartItem,
  removeItemFromCart,
} from "@/redux/features/cart/cartSlice";
import { Button } from "@/components/ui/button";

function ChooseQuantity({
  quantity,
  lineKey,
  onAdd,
  text,
}: {
  quantity: number;
  lineKey: string;
  onAdd: () => void;
  text: Translations["menuItem"];
}) {
  const dispatch = useAppDispatch();

  return (
    <div className="flex items-center flex-col gap-2 mt-4 w-full">
      <div className="flex items-center justify-center gap-2">
        <Button
          variant="outline"
          onClick={() => dispatch(removeCartItem(lineKey))}
        >
          -
        </Button>
        <div>
          <span className="text-black">
            {quantity} {text.inCart}
          </span>
        </div>
        <Button variant="outline" onClick={onAdd}>
          +
        </Button>
      </div>
      <Button size="sm" onClick={() => dispatch(removeItemFromCart(lineKey))}>
        {text.remove}
      </Button>
    </div>
  );
}

export default ChooseQuantity;
