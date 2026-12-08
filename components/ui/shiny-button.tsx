"use client";

import type { AnchorHTMLAttributes, ButtonHTMLAttributes } from "react";

type ShinyProps =
  | ({ href: string } & AnchorHTMLAttributes<HTMLAnchorElement>)
  | ({ href?: never } & ButtonHTMLAttributes<HTMLButtonElement>);

export function ShinyButton(props: ShinyProps) {
  const className = `shiny-cta button ${props.className ?? ""}`;
  const label = <span>{props.children}</span>;
  if (props.href !== undefined) {
    return <a {...props} className={className}>{label}</a>;
  }
  return <button type="button" {...props} className={className}>{label}</button>;
}
