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
import { editSchoolSchema } from "@/lib/schema";
import { zodResolver } from "@hookform/resolvers/zod";
import { FirebaseError } from "firebase/app";
import { doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore";
import { PencilIcon } from "lucide-react";
import { useEffect, useState, useTransition } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { TSchool } from "./page";

async function editSchool(data: z.infer<typeof editSchoolSchema>) {
  try {
    const schoolRef = doc(schoolsCollection, data.id);
    const school = await getDoc(schoolRef);
    if (!school.exists()) {
      return {
        success: false,
        message: "Sekolah tidak ditemukan",
        data: null,
      };
    }
    await setDoc(schoolRef, {
      id: data.id,
      name: data.name,
      address: data.address,
      type: data.type,
      created_at: school.data()?.created_at,
      updated_at: serverTimestamp(),
    });
    return {
      success: true,
      message: "Sekolah berhasil diubah",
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
      message: "Terjadi kesalahan saat mengubah sekolah",
      data: null,
    };
  }
}

export default function EditSchoolDialog({ school }: { school: TSchool }) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const form = useForm<z.infer<typeof editSchoolSchema>>({
    resolver: zodResolver(editSchoolSchema),
    mode: "onTouched",
    defaultValues: {
      id: school.id,
      name: school.name,
      address: school.address,
      type: school.type as keyof typeof SCHOOL_TYPES,
    },
  });

  useEffect(() => {
    if (!dialogOpen) {
      form.reset();
    }
  }, [dialogOpen, form]);

  function onSubmit(data: z.infer<typeof editSchoolSchema>) {
    startTransition(async () => {
      const result = await editSchool(data);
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
        <Button variant="secondary" size="icon">
          <PencilIcon className="w-4 h-4" />
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Ubah Sekolah</DialogTitle>
          <DialogDescription>
            Ubah sekolah <span className="font-bold">{school.name}</span> yang
            sudah ada ke dalam sistem.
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
            Ubah Sekolah
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
