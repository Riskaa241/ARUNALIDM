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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { SCHOOL_TYPES } from "@/lib/const";
import { schoolsCollection } from "@/lib/firebase";
import { addSchoolSchema } from "@/lib/schema";
import { zodResolver } from "@hookform/resolvers/zod";
import { FirebaseError } from "firebase/app";
import { doc, serverTimestamp, setDoc } from "firebase/firestore";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { v4 as uuidv4 } from "uuid";
import { z } from "zod";

async function addSchool(data: z.infer<typeof addSchoolSchema>) {
  try {
    const school = {
      id: uuidv4(),
      name: data.name,
      address: data.address,
      type: data.type,
      created_at: serverTimestamp(),
      updated_at: serverTimestamp(),
    };
    const schoolRef = doc(schoolsCollection, school.id);
    await setDoc(schoolRef, school);
    return {
      success: true,
      message: "Sekolah berhasil ditambahkan",
      data: school,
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
      message: "Terjadi kesalahan saat menambahkan sekolah",
      data: null,
    };
  }
}

export default function AddSchoolDialog() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();
  const form = useForm<z.infer<typeof addSchoolSchema>>({
    resolver: zodResolver(addSchoolSchema),
    mode: "onTouched",
    defaultValues: {
      name: "",
      address: "",
      type: "Secondary School",
    },
  });

  useEffect(() => {
    if (!dialogOpen) {
      form.reset();
    }
  }, [dialogOpen, form]);

  function onSubmit(data: z.infer<typeof addSchoolSchema>) {
    startTransition(async () => {
      const result = await addSchool(data);
      if (result.success) {
        toast.success(result.message);
        router.push(`/app/school/${result.data?.id}`);
        setDialogOpen(false);
      } else {
        toast.error(result.message);
      }
    });
  }

  return (
    <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
      <DialogTrigger asChild>
        <Button>Tambah Sekolah</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Tambah Sekolah</DialogTitle>
          <DialogDescription>
            Tambahkan sekolah baru ke dalam sistem.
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
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
            <Controller
              name="address"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid} className="gap-0.5">
                  <FieldLabel htmlFor="address">Alamat</FieldLabel>
                  <Textarea
                    {...field}
                    id="address"
                    aria-invalid={fieldState.invalid}
                    placeholder="Alamat sekolah"
                    className="min-h-[120px]"
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
            <Controller
              name="type"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid} className="gap-0.5">
                  <FieldLabel htmlFor="type">Tipe</FieldLabel>
                  <Select
                    name={field.name}
                    value={field.value}
                    onValueChange={field.onChange}
                  >
                    <SelectTrigger id="type" aria-invalid={fieldState.invalid}>
                      <SelectValue placeholder="Pilih tipe" />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(SCHOOL_TYPES).map(([key, value]) => (
                        <SelectItem key={key} value={key}>
                          {value.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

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
          >
            Tambah Sekolah
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
