"use client";

import { useState, type FormEvent } from "react";
import Image from "next/image";
import { MapPin, Search as SearchIcon } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { LocationFields } from "@/components/location-fields";
import { Button } from "@/components/ui/button";
import { api, getApiError } from "@/lib/api";
import { bloodGroups, type Donor } from "@/lib/types";

export default function SearchPage() {
  const [bloodGroup, setBloodGroup] = useState("");
  const [district, setDistrict] = useState("");
  const [upazila, setUpazila] = useState("");
  const [donors, setDonors] = useState<Donor[]>([]);
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function search(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!bloodGroup || !district || !upazila) {
      setError("Choose a blood group, district, and upazila before searching.");
      setSubmitted(false);
      return;
    }
    setSubmitted(true);
    setLoading(true);
    setError("");
    try {
      const { data } = await api.get<{ donors: Donor[] }>("/donors/search", { params: { bloodGroup, district, upazila } });
      setDonors(data.donors);
    } catch (reason) {
      setDonors([]);
      setError(getApiError(reason));
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#fbf9f7]">
      <SiteHeader />
      <section className="mx-auto max-w-7xl px-5 py-12 md:px-10">
        <p className="text-sm font-semibold uppercase tracking-[0.16em] text-rose-800">Find your match</p>
        <h1 className="mt-2 text-4xl font-semibold tracking-tight">Search blood donors</h1>
        <p className="mt-3 max-w-2xl text-slate-600">Select a blood group and location. Donor results appear only after you submit a complete search.</p>
        <form onSubmit={search} className="mt-8 grid gap-4 rounded-2xl border border-slate-200 bg-white p-5 md:grid-cols-[1fr_1fr_1fr_auto] md:items-end">
          <label className="grid gap-2 text-sm font-medium text-slate-700">Blood group
            <select className="form-input" required value={bloodGroup} onChange={(event) => setBloodGroup(event.target.value)}>
              <option value="">Select blood group</option>{bloodGroups.map((group) => <option key={group}>{group}</option>)}
            </select>
          </label>
          <LocationFields district={district} upazila={upazila} onDistrictChange={(value) => { setDistrict(value); setUpazila(""); }} onUpazilaChange={setUpazila} districtId="search-district" upazilaId="search-upazila" />
          <Button type="submit" disabled={loading} className="h-11 rounded-xl bg-rose-800 px-5 text-white hover:bg-rose-900"><SearchIcon className="mr-2 h-4 w-4" />{loading ? "Searching…" : "Search donors"}</Button>
        </form>
        {error && <p role="alert" className="mt-5 rounded-xl bg-rose-50 p-4 text-sm text-rose-900">{error}</p>}
        {!submitted && <div className="mt-8 flex min-h-40 flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center"><MapPin className="h-6 w-6 text-rose-800" /><p className="mt-3 font-medium">Start with your location</p><p className="mt-1 text-sm text-slate-600">Matching donors will appear here after you search.</p></div>}
        {submitted && loading && <p className="mt-8 text-sm text-slate-500">Finding donors in {upazila}, {district}…</p>}
        {submitted && !loading && !error && donors.length === 0 && <p className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-slate-600">No active donors match these filters right now.</p>}
        {submitted && !loading && donors.length > 0 && <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {donors.map((donor) => <article key={donor.id} className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex items-center gap-4">{donor.avatarUrl ? <Image src={donor.avatarUrl} alt="" width={48} height={48} unoptimized className="h-12 w-12 rounded-full object-cover" /> : <span className="grid h-12 w-12 place-items-center rounded-full bg-rose-100 font-semibold text-rose-900">{donor.name.slice(0, 1).toUpperCase()}</span>}
              <div><h2 className="font-semibold">{donor.name}</h2><p className="text-sm text-slate-600">{donor.district}, {donor.upazila}</p></div>
            </div>
            <p className="mt-5 inline-flex rounded-full bg-rose-100 px-3 py-1 text-sm font-bold text-rose-900">{donor.bloodGroup}</p>
          </article>)}
        </div>}
      </section>
      <SiteFooter />
    </main>
  );
}
