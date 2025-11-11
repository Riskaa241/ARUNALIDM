import { ColumnDef } from "@tanstack/react-table";
import { TClass } from "../page";
import DeleteClassDialog from "./delete-class-dialog";

export const classColumns: ColumnDef<TClass>[] = [
  {
    accessorKey: "name",
    header: "Nama",
  },
  {
    id: "action",
    header: "Aksi",
    cell: ({ row }) => {
      return (
        <div className="flex items-center gap-2">
          <DeleteClassDialog classData={row.original} />
        </div>
      );
    },
  },
];
