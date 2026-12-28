import React from "react";
import { RadioGroup, RadioGroupItem } from "../ui/radio-group";
import { Label } from "../ui/label";
import { formatCurrency } from "@/lib/formatters";
import { Translations } from "@/types/translations";
import { Dough } from "@prisma/client";

function DoughType({
  types,
  options,
  selectedDough,
  setSelectedDough,
}: {
  types: Dough[];
  options: Translations["menuItem"]["options"];
  selectedDough: Dough;
  setSelectedDough: React.Dispatch<React.SetStateAction<Dough>>;
}) {
  return (
    <RadioGroup
      value={selectedDough?.id}
      onValueChange={(id) =>
        setSelectedDough(types.find((type) => type.id === id)!)
      }
      className="grid grid-cols-2 gap-4"
    >
      {types.map((type) => (
        <div
          key={type.id}
          className="flex items-center gap-2 border border-gray-100 rounded-md p-4"
        >
          <RadioGroupItem value={type.id} id={type.id} />
          <Label htmlFor={type.id}>
            {options[type.name]} {formatCurrency(type.price)}
          </Label>
        </div>
      ))}
    </RadioGroup>
  );
}

export default DoughType;
