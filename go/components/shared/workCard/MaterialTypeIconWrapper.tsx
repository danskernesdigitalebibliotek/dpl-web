import React from "react"

import Icon from "@/components/shared/icon/Icon"
import { cn } from "@/lib/helpers/helper.cn"
import { TMaterialTypeIconNamesType } from "@/lib/types/icons"

export type TMaterialTypeIconWrapperProps = {
  iconName: TMaterialTypeIconNamesType
  costFree?: boolean
  className?: string
}

const MaterialTypeIconWrapper = ({
  iconName,
  costFree,
  className,
}: TMaterialTypeIconWrapperProps) => {
  return (
    <div
      className={cn(
        "h-8 w-8 rounded-full md:h-10 md:w-10",
        costFree
          ? "bg-blue-title/50 text-blue-title-dark dark:text-white"
          : "bg-background-overlay",
        className
      )}>
      <div className="flex h-full w-full items-center justify-center p-1.5">
        <Icon className="h-full w-full" name={iconName} />
      </div>
    </div>
  )
}

export default MaterialTypeIconWrapper
