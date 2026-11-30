"use client";

import { useState } from "react";
import { FaCheck, FaPlus } from "react-icons/fa";
import { useCart } from "@/context/CartContext";
import { Button } from "./ui/button";
import type { ItemVariant } from "@/data/menuData";

interface AddToCartButtonProps {
  slug: string;
  name: string;
  image: string;
  variants: ItemVariant[];
  className?: string;
}

const AddToCartButton = ({
  slug,
  name,
  image,
  variants,
  className = "",
}: AddToCartButtonProps) => {
  const { addItem } = useCart();
  const [selectedKey, setSelectedKey] = useState(variants[0]?.key ?? "");
  const [justAdded, setJustAdded] = useState(false);

  const activeVariant =
    variants.find((variant) => variant.key === selectedKey) ?? variants[0];

  const handleAdd = () => {
    if (!activeVariant) return;
    addItem({
      slug,
      name,
      variantKey: activeVariant.key,
      variantLabel: activeVariant.label,
      unitPrice: activeVariant.price,
      image,
    });
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1200);
  };

  return (
    <div className={`flex flex-col gap-2 ${className}`}>
      {variants.length > 1 && (
        <select
          value={selectedKey}
          onChange={(event) => setSelectedKey(event.target.value)}
          aria-label={`Select option for ${name}`}
          className="w-full border border-black/15 rounded px-3 py-2 text-xs font-medium text-black bg-white focus:outline-none focus:border-orange"
        >
          {variants.map((variant) => (
            <option key={variant.key} value={variant.key}>
              {variant.label} — Rs. {variant.price.toLocaleString("en-PK")}
            </option>
          ))}
        </select>
      )}

      <Button
        type="button"
        variant="orange"
        onClick={handleAdd}
        className={`w-full h-10 rounded ${
          justAdded ? "bg-green hover:bg-green-hover" : ""
        }`}
      >
        {justAdded ? (
          <FaCheck className="mr-2 text-xs" />
        ) : (
          <FaPlus className="mr-2 text-xs" />
        )}
        {justAdded ? "Added" : "Add to Cart"}
      </Button>
    </div>
  );
};

export default AddToCartButton;
