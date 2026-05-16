export type AnimalCategory = "mammal" | "bird" | "reptile-amphibian" | "marine";

export type Animal = {
  id: string;
  name: string;
  category: AnimalCategory;
  image: {
    src: string;
    alt: string;
    credit: string;
    sourceUrl: string;
  };
  summary: string;
  facts: string[];
  habitat: string;
  hotspots: Hotspot[];
};

export type Hotspot = {
  id: string;
  name: string;
  region: string;
  coordinates: [number, number];
  bestTime?: string;
  note: string;
  sourceUrl: string;
};
