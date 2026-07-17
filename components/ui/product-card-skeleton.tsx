import React from "react";
import { Skeleton } from "./skeleton";

export function ProductCardSkeleton() {
  return (
    <div className="flex flex-col w-full">
      <Skeleton className="w-full aspect-square mb-3" />
      <Skeleton className="h-5 w-3/4 mb-2" />
      <Skeleton className="h-4 w-1/2 mb-3" />
      <div className="flex gap-2 mb-3">
        <Skeleton className="h-4 w-12" />
        <Skeleton className="h-4 w-16" />
      </div>
      <Skeleton className="h-5 w-1/3" />
    </div>
  );
}
