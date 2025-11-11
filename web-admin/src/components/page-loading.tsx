import { cn } from "@/lib/utils";
import { Loader2 } from "lucide-react";

export default function PageLoading({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "flex min-h-screen w-full items-center justify-center",
        className
      )}
    >
      <Loader2 className="size-4 animate-spin" />
    </div>
  );
}
