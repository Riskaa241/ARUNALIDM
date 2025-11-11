"use client";

import PageLoading from "@/components/page-loading";
import { schoolsCollection } from "@/lib/firebase";
import { FirebaseError } from "firebase/app";
import { getDocs, orderBy, query, Timestamp } from "firebase/firestore";
import { useEffect, useState, useTransition } from "react";
import { toast } from "sonner";
import AddSchoolDialog from "./add-school-dialog";
import { columns } from "./columns";
import { SchoolDataTable } from "./data-table";

export type TSchool = {
  id: string;
  name: string;
  address: string;
  city: string;
  type: string;
  created_at: Timestamp;
  updated_at: Timestamp;
};

export type TClass = {
  id: string;
  name: string;
  school_id: string;
  created_at: Timestamp;
  updated_at: Timestamp;
};

async function getSchools() {
  try {
    const schoolsQuery = query(
      schoolsCollection,
      orderBy("created_at", "desc")
    );
    const schoolDocs = await getDocs(schoolsQuery);
    const schools = schoolDocs.docs.map((doc) => doc.data() as TSchool);
    return {
      success: true,
      message: "Berhasil mengambil data school",
      data: schools,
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
      message: "Terjadi kesalahan saat mengambil data school",
      data: [],
    };
  }
}

export default function SchoolPage() {
  const [isPending, startTransition] = useTransition();
  const [schools, setSchools] = useState<TSchool[]>();

  useEffect(() => {
    startTransition(async () => {
      const result = await getSchools();
      if (result.success) {
        setSchools(result.data);
      } else {
        toast.error(result.message);
      }
    });
  }, []);

  if (isPending || !schools) {
    return <PageLoading className="min-h-[90vh]" />;
  }

  return (
    <div className="w-full space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Sekolah</h1>
        <AddSchoolDialog />
      </div>
      <SchoolDataTable columns={columns} data={schools} />
    </div>
  );
}
