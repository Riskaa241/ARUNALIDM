import { Badge } from "@/components/ui/badge";
import { MAP_ROLE } from "@/lib/const";
import { ColumnDef } from "@tanstack/react-table";
import { TUser } from "../../user/page";

export const memberColumns: ColumnDef<TUser>[] = [
  {
    accessorKey: "first_name",
    header: "Nama Depan",
  },
  {
    accessorKey: "last_name",
    header: "Nama Belakang",
  },
  {
    accessorKey: "email",
    header: "Email",
  },
  {
    accessorKey: "role",
    header: "Role",
    cell: ({ row }) => {
      const role = row.original.role;
      const roleData = MAP_ROLE[role];
      return <Badge variant={roleData.badgeVariant}>{roleData.name}</Badge>;
    },
  },
];
