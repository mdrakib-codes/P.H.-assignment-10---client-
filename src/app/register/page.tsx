"use client";

import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { ImagePlus } from "lucide-react";
import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { useAuth } from "@/components/auth-provider";
import { LocationFields } from "@/components/location-fields";
import { Button } from "@/components/ui/button";
import { getApiError, services } from "@/lib/api";
import { bloodGroups } from "@/lib/types";
import { GoogleSignInButton } from "@/components/google-sign-in-button";

const schema = z.object({
  name: z.string().trim().min(2, "Enter at least 2 characters.").max(80),
  email: z.email("Enter a valid email address."),
  bloodGroup: z.enum(bloodGroups),
  district: z.string().min(1, "Choose a district."),
  upazila: z.string().min(1, "Choose an upazila."),
  password: z.string().min(8, "Use at least 8 characters.").max(72),
  confirmPassword: z.string(),
}).refine((values) => values.password === values.confirmPassword, {
  path: ["confirmPassword"],
  message: "Passwords do not match.",
});
type FormValues = z.infer<typeof schema>;

export default function RegisterPage() {
  const router = useRouter();
  const { register: createAccount } = useAuth();
  const [error, setError] = useState("");
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState("");
  const avatarPreviewUrl = useRef("");
  const { control, register, setValue, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { bloodGroup: "O+", district: "", upazila: "" },
  });

  useEffect(() => () => { if (avatarPreviewUrl.current) URL.revokeObjectURL(avatarPreviewUrl.current); }, []);

  function chooseAvatar(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0] ?? null;
    if (file && (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 5 * 1024 * 1024)) {
      setError("Choose a JPG, PNG, or WebP image no larger than 5 MB.");
      event.target.value = "";
      return;
    }
    setError("");
    if (avatarPreviewUrl.current) URL.revokeObjectURL(avatarPreviewUrl.current);
    avatarPreviewUrl.current = file ? URL.createObjectURL(file) : "";
    setAvatarPreview(avatarPreviewUrl.current);
    setAvatarFile(file);
  }

  const onSubmit = handleSubmit(async (values) => {
    setError("");
    if (!avatarFile) {
      setError("Choose a profile image to create your account.");
      return;
    }
    try {
      const avatarUrl = await services.uploadAvatar(avatarFile);
      await createAccount({
        name: values.name,
        email: values.email,
        password: values.password,
        bloodGroup: values.bloodGroup,
        district: values.district,
        upazila: values.upazila,
        avatarUrl,
      });
      router.replace("/dashboard");
    } catch (reason) {
      setError(getApiError(reason));
    }
  });
  const district = useWatch({ control, name: "district" }) ?? "";
  const upazila = useWatch({ control, name: "upazila" }) ?? "";

  return (
    <main className="grid min-h-screen place-items-center bg-[#fbf9f7] px-5 py-10">
      <section className="w-full max-w-2xl rounded-3xl border border-slate-200 bg-white p-7 shadow-sm md:p-9">
        <Link href="/" className="text-sm font-semibold text-rose-800">← LifeDrop home</Link>
        <p className="mt-8 text-sm font-semibold uppercase tracking-[0.16em] text-rose-800">Join your community</p>
        <h1 className="mt-2 text-3xl font-semibold">Create your donor account</h1>
        <p className="mt-2 text-sm text-slate-600">New accounts join as active donors. Your role and account status are assigned securely.</p>
        <div className="mt-7">
          <GoogleSignInButton />
          <div className="my-5 flex items-center gap-3 text-xs text-slate-500"><span className="h-px flex-1 bg-slate-200" />or register with email<span className="h-px flex-1 bg-slate-200" /></div>
        </div>
        <form onSubmit={onSubmit} className="grid gap-5 sm:grid-cols-2">
          <label className="grid gap-2 text-sm font-medium text-slate-700 sm:col-span-2">Profile image
            <span className="flex items-center gap-4 rounded-xl border border-dashed border-slate-300 p-4">
              {avatarPreview ? <Image src={avatarPreview} alt="Selected profile preview" width={56} height={56} unoptimized className="h-14 w-14 rounded-full object-cover" /> : <ImagePlus className="h-8 w-8 text-slate-400" />}
              <span className="text-xs font-normal text-slate-500">JPG, PNG or WebP, up to 5 MB</span>
              <input type="file" accept="image/jpeg,image/png,image/webp" onChange={chooseAvatar} className="ml-auto max-w-44 text-xs" aria-label="Upload profile image" required />
            </span>
          </label>
          <Field label="Full name" error={errors.name?.message}><input autoComplete="name" className="form-input" {...register("name")} /></Field>
          <Field label="Email" error={errors.email?.message}><input type="email" autoComplete="email" className="form-input" {...register("email")} /></Field>
          <Field label="Blood group" error={errors.bloodGroup?.message}><select className="form-input" {...register("bloodGroup")}>{bloodGroups.map((group) => <option key={group}>{group}</option>)}</select></Field>
          <div className="hidden sm:block" />
          <LocationFields district={district} upazila={upazila} onDistrictChange={(value) => { setValue("district", value, { shouldValidate: true }); setValue("upazila", "", { shouldValidate: true }); }} onUpazilaChange={(value) => setValue("upazila", value, { shouldValidate: true })} />
          {errors.district && <span className="text-xs text-rose-800">{errors.district.message}</span>}
          {errors.upazila && <span className="text-xs text-rose-800">{errors.upazila.message}</span>}
          <Field label="Password" error={errors.password?.message}><input type="password" autoComplete="new-password" className="form-input" {...register("password")} /></Field>
          <Field label="Confirm password" error={errors.confirmPassword?.message}><input type="password" autoComplete="new-password" className="form-input" {...register("confirmPassword")} /></Field>
          {error && <p role="alert" className="rounded-xl bg-rose-50 p-3 text-sm text-rose-900 sm:col-span-2">{error}</p>}
          <Button disabled={isSubmitting} className="h-11 rounded-full bg-rose-800 text-white hover:bg-rose-900 sm:col-span-2">{isSubmitting ? "Creating account…" : "Create account"}</Button>
        </form>
        <p className="mt-6 text-center text-sm text-slate-600">Already registered? <Link href="/login" className="font-semibold text-rose-800">Sign in</Link></p>
      </section>
    </main>
  );
}

function Field({ label, error, children }: { label: string; error?: string; children: ReactNode }) {
  return <label className="grid gap-2 text-sm font-medium text-slate-700">{label}{children}{error && <span className="text-xs font-normal text-rose-800">{error}</span>}</label>;
}
