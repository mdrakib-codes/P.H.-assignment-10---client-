"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { ImagePlus } from "lucide-react";
import { useAuth } from "@/components/auth-provider";
import { LocationFields } from "@/components/location-fields";
import { Button } from "@/components/ui/button";
import { getApiError, services } from "@/lib/api";
import { bloodGroups, type User } from "@/lib/types";

interface GoogleProfile {
  name: string;
  email: string;
}

function takeReturnTo(): string {
  const value = window.sessionStorage.getItem("lifedrop-google-return-to");
  window.sessionStorage.removeItem("lifedrop-google-return-to");
  return value?.startsWith("/") && !value.startsWith("//") && !value.includes("\\") ? value : "/dashboard";
}

export default function GoogleCallbackPage() {
  const router = useRouter();
  const { setUser, loading: authLoading } = useAuth();
  const exchangePromise = useRef<ReturnType<typeof services.exchangeGoogleSession> | null>(null);
  const previewUrl = useRef("");
  const [profile, setProfile] = useState<GoogleProfile | null>(null);
  const [name, setName] = useState("");
  const [bloodGroup, setBloodGroup] = useState<(typeof bloodGroups)[number]>("O+");
  const [district, setDistrict] = useState("");
  const [upazila, setUpazila] = useState("");
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => () => {
    if (previewUrl.current) URL.revokeObjectURL(previewUrl.current);
  }, []);

  useEffect(() => {
    if (authLoading) return;
    let active = true;
    exchangePromise.current ??= services.exchangeGoogleSession();
    exchangePromise.current
      .then((result) => {
        if (!active) return;
        if (!result.needsProfile) {
          setUser(result.user);
          router.replace(takeReturnTo());
          return;
        }
        setProfile(result.profile);
        setName(result.profile.name);
      })
      .catch((reason: unknown) => {
        if (active) setError(getApiError(reason));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => { active = false; };
  }, [authLoading, router, setUser]);

  function chooseAvatar(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0] ?? null;
    if (file && (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 5 * 1024 * 1024)) {
      setError("Choose a JPG, PNG, or WebP image no larger than 5 MB.");
      event.target.value = "";
      return;
    }
    if (previewUrl.current) URL.revokeObjectURL(previewUrl.current);
    previewUrl.current = file ? URL.createObjectURL(file) : "";
    setAvatarPreview(previewUrl.current);
    setAvatarFile(file);
    setError("");
  }

  async function completeProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!profile || !avatarFile || name.trim().length < 2 || !district || !upazila) {
      setError("Complete your name, location, and profile image.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      const avatarUrl = await services.uploadAvatar(avatarFile);
      const user: User = await services.completeGoogleProfile({
        name: name.trim(),
        bloodGroup,
        district,
        upazila,
        avatarUrl,
      });
      setUser(user);
      router.replace(takeReturnTo());
    } catch (reason) {
      setError(getApiError(reason));
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="grid min-h-screen place-items-center bg-[#fbf9f7] px-5 py-10">
      <section className="w-full max-w-2xl rounded-3xl border border-slate-200 bg-white p-7 shadow-sm md:p-9">
        <Link href="/" className="text-sm font-semibold text-rose-800">← LifeDrop home</Link>
        <p className="mt-8 text-sm font-semibold uppercase tracking-[0.16em] text-rose-800">Google sign-in</p>
        {loading ? (
          <p className="mt-4 text-sm text-slate-600">Verifying your Google account…</p>
        ) : profile ? (
          <>
            <h1 className="mt-2 text-3xl font-semibold">Complete your donor profile</h1>
            <p className="mt-2 text-sm text-slate-600">One more step is needed to create your LifeDrop donor account.</p>
            <form onSubmit={completeProfile} className="mt-7 grid gap-5 sm:grid-cols-2">
              <label className="grid gap-2 text-sm font-medium text-slate-700 sm:col-span-2">Profile image
                <span className="flex items-center gap-4 rounded-xl border border-dashed border-slate-300 p-4">
                  {avatarPreview ? <Image src={avatarPreview} alt="Selected profile preview" width={56} height={56} unoptimized className="h-14 w-14 rounded-full object-cover" /> : <ImagePlus className="h-8 w-8 text-slate-400" />}
                  <span className="text-xs font-normal text-slate-500">JPG, PNG or WebP, up to 5 MB</span>
                  <input type="file" accept="image/jpeg,image/png,image/webp" onChange={chooseAvatar} className="ml-auto max-w-44 text-xs" aria-label="Upload profile image" required />
                </span>
              </label>
              <label className="grid gap-2 text-sm font-medium text-slate-700">Full name
                <input className="form-input" value={name} onChange={(event) => setName(event.target.value)} minLength={2} maxLength={80} required />
              </label>
              <label className="grid gap-2 text-sm font-medium text-slate-700">Email (read only)
                <input className="form-input bg-slate-50" value={profile.email} readOnly />
              </label>
              <label className="grid gap-2 text-sm font-medium text-slate-700">Blood group
                <select className="form-input" value={bloodGroup} onChange={(event) => setBloodGroup(event.target.value as (typeof bloodGroups)[number])}>
                  {bloodGroups.map((group) => <option key={group}>{group}</option>)}
                </select>
              </label>
              <div className="hidden sm:block" />
              <LocationFields
                district={district}
                upazila={upazila}
                onDistrictChange={(value) => { setDistrict(value); setUpazila(""); }}
                onUpazilaChange={setUpazila}
              />
              {error && <p role="alert" className="rounded-xl bg-rose-50 p-3 text-sm text-rose-900 sm:col-span-2">{error}</p>}
              <Button disabled={saving} className="h-11 rounded-full bg-rose-800 text-white hover:bg-rose-900 sm:col-span-2">
                {saving ? "Creating donor account…" : "Complete donor profile"}
              </Button>
            </form>
          </>
        ) : (
          <>
            <h1 className="mt-2 text-3xl font-semibold">Google sign-in incomplete</h1>
            {error && <p role="alert" className="mt-4 rounded-xl bg-rose-50 p-3 text-sm text-rose-900">{error}</p>}
            <Link href="/login" className="mt-5 inline-block text-sm font-semibold text-rose-800">Return to sign in</Link>
          </>
        )}
      </section>
    </main>
  );
}
