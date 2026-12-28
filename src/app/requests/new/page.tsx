"use client";

import { redirect } from "next/navigation";

export default function NewRequestPage() {
  redirect("/dashboard/create-donation-request");
}
