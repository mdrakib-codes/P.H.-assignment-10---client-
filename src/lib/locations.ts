import data from "@/data/bangladesh-locations.json";

export const districts = data.districts;
export const districtNames = districts.map((district) => district.name);

export function upazilasFor(districtName: string): string[] {
  return districts.find((district) => district.name === districtName)?.upazilas ?? [];
}
