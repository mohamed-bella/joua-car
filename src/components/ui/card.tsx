import type { ComponentProps } from "react";

export function Card(props: ComponentProps<"div">) {
  return <div data-slot="card" {...props} />;
}

export function CardContent(props: ComponentProps<"div">) {
  return <div data-slot="card-content" {...props} />;
}
