"use client";

import PageLoading from "@/components/page-loading";
import { Button } from "@/components/ui/button";
import {
  classesCollection,
  schoolsCollection,
  usersCollection,
} from "@/lib/firebase";
import { FirebaseError } from "firebase/app";
import {
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  where,
} from "firebase/firestore";
import { useRouter } from "next/navigation";
import { use, useEffect, useState, useTransition } from "react";
import { toast } from "sonner";
import { TUser } from "../../user/page";
import { TClass, TSchool } from "../page";
import AddClassDialog from "./add-class-dialog";
import { classColumns } from "./class-columns";
import { ClassDataTable } from "./class-data-table";
import { memberColumns } from "./member-columns";
import { MemberDataTable } from "./member-data-table";

async function getSchoolById(id: string) {
  try {
    const school = await getDoc(doc(schoolsCollection, id));
    if (!school.exists()) {
      return {
        success: false,
        message: "Sekolah tidak ditemukan",
        data: null,
      };
    }
    return {
      success: true,
      message: "Berhasil mengambil data school",
      data: school.data() as TSchool,
    };
  } catch (error) {
    if (error instanceof FirebaseError) {
      return {
        success: false,
        message: error.message,
        data: null,
      };
    }
    return {
      success: false,
      message: "Terjadi kesalahan saat mengambil data school",
      data: null,
    };
  }
}

async function getSchoolClasses(id: string) {
  try {
    const classes = await getDocs(
      query(
        classesCollection,
        where("school_id", "==", id),
        orderBy("name", "asc")
      )
    );
    const classesData = classes.docs.map((doc) => doc.data() as TClass);
    return {
      success: true,
      message: "Berhasil mengambil data classes",
      data: classesData,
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
      message: "Terjadi kesalahan saat mengambil data classes",
      data: [],
    };
  }
}

async function getSchoolMembers(id: string) {
  try {
    const members = await getDocs(
      query(usersCollection, where("school_id", "==", id))
    );
    const membersData = members.docs.map((doc) => doc.data() as TUser);
    return {
      success: true,
      message: "Berhasil mengambil data members",
      data: membersData,
    };
  } catch (error) {
    console.log(error);
    if (error instanceof FirebaseError) {
      return {
        success: false,
        message: error.message,
        data: [],
      };
    }
    return {
      success: false,
      message: "Terjadi kesalahan saat mengambil data members",
      data: [],
    };
  }
}

export default function SchoolByIdPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const [school, setSchool] = useState<TSchool>();
  const [classes, setClasses] = useState<TClass[]>();
  const [members, setMembers] = useState<TUser[]>();
  const [isPending, startTransition] = useTransition();
  const [isMemberPending, startMemberTransition] = useTransition();
  const [isClassPending, startClassTransition] = useTransition();

  useEffect(() => {
    startTransition(async () => {
      const result = await getSchoolById(id);
      if (result.success) {
        if (result.data) {
          setSchool(result.data);
        } else {
          toast.error(result.message);
          router.push("/app/school");
        }
      } else {
        toast.error(result.message);
        router.push("/app/school");
      }
    });
  }, [id, router]);

  useEffect(() => {
    if (school) {
      startMemberTransition(async () => {
        const result = await getSchoolMembers(school.id);
        if (result.success) {
          setMembers(result.data);
        } else {
          toast.error(result.message);
        }
      });

      startClassTransition(async () => {
        const result = await getSchoolClasses(school.id);
        if (result.success) {
          setClasses(result.data);
        } else {
          toast.error(result.message);
        }
      });
    }
  }, [school]);

  if (isPending || !school) {
    return <PageLoading className="min-h-[90vh]" />;
  }

  return (
    <div className="w-full space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">{school.name}</h1>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="md:col-span-2 space-y-2">
          <div className="flex items-center justify-end w-full">
            <Button disabled>Tambah Anggota</Button>
          </div>
          <MemberDataTable
            columns={memberColumns}
            data={members ?? []}
            isPending={isMemberPending}
          />
        </div>
        <div className="space-y-2">
          <div className="flex items-center justify-end w-full">
            <AddClassDialog school={school} />
          </div>
          <ClassDataTable
            columns={classColumns}
            data={classes ?? []}
            isPending={isClassPending}
          />
        </div>
      </div>
    </div>
  );
}
