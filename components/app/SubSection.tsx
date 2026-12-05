import React from "react";
import "./number.css";
import { twMerge } from "tailwind-merge";
import { IconType } from "react-icons";
type Props = {
  title: string;
  children: React.ReactNode;
  className?: string;
  headerClassName?: string;
  actions?: React.ReactNode;
  icon?: IconType;
};
export default function SubSection({
  title,
  children,
  className = "",
  headerClassName,
  actions,
  icon,
}: Props) {
  return (
    <div className={twMerge("mb-8 mt-4", className)}>
      <div className="mb-4 flex gap-2 text-md font-medium">
        <div className={twMerge("flex w-full flex-row justify-between rounded-md border border-border bg-secondary p-2 text-secondary-foreground", headerClassName)}>
          <div className="flex flex-row gap-1 items-center">
            {icon && React.createElement(icon, { "aria-hidden": true })}
            <div>{title}</div>
          </div>
          {actions && <div>{actions}</div>}
        </div>
      </div>
      <div className="ml-2">{children}</div>
    </div>
  );
}
