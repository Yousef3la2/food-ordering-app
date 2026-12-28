import React from "react";
import { RadioGroup, RadioGroupItem } from "../ui/radio-group";
import { Label } from "../ui/label";
import { formatCurrency } from "@/lib/formatters";
import { Translations } from "@/types/translations";
import { ProductWithRelations } from "@/types/product";
import { Size } from "@prisma/client";

function PickSize({
  Sizes,
  options,
  item,
  selectedSize,
  setSelectedSize,
}: {
  Sizes: Size[];
  options: Translations["menuItem"]["options"];
  item: ProductWithRelations;
  selectedSize: Size;
  setSelectedSize: React.Dispatch<React.SetStateAction<Size>>;
}) {
  return (
    <RadioGroup
      value={selectedSize?.id}
      onValueChange={(id) =>
        setSelectedSize(Sizes.find((size) => size.id === id)!)
      }
      className="grid grid-cols-2 gap-4"
    >
      {Sizes.map((size) => (
        <div
          key={size.id}
          className="flex items-center gap-2 border border-gray-100 rounded-md p-4 "
        >
          <RadioGroupItem value={size.id} id={String(size.id)} />
          <Label htmlFor={String(size.id)}>
            {options[size.name]} {formatCurrency(size.price + item.basePrice)}
          </Label>
        </div>
      ))}
    </RadioGroup>
  );
}

export default PickSize;
