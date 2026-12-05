import * as React from "react"

import { cn } from "@/lib/utils"

function Panel({ className, ...props }: React.ComponentProps<"div">)
{
  return (
    <div
      data-slot="panel"
      className={cn(
        "border-2 border-border bg-secondary-background shadow-shadow",
        className
      )}
      {...props}
    />
  )
}

export { Panel }
