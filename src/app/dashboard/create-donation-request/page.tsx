"use client";

import { AuthGuard } from "@/components/auth-guard";
import { DonationRequestForm } from "@/components/donation-request-form";

export default function CreateDonationRequestPage() {
  return <AuthGuard roles={["donor"]}><DonationRequestForm /></AuthGuard>;
}
