"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SCHOOL_TYPES } from "@/lib/const";
import { ColumnDef } from "@tanstack/react-table";
import { EyeIcon } from "lucide-react";
import Link from "next/link";
import DeleteSchoolDialog from "./delete-school-dialog";
import EditSchoolDialog from "./edit-school-dialog";
import { TSchool } from "./page";

export const columns: ColumnDef<TSchool>[] = [
  {
    accessorKey: "name",
    header: "Nama",
  },
  {
    accessorKey: "address",
    header: "Alamat",
  },
  {
    accessorKey: "type",
    header: "Tipe",
    cell: ({ row }) => {
      const type = row.original.type;
      const typeData = SCHOOL_TYPES[type as keyof typeof SCHOOL_TYPES];
      return <Badge variant={typeData.badgeVariant}>{typeData.name}</Badge>;
    },
  },
  {
    id: "action",
    header: "Aksi",
    cell: ({ row }) => {
      return (
        <div className="flex items-center gap-2">
          <Button size="icon">
            <Link href={`/app/school/${row.original.id}`}>
              <EyeIcon className="w-4 h-4" />
            </Link>
          </Button>
          <EditSchoolDialog school={row.original} />
          <DeleteSchoolDialog school={row.original} />
        </div>
      );
    },
  },
];
