"use client";

import PageLoading from "@/components/page-loading";
import { useAuth } from "@/components/provider/auth";
import { redirect } from "next/navigation";

export default function AppPage() {
  const { user, loading } = useAuth();
  if (loading) {
    return <PageLoading />;
  }

  if (!user) {
    redirect("/sign-in");
  }

  redirect("/app/dashboard");
}
