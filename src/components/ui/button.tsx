import type { ComponentProps } from "react";
import Link from "next/link";

export function Button(props: ComponentProps<"button">) {
  return <button data-slot="button" {...props} />;
}

export function ButtonLink(props: ComponentProps<typeof Link>) {
  return <Link data-slot="button" {...props} />;
}
