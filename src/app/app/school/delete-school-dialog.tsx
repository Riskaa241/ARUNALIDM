import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { schoolsCollection, usersCollection } from "@/lib/firebase";
import { deleteSchoolSchema } from "@/lib/schema";
import { zodResolver } from "@hookform/resolvers/zod";
import { FirebaseError } from "firebase/app";
import { deleteDoc, doc, getDocs, query, where } from "firebase/firestore";
import { Trash } from "lucide-react";
import { useEffect, useState, useTransition } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { TSchool } from "./page";

async function deleteSchool(data: z.infer<typeof deleteSchoolSchema>) {
  try {
    const users = await getDocs(
      query(usersCollection, where("school_id", "==", data.id))
    );
    if (users.docs.length > 0) {
      return {
        success: false,
        message:
          "Sekolah tidak dapat dihapus karena masih ada anggota di sekolah ini",
        data: null,
      };
    }

    const schoolRef = doc(schoolsCollection, data.id);
    await deleteDoc(schoolRef);
    return {
      success: true,
      message: "Sekolah berhasil dihapus",
      data: data,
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
      message: "Terjadi kesalahan saat menghapus sekolah",
      data: null,
    };
  }
}

export default function DeleteSchoolDialog({ school }: { school: TSchool }) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const form = useForm<z.infer<typeof deleteSchoolSchema>>({
    resolver: zodResolver(deleteSchoolSchema),
    mode: "onTouched",
    defaultValues: {
      id: school.id,
      name: school.name,
    },
  });

  useEffect(() => {
    if (!dialogOpen) {
      form.reset();
    }
  }, [dialogOpen, form]);

  function onSubmit(data: z.infer<typeof deleteSchoolSchema>) {
    startTransition(async () => {
      const result = await deleteSchool(data);
      if (result.success) {
        toast.success(result.message);
        // IDK HOW TO RE-FETCH THE PAGE WITHOUT RELOADING THE PAGE!!!!!!!
        window.location.reload();
        setDialogOpen(false);
      } else {
        toast.error(result.message);
      }
    });
  }

  return (
    <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
      <DialogTrigger asChild>
        <Button variant="destructive" size="icon">
          <Trash className="w-4 h-4" />
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Hapus Sekolah</DialogTitle>
          <DialogDescription>
            Hapus sekolah <span className="font-bold">{school.name}</span> dari
            sistem.
          </DialogDescription>
        </DialogHeader>
        <form id="school-form" onSubmit={form.handleSubmit(onSubmit)}>
          <FieldGroup className="gap-2">
            <Controller
              name="name"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid} className="gap-0.5">
                  <FieldLabel htmlFor="name">Nama</FieldLabel>
                  <Input
                    {...field}
                    id="name"
                    aria-invalid={fieldState.invalid}
                    placeholder="Nama sekolah"
                    type="text"
                    autoComplete="off"
                    disabled
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
          </FieldGroup>
        </form>
        <DialogFooter>
          <Button
            type="submit"
            form="school-form"
            disabled={!form.formState.isValid || isPending}
            className="w-full"
            variant="destructive"
          >
            Hapus Sekolah
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
