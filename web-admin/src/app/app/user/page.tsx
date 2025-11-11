"use client";

import PageLoading from "@/components/page-loading";
import { usersCollection } from "@/lib/firebase";
import { FirebaseError } from "firebase/app";
import { getDocs, orderBy, query, Timestamp } from "firebase/firestore";
import { useEffect, useState, useTransition } from "react";
import { toast } from "sonner";
import { columns } from "./columns";
import { UserDataTable } from "./data-table";

export type TUser = {
  uid: string;
  first_name: string;
  last_name: string;
  email: string;
  role: "admin" | "teacher" | "student";
  date_of_birth: Timestamp;
  display_name: string;
  phone_number: string | null;
  school_id: string | null;
  class_id: string | null;
  created_at: Timestamp;
  updated_at: Timestamp;
};

async function getUsers() {
  try {
    const usersQuery = query(usersCollection, orderBy("created_at", "desc"));
    const userDocs = await getDocs(usersQuery);
    const users = userDocs.docs.map((doc) => doc.data() as TUser);
    return {
      success: true,
      message: "Berhasil mengambil data user",
      data: users,
    };
  } catch (error) {
    if (error instanceof FirebaseError) {
      return {
        success: false,
        message: error.message,
        data: [],
      };
    }
    return {
      success: false,
      message: "Terjadi kesalahan saat mengambil data user",
      data: [],
    };
  }
}

export default function UserPage() {
  const [isPending, startTransition] = useTransition();
  const [users, setUsers] = useState<TUser[]>();

  useEffect(() => {
    startTransition(async () => {
      const result = await getUsers();
      if (result.success) {
        setUsers(result.data);
      } else {
        toast.error(result.message);
      }
    });
  }, []);

  if (isPending || !users) {
    return <PageLoading className="min-h-[90vh]" />;
  }

  return (
    <div className="w-full space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Pengguna</h1>
      </div>
      <UserDataTable columns={columns} data={users} />
    </div>
  );
}
