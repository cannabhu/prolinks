import Link from "next/link";
import { ArrowButtonAction } from "./arrow-button-action";
import { ArrowIcon, arrowButtonClasses, type ArrowDirection } from "./arrow-button-parts";

type ArrowButtonProps = { direction?: ArrowDirection } & (
  | { href: string; label: string }
  | { onClick: () => void; label: string; type?: "button" }
  | { decorative: true }
);

export function ArrowButton(props: ArrowButtonProps) {
  const direction = props.direction ?? "right";

  if ("decorative" in props) {
    return (
      <span aria-hidden="true" className={arrowButtonClasses}>
        <ArrowIcon direction={direction} />
      </span>
    );
  }
  if ("onClick" in props) {
    return (
      <ArrowButtonAction
        onClick={props.onClick}
        label={props.label}
        type={props.type}
        direction={direction}
      />
    );
  }
  return (
    <Link href={props.href} aria-label={props.label} className={arrowButtonClasses}>
      <ArrowIcon direction={direction} />
    </Link>
  );
}
