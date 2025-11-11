import { z } from "zod";

export const signupSchema = z
  .object({
    firstName: z.string().min(1, "Nama depan harus diisi"),
    lastName: z.string().min(1, "Nama belakang harus diisi"),
    email: z.email("Email tidak valid"),
    password: z.string().min(8, "Password minimal 8 karakter"),
    confirmPassword: z
      .string()
      .min(8, "Konfirmasi password minimal 8 karakter"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "Password dan konfirmasi password harus sama",
  });

export const signinSchema = z.object({
  email: z.email("Email tidak valid"),
  password: z.string().min(8, "Password minimal 8 karakter"),
});

export const addSchoolSchema = z.object({
  name: z.string().min(1, "Nama sekolah harus diisi"),
  address: z.string().min(1, "Alamat sekolah harus diisi"),
  type: z.enum([
    "Secondary School",
    "Junior High School",
    "Senior High School",
  ]),
});

export const editSchoolSchema = z.object({
  id: z.string().min(1, "ID sekolah harus diisi"),
  name: z.string().min(1, "Nama sekolah harus diisi"),
  address: z.string().min(1, "Alamat sekolah harus diisi"),
  type: z.enum([
    "Secondary School",
    "Junior High School",
    "Senior High School",
  ]),
});

export const deleteSchoolSchema = z.object({
  id: z.string().min(1, "ID sekolah harus diisi"),
  name: z.string(),
});

export const addClassSchema = z.object({
  classes: z.array(
    z.object({
      name: z.string().min(1, "Nama kelas harus diisi"),
    })
  ),
});

export const deleteClassSchema = z.object({
  id: z.string().min(1, "ID kelas harus diisi"),
  name: z.string(),
});

export const addMemberSchema = z.object({
  email: z.email("Email tidak valid"),
});

export const addTextVisualSchema = z.object({
  keywords: z
    .array(
      z.object({
        keyword: z.string().min(1, "Keyword harus diisi"),
      })
    )
    .min(1, "Silahkan pilih setidaknya satu keyword"),
  files: z
    .array(z.custom<File>())
    .min(1, "Silahkan pilih setidaknya satu file")
    .max(1, "Hanya boleh memilih satu file")
    .refine((files) => files.every((file) => file.size <= 5 * 1024 * 1024), {
      message: "Ukuran file harus kurang dari 5MB",
      path: ["files"],
    }),
});
