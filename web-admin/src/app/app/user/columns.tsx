"use client";

import { Badge } from "@/components/ui/badge";
import { MAP_ROLE } from "@/lib/const";
import { ColumnDef } from "@tanstack/react-table";
import { Timestamp } from "firebase/firestore";
import { TUser } from "./page";

export const columns: ColumnDef<TUser>[] = [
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
  {
    accessorKey: "created_at",
    header: "Tanggal daftar",
    cell: ({ row }) => {
      return row.original.created_at.toDate().toLocaleDateString();
    },
  },
  {
    accessorKey: "date_of_birth",
    header: "Tanggal lahir",
    cell: ({ row }) => {
      const dateOfBirth = row.original.date_of_birth;
      if (dateOfBirth instanceof Timestamp) {
        return dateOfBirth.toDate().toLocaleDateString();
      }
      return dateOfBirth;
    },
  },
];
