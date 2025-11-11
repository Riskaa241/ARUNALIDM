"use client";

import PageLoading from "@/components/page-loading";
import { textVisualsCollection } from "@/lib/firebase";
import { FirebaseError } from "firebase/app";
import { getDocs, orderBy, query, Timestamp } from "firebase/firestore";
import { useEffect, useState, useTransition } from "react";
import { toast } from "sonner";
import AddTextVisualDialog from "./add-text-visual-dialog";
import { columns } from "./columns";
import { TextToVisualDataTable } from "./data-table";

export type TTextVisual = {
  id: string;
  keywords: string[];
  image_url: string;
  image_id: string;
  image_url_viewer: string;
  image_display_url: string;
  image_width: number;
  image_height: number;
  image_size: number;
  image_time: number;
  image_expiration: number;
  created_at: Timestamp;
  updated_at: Timestamp;
};

async function getTextToVisuals() {
  try {
    const textVisualsQuery = query(
      textVisualsCollection,
      orderBy("created_at", "desc")
    );
    const textVisualsDocs = await getDocs(textVisualsQuery);
    const textVisuals = textVisualsDocs.docs.map((doc) =>
      doc.data()
    ) as TTextVisual[];

    return {
      success: true,
      message: "Berhasil mengambil data text visual",
      data: textVisuals,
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
      message: "Terjadi kesalahan saat mengambil data text visual",
      data: [],
    };
  }
}

export default function TextToVisualPage() {
  const [isPending, startTransition] = useTransition();
  const [textVisuals, setTextVisuals] = useState<TTextVisual[]>();

  useEffect(() => {
    startTransition(async () => {
      const result = await getTextToVisuals();
      if (result.success) {
        setTextVisuals(result.data);
      } else {
        toast.error(result.message);
      }
    });
  }, []);

  if (isPending || !textVisuals) {
    return <PageLoading className="min-h-[90vh]" />;
  }

  return (
    <div className="w-full space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Text to Visual</h1>
        <AddTextVisualDialog />
      </div>
      <TextToVisualDataTable columns={columns} data={textVisuals} />
    </div>
  );
}
