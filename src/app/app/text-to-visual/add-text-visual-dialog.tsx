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
import {
  FileUpload,
  FileUploadDropzone,
  FileUploadItem,
  FileUploadItemDelete,
  FileUploadItemMetadata,
  FileUploadItemPreview,
  FileUploadList,
  FileUploadTrigger,
} from "@/components/ui/file-upload";
import { Input } from "@/components/ui/input";
import { textVisualsCollection } from "@/lib/firebase";
import { uploadImageToImgbb } from "@/lib/imgbb";
import { addTextVisualSchema } from "@/lib/schema";
import { zodResolver } from "@hookform/resolvers/zod";
import { FirebaseError } from "firebase/app";
import { addDoc, serverTimestamp } from "firebase/firestore";
import { CloudUpload, Plus, Trash, X } from "lucide-react";
import { useEffect, useState, useTransition } from "react";
import { Controller, useFieldArray, useForm } from "react-hook-form";
import { toast } from "sonner";
import z from "zod";

async function addTextVisual(data: z.infer<typeof addTextVisualSchema>) {
  try {
    if (data.files.length === 0) {
      return { success: false, message: "File harus diisi", data: null };
    }
    if (data.files.length > 1) {
      return {
        success: false,
        message: "Hanya boleh memilih satu file",
        data: null,
      };
    }
    if (data.files[0].size > 5 * 1024 * 1024) {
      return {
        success: false,
        message: "Ukuran file harus kurang dari 5MB",
        data: null,
      };
    }
    if (data.keywords.length === 0) {
      return { success: false, message: "Keyword harus diisi", data: null };
    }

    const file = data.files[0];
    const imageData = await uploadImageToImgbb(file);

    const textVisual = {
      keywords: data.keywords.map((keyword) => keyword.keyword),
      image_url: imageData.url,
      image_id: imageData.id,
      image_url_viewer: imageData.url_viewer,
      image_display_url: imageData.display_url,
      image_width: imageData.width,
      image_height: imageData.height,
      image_size: imageData.size,
      image_time: imageData.time,
      image_expiration: imageData.expiration,
      created_at: serverTimestamp(),
      updated_at: serverTimestamp(),
    };
    await addDoc(textVisualsCollection, textVisual);
    return {
      success: true,
      message: "Text visual berhasil ditambahkan",
      data: textVisual,
    };
  } catch (error) {
    if (error instanceof FirebaseError) {
      return { success: false, message: error.message, data: null };
    }
    return {
      success: false,
      message: "Terjadi kesalahan saat menambah text visual",
      data: null,
    };
  }
}

export default function AddTextVisualDialog() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const form = useForm<z.infer<typeof addTextVisualSchema>>({
    resolver: zodResolver(addTextVisualSchema),
    mode: "onTouched",
    defaultValues: {
      keywords: [{ keyword: "" }],
      files: [],
    },
  });

  useEffect(() => {
    if (!dialogOpen) {
      form.reset();
    }
  }, [dialogOpen, form]);

  function onSubmit(data: z.infer<typeof addTextVisualSchema>) {
    startTransition(async () => {
      const result = await addTextVisual(data);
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
    name: "keywords",
  });

  return (
    <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
      <DialogTrigger asChild>
        <Button>Tambah Text Visual</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Tambah Text Visual</DialogTitle>
          <DialogDescription>
            Tambahkan text visual baru ke dalam sistem.
          </DialogDescription>
        </DialogHeader>
        <form id="text-visual-form" onSubmit={form.handleSubmit(onSubmit)}>
          <FieldGroup className="gap-2">
            <Controller
              name="files"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid} className="gap-0.5">
                  <FieldLabel htmlFor="files">File</FieldLabel>
                  <FileUpload
                    value={field.value}
                    onValueChange={field.onChange}
                    accept="image/*"
                    maxFiles={1}
                    maxSize={5 * 1024 * 1024}
                    onFileReject={(_, message) => {
                      form.setError("files", {
                        message,
                      });
                    }}
                    disabled={isPending}
                  >
                    <FileUploadDropzone className="flex-row flex-wrap border-dotted text-center">
                      <CloudUpload className="size-4" />
                      Seret dan lepas gambar atau
                      <FileUploadTrigger asChild>
                        <Button variant="link" size="sm" className="p-0">
                          pilih file
                        </Button>
                      </FileUploadTrigger>
                      untuk diupload
                    </FileUploadDropzone>
                    <FileUploadList>
                      {field.value.map((file, index) => (
                        <FileUploadItem key={index} value={file}>
                          <FileUploadItemPreview />
                          <FileUploadItemMetadata />
                          <FileUploadItemDelete asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="size-7"
                            >
                              <X />
                              <span className="sr-only">Delete</span>
                            </Button>
                          </FileUploadItemDelete>
                        </FileUploadItem>
                      ))}
                    </FileUploadList>
                  </FileUpload>
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
            <div>
              {fields.map((field, index) => (
                <Controller
                  key={field.id}
                  name={`keywords.${index}.keyword`}
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <Field
                      data-invalid={fieldState.invalid}
                      className="gap-0.5 mb-2"
                    >
                      {index === 0 ? (
                        <FieldLabel htmlFor={`keywords.${index}.keyword`}>
                          Keyword
                        </FieldLabel>
                      ) : null}
                      <div className="flex items-center gap-2">
                        <Input
                          {...field}
                          id={`keywords.${index}.keyword`}
                          aria-invalid={fieldState.invalid}
                          placeholder="Contoh: Kucing"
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
              <Button
                type="button"
                variant="outline"
                onClick={() => append({ keyword: "" })}
                className="w-full"
              >
                <Plus className="w-4 h-4" />
                Tambah Keyword
              </Button>
            </div>
          </FieldGroup>
        </form>
        <DialogFooter>
          <Button
            type="submit"
            form="text-visual-form"
            disabled={!form.formState.isValid || isPending}
            className="w-full"
          >
            Tambah Text Visual
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
