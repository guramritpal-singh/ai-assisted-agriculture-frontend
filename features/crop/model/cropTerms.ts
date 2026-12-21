import type { Key } from '@/common/i18n/i18n';

/**
 * What day 0 means for each crop, and the choices offered when starting one. Paddy counts from transplanting, because
 * PAU times its fertiliser, weedkiller and water in days after transplanting; the nursery comes before day 0.
 * A crop not listed here is treated like wheat.
 */
type Terms = {
  dateLabel: Key; dateHint?: Key; startedOn: Key; correctDate: Key; methodLabel: Key; guideIntro: Key;
  methods: string[]; previousCrops: string[]; residue: string[];
};

const SOWN: Terms = {
  dateLabel: 'sowingDate', startedOn: 'sown', correctDate: 'changeSowing', methodLabel: 'sowingMethod', guideIntro: 'guideIntro',
  methods: ['Seed drill', 'Happy Seeder', 'Super Seeder', 'Smart Seeder', 'Zero till drill', 'Broadcast'],
  previousCrops: ['Paddy', 'Basmati', 'Cotton', 'Maize', 'Moong', 'Potato', 'Fallow'],
  residue: ['Mulched with Happy Seeder', 'Incorporated', 'Baled and removed', 'Chopped and spread', 'Burnt', 'No residue'],
};

const TERMS: Record<string, Terms> = {
  cotton: {
    ...SOWN,
    methods: ['Seed drill', 'Planter', 'By hand (dibbling)', 'On beds'],
    previousCrops: ['Wheat', 'Barley', 'Gram', 'Raya', 'Fallow'],
    residue: ['Wheat straw removed for fodder', 'Incorporated', 'Burnt', 'No residue'],
  },
  rice: {
    dateLabel: 'transplantDate', dateHint: 'transplantDateHint', startedOn: 'transplanted', correctDate: 'changeTransplant',
    methodLabel: 'transplantMethod', guideIntro: 'guideIntroTransplant',
    methods: ['By hand', 'Machine transplanter', 'On beds'],
    previousCrops: ['Wheat', 'Potato', 'Moong', 'Maize', 'Fallow'],
    residue: ['Wheat straw removed for fodder', 'Incorporated', 'Burnt', 'No residue'],
  },
};

export function termsFor(cropCode: string | undefined): Terms {
  return (cropCode && TERMS[cropCode]) || SOWN;
}
