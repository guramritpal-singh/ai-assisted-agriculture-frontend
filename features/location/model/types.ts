export type Tehsil = { id: number; district: string; name: string; namePa: string | null };
export type Village = { id: number; tehsilId: number; name: string; namePa: string | null; pinCode: string | null };

/** One village with the tehsil and district above it. */
export type VillageDetail = {
  id: number; name: string; namePa: string | null; pinCode: string | null;
  tehsil: { id: number; name: string; namePa: string | null }; district: string;
};
