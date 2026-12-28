"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { useAuth } from "@/components/auth-provider";
import { ErrorNotice, PageHeading } from "@/components/dashboard-ui";
import { LocationFields } from "@/components/location-fields";
import { Button } from "@/components/ui/button";
import { getApiError, services } from "@/lib/api";
import { bloodGroups, type DonationRequest } from "@/lib/types";

const schema = z.object({
  recipientName: z.string().trim().min(2, "Enter the recipient's name.").max(100),
  recipientDistrict: z.string().min(1, "Choose a district."),
  recipientUpazila: z.string().min(1, "Choose an upazila."),
  hospital: z.string().trim().min(2, "Enter a hospital name.").max(160),
  address: z.string().trim().min(5, "Enter the complete address.").max(300),
  bloodGroup: z.enum(bloodGroups),
  donationDate: z.string().min(1, "Choose a donation date."),
  donationTime: z.string().min(1, "Choose a donation time."),
  requestMessage: z.string().trim().min(10, "Add a short message.").max(1000),
});
type FormValues = z.infer<typeof schema>;

export function DonationRequestForm({ request }: { request?: DonationRequest }) {
  const router = useRouter();
  const { user } = useAuth();
  const [error, setError] = useState("");
  const { control, register, setValue, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: request ? {
      recipientName: request.recipientName,
      recipientDistrict: request.recipientDistrict,
      recipientUpazila: request.recipientUpazila,
      hospital: request.hospital,
      address: request.address,
      bloodGroup: request.bloodGroup,
      donationDate: request.donationDate.slice(0, 10),
      donationTime: request.donationTime,
      requestMessage: request.requestMessage,
    } : { bloodGroup: "O+", recipientDistrict: "", recipientUpazila: "" },
  });
  const district = useWatch({ control, name: "recipientDistrict" }) ?? "";
  const upazila = useWatch({ control, name: "recipientUpazila" }) ?? "";

  const submit = handleSubmit(async (values) => {
    setError("");
    try {
      if (request) await services.updateRequest(request.id, values);
      else await services.createRequest(values);
      router.push("/dashboard/my-donation-requests");
    } catch (reason) {
      setError(getApiError(reason));
    }
  });

  return (
    <section>
      <PageHeading eyebrow="Donation request" title={request ? "Edit your request" : "Create a donation request"} description="Share the details donors need to respond. Your request starts as pending." />
      {error && <div className="mb-5"><ErrorNotice>{error}</ErrorNotice></div>}
      <form onSubmit={submit} className="max-w-4xl rounded-2xl border border-slate-200 bg-white p-5 sm:p-7">
        <h2 className="text-lg font-semibold">Requester</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <label className="grid gap-2 text-sm font-medium text-slate-700">Requester name<input className="form-input bg-slate-50" value={request?.requesterName ?? user?.name ?? ""} readOnly /></label>
          <label className="grid gap-2 text-sm font-medium text-slate-700">Requester email<input className="form-input bg-slate-50" value={request?.requesterEmail ?? user?.email ?? ""} readOnly /></label>
        </div>
        <h2 className="mt-7 text-lg font-semibold">Donation details</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Field label="Recipient name" error={errors.recipientName?.message}><input className="form-input" {...register("recipientName")} /></Field>
          <Field label="Blood group" error={errors.bloodGroup?.message}><select className="form-input" {...register("bloodGroup")}>{bloodGroups.map((group) => <option key={group}>{group}</option>)}</select></Field>
          <LocationFields district={district} upazila={upazila} onDistrictChange={(value) => { setValue("recipientDistrict", value, { shouldValidate: true }); setValue("recipientUpazila", "", { shouldValidate: true }); }} onUpazilaChange={(value) => setValue("recipientUpazila", value, { shouldValidate: true })} districtId="request-district" upazilaId="request-upazila" />
          <Field label="Hospital" error={errors.hospital?.message}><input className="form-input" {...register("hospital")} /></Field>
          <Field label="Full address" error={errors.address?.message}><input className="form-input" {...register("address")} /></Field>
          <Field label="Donation date" error={errors.donationDate?.message}><input type="date" min={new Date().toISOString().slice(0, 10)} className="form-input" {...register("donationDate")} /></Field>
          <Field label="Donation time" error={errors.donationTime?.message}><input type="time" className="form-input" {...register("donationTime")} /></Field>
          <label className="grid gap-2 text-sm font-medium text-slate-700 sm:col-span-2">Request message<textarea rows={4} className="form-input h-auto py-3" {...register("requestMessage")} />{errors.requestMessage && <span className="text-xs font-normal text-rose-800">{errors.requestMessage.message}</span>}</label>
        </div>
        <div className="mt-7 flex flex-wrap gap-3"><Button disabled={isSubmitting} type="submit" className="rounded-full bg-rose-800 px-5 text-white hover:bg-rose-900">{isSubmitting ? "Saving…" : request ? "Save changes" : "Submit request"}</Button><Button type="button" variant="outline" className="rounded-full" onClick={() => router.back()}>Cancel</Button></div>
        <p className="mt-3 text-xs text-slate-500">Request status is managed by the server and cannot be selected here.</p>
      </form>
    </section>
  );
}

function Field({ label, error, children }: { label: string; error?: string; children: ReactNode }) {
  return <label className="grid gap-2 text-sm font-medium text-slate-700">{label}{children}{error && <span className="text-xs font-normal text-rose-800">{error}</span>}</label>;
}
