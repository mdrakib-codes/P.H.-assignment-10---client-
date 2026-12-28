import { districtNames, upazilasFor } from "@/lib/locations";

interface LocationFieldsProps {
  district: string;
  upazila: string;
  onDistrictChange: (value: string) => void;
  onUpazilaChange: (value: string) => void;
  districtId?: string;
  upazilaId?: string;
  disabled?: boolean;
}

export function LocationFields({
  district,
  upazila,
  onDistrictChange,
  onUpazilaChange,
  districtId = "district",
  upazilaId = "upazila",
  disabled = false,
}: LocationFieldsProps) {
  const selectClass = "form-input";
  return (
    <>
      <label htmlFor={districtId} className="grid gap-2 text-sm font-medium text-slate-700">
        District
        <select id={districtId} className={selectClass} value={district} onChange={(event) => onDistrictChange(event.target.value)} disabled={disabled} required>
          <option value="">Select district</option>
          {districtNames.map((name) => <option key={name} value={name}>{name}</option>)}
        </select>
      </label>
      <label htmlFor={upazilaId} className="grid gap-2 text-sm font-medium text-slate-700">
        Upazila
        <select id={upazilaId} className={selectClass} value={upazila} onChange={(event) => onUpazilaChange(event.target.value)} disabled={disabled || !district} required>
          <option value="">Select upazila</option>
          {upazilasFor(district).map((name) => <option key={name} value={name}>{name}</option>)}
        </select>
      </label>
    </>
  );
}
