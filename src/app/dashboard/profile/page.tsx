"use client";

import Image from "next/image";
import { useState, type ChangeEvent, type FormEvent } from "react";
import { ImagePlus, Pencil, Save } from "lucide-react";
import { useAuth } from "@/components/auth-provider";
import { LocationFields } from "@/components/location-fields";
import { ErrorNotice, PageHeading } from "@/components/dashboard-ui";
import { Button } from "@/components/ui/button";
import { getApiError, services } from "@/lib/api";
import { bloodGroups, type User } from "@/lib/types";

export default function ProfilePage() {
  const { user } = useAuth();
  return user ? <ProfileForm key={user.id} user={user} /> : null;
}

function ProfileForm({ user }: { user: User }) {
  const { setUser } = useAuth();
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(user.name);
  const [bloodGroup, setBloodGroup] = useState(user.bloodGroup);
  const [district, setDistrict] = useState(user.district);
  const [upazila, setUpazila] = useState(user.upazila);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [saving, setSaving] = useState(false);

  function startEditing() {
    setName(user.name);
    setBloodGroup(user.bloodGroup);
    setDistrict(user.district);
    setUpazila(user.upazila);
    setAvatarFile(null);
    setError("");
    setSuccess("");
    setEditing(true);
  }

  function selectAvatar(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0] ?? null;
    if (file && (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 5 * 1024 * 1024)) {
      setError("Choose a JPG, PNG, or WebP image no larger than 5 MB.");
      event.target.value = "";
      return;
    }
    setAvatarFile(file);
    setError("");
  }

  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (name.trim().length < 2 || !district || !upazila) {
      setError("Enter your name and choose a district and upazila.");
      return;
    }
    setSaving(true);
    setError("");
    setSuccess("");
    try {
      const avatarUrl = avatarFile ? await services.uploadAvatar(avatarFile) : user.avatarUrl;
      const updated = await services.updateProfile({ name: name.trim(), bloodGroup, district, upazila, avatarUrl });
      setUser(updated);
      setEditing(false);
      setSuccess("Your profile was updated.");
    } catch (reason) {
      setError(getApiError(reason));
    } finally {
      setSaving(false);
    }
  }

  return (
    <section>
      <PageHeading eyebrow="Account" title="Profile" description="Keep your contact and location details up to date." action={!editing ? <Button onClick={startEditing} className="rounded-full bg-rose-800 text-white hover:bg-rose-900"><Pencil className="mr-2 h-4 w-4" />Edit profile</Button> : undefined} />
      {error && <ErrorNotice>{error}</ErrorNotice>}
      {success && <p role="status" className="mb-5 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-900">{success}</p>}
      <form onSubmit={saveProfile} className="max-w-3xl rounded-2xl border border-slate-200 bg-white p-6">
        <div className="mb-6 flex items-center gap-4">
          {user.avatarUrl ? <Image src={user.avatarUrl} alt={`${user.name}'s profile`} width={64} height={64} unoptimized className="h-16 w-16 rounded-full object-cover" /> : <span className="grid h-16 w-16 place-items-center rounded-full bg-rose-100 text-xl font-semibold text-rose-900">{user.name.slice(0, 1).toUpperCase()}</span>}
          {editing && <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-rose-800"><ImagePlus className="h-4 w-4" />Change image<input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={selectAvatar} /></label>}
          {avatarFile && <span className="text-xs text-slate-500">{avatarFile.name}</span>}
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <label className="grid gap-2 text-sm font-medium text-slate-700">Name<input className="form-input disabled:bg-slate-50" disabled={!editing} value={name} onChange={(event) => setName(event.target.value)} required minLength={2} /></label>
          <label className="grid gap-2 text-sm font-medium text-slate-700">Email (read only)<input className="form-input bg-slate-50" value={user.email} readOnly /></label>
          <label className="grid gap-2 text-sm font-medium text-slate-700">Blood group<select className="form-input disabled:bg-slate-50" disabled={!editing} value={bloodGroup} onChange={(event) => setBloodGroup(event.target.value as typeof bloodGroup)}>{bloodGroups.map((group) => <option key={group}>{group}</option>)}</select></label>
          <div className="hidden sm:block" />
          <LocationFields district={district} upazila={upazila} onDistrictChange={(value) => { setDistrict(value); setUpazila(""); }} onUpazilaChange={setUpazila} districtId="profile-district" upazilaId="profile-upazila" disabled={!editing} />
        </div>
        {editing && <div className="mt-7 flex gap-3"><Button disabled={saving} type="submit" className="rounded-full bg-rose-800 text-white hover:bg-rose-900"><Save className="mr-2 h-4 w-4" />{saving ? "Saving…" : "Save changes"}</Button><Button type="button" variant="outline" className="rounded-full" onClick={() => { setEditing(false); setError(""); }}>Cancel</Button></div>}
      </form>
    </section>
  );
}
