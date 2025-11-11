import { Button } from "@/components/ui/button";
import { ColumnDef } from "@tanstack/react-table";
import { Trash } from "lucide-react";
import { TTextVisual } from "./page";

export const columns: ColumnDef<TTextVisual>[] = [
  {
    accessorKey: "image_url",
    header: "Gambar",
    cell: ({ row }) => {
      console.log(row.original.image_display_url);
      return (
        <div className="w-10 h-10 relative">
          <img
            src={row.original.image_display_url}
            alt={row.original.keywords.join(", ")}
            className="size-full object-cover"
            fetchPriority="high"
            loading="lazy"
          />
        </div>
      );
    },
  },
  {
    accessorKey: "keywords",
    header: "Keywords",
  },
  {
    id: "action",
    header: "Aksi",
    cell: ({ row }) => {
      return (
        <div className="flex items-center gap-2">
          <Button variant="destructive" size="icon" disabled>
            <Trash />
          </Button>
        </div>
      );
    },
  },
];
