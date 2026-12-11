"use client";

import { ArrowIcon, arrowButtonClasses, type ArrowDirection } from "./arrow-button-parts";

type ArrowButtonActionProps = {
  onClick: () => void;
  label: string;
  type?: "button";
  direction?: ArrowDirection;
};

export function ArrowButtonAction({
  onClick,
  label,
  type = "button",
  direction = "right",
}: ArrowButtonActionProps) {
  return (
    <button type={type} onClick={onClick} aria-label={label} className={arrowButtonClasses}>
      <ArrowIcon direction={direction} />
    </button>
  );
}
