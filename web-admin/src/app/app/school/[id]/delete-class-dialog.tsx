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
import { classesCollection } from "@/lib/firebase";
import { deleteClassSchema } from "@/lib/schema";
import { zodResolver } from "@hookform/resolvers/zod";
import { FirebaseError } from "firebase/app";
import { deleteDoc, doc } from "firebase/firestore";
import { Trash } from "lucide-react";
import { useEffect, useState, useTransition } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { TClass } from "../page";

async function deleteClass(class_id: string) {
  try {
    const classRef = doc(classesCollection, class_id);
    await deleteDoc(classRef);
    return {
      success: true,
      message: "Kelas berhasil dihapus",
      data: class_id,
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
      message: "Terjadi kesalahan saat menghapus kelas",
      data: null,
    };
  }
}

export default function DeleteClassDialog({
  classData,
}: {
  classData: TClass;
}) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const form = useForm<z.infer<typeof deleteClassSchema>>({
    resolver: zodResolver(deleteClassSchema),
    mode: "onTouched",
    defaultValues: {
      id: classData.id,
      name: classData.name,
    },
  });

  useEffect(() => {
    if (!dialogOpen) {
      form.reset();
    }
  }, [dialogOpen, form]);

  function onSubmit(data: z.infer<typeof deleteClassSchema>) {
    startTransition(async () => {
      const result = await deleteClass(data.id);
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
          <DialogTitle>Hapus Kelas</DialogTitle>
          <DialogDescription>
            Hapus kelas <span className="font-bold">{classData.name}</span> dari
            sekolah.
          </DialogDescription>
        </DialogHeader>
        <form id="class-form" onSubmit={form.handleSubmit(onSubmit)}>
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
                    placeholder="Nama kelas"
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
            form="class-form"
            disabled={!form.formState.isValid || isPending}
            className="w-full"
            variant="destructive"
          >
            Hapus Kelas
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
