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
import { classesCollection, db } from "@/lib/firebase";
import { addClassSchema } from "@/lib/schema";
import { zodResolver } from "@hookform/resolvers/zod";
import { FirebaseError } from "firebase/app";
import {
  doc,
  FieldValue,
  serverTimestamp,
  writeBatch,
} from "firebase/firestore";
import { Plus, Trash } from "lucide-react";
import { useEffect, useState, useTransition } from "react";
import { Controller, useFieldArray, useForm } from "react-hook-form";
import { toast } from "sonner";
import { v4 as uuidv4 } from "uuid";
import { z } from "zod";
import { TSchool } from "../page";

async function addClass(
  school_id: string,
  data: z.infer<typeof addClassSchema>
) {
  try {
    const batch = writeBatch(db);

    const classes: {
      id: string;
      name: string;
      school_id: string;
      created_at: FieldValue;
      updated_at: FieldValue;
    }[] = [];
    data.classes.forEach((classRecord) => {
      const classData = {
        id: uuidv4(),
        name: classRecord.name,
        school_id: school_id,
        created_at: serverTimestamp(),
        updated_at: serverTimestamp(),
      };
      classes.push(classData);
      const classRef = doc(classesCollection, classData.id);
      batch.set(classRef, classData);
    });

    await batch.commit();
    return {
      success: true,
      message: "Kelas berhasil ditambahkan",
      data: classes,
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
      message: "Terjadi kesalahan saat menambahkan kelas",
      data: null,
    };
  }
}

export default function AddClassDialog({ school }: { school: TSchool }) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const form = useForm<z.infer<typeof addClassSchema>>({
    resolver: zodResolver(addClassSchema),
    mode: "onTouched",
    defaultValues: {
      classes: [
        {
          name: "",
        },
      ],
    },
  });

  useEffect(() => {
    if (!dialogOpen) {
      form.reset();
    }
  }, [dialogOpen, form]);

  function onSubmit(data: z.infer<typeof addClassSchema>) {
    startTransition(async () => {
      const result = await addClass(school.id, data);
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

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "classes",
  });

  return (
    <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
      <DialogTrigger asChild>
        <Button>Tambah Kelas</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Tambah Kelas</DialogTitle>
          <DialogDescription>
            Tambahkan kelas baru ke dalam sekolah {school.name}.
          </DialogDescription>
        </DialogHeader>
        <form id="class-form" onSubmit={form.handleSubmit(onSubmit)}>
          <FieldGroup className="gap-0">
            <div className="flex items-center justify-end">
              <Button
                type="button"
                size="icon"
                onClick={() => append({ name: "" })}
              >
                <Plus className="w-4 h-4" />
              </Button>
            </div>
            {fields.map((field, index) => (
              <Controller
                key={field.id}
                name={`classes.${index}.name`}
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid} className="gap-0.5">
                    {index === 0 ? (
                      <FieldLabel htmlFor={`classes.${index}.name`}>
                        Nama
                      </FieldLabel>
                    ) : null}
                    <div className="flex items-center gap-2">
                      <Input
                        {...field}
                        id={`classes.${index}.name`}
                        aria-invalid={fieldState.invalid}
                        placeholder="Contoh: Kelas 1A"
                        type="text"
                        autoComplete="off"
                        className="flex-1"
                      />
                      <Button
                        type="button"
                        variant="destructive"
                        size="icon"
                        onClick={() => remove(index)}
                        disabled={index === 0}
                      >
                        <Trash className="w-4 h-4" />
                      </Button>
                    </div>
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />
            ))}
          </FieldGroup>
        </form>
        <DialogFooter>
          <Button
            type="submit"
            form="class-form"
            disabled={!form.formState.isValid || isPending}
            className="w-full"
          >
            Tambah Semua Kelas
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
