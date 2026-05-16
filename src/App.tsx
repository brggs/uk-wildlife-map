import { useEffect, useMemo, useState } from "react";
import L from "leaflet";
import { MapContainer, Marker, Popup, TileLayer, useMap, ZoomControl } from "react-leaflet";
import {
  Binoculars,
  Bird,
  Fish,
  Info,
  MapPin,
  PawPrint,
  Sprout,
  X,
} from "lucide-react";
import { wildlife } from "./wildlife";
import type { Animal, AnimalCategory, Hotspot } from "./types";

type SelectedHotspot = {
  animal: Animal;
  hotspot: Hotspot;
};

const categoryLabels: Record<AnimalCategory | "all", string> = {
  all: "All",
  mammal: "Mammals",
  bird: "Birds",
  "reptile-amphibian": "Reptiles",
  marine: "Marine",
};

const categoryIcons: Record<AnimalCategory | "all", typeof PawPrint> = {
  all: PawPrint,
  mammal: PawPrint,
  bird: Bird,
  "reptile-amphibian": Sprout,
  marine: Fish,
};

const categoryMarkerClass: Record<AnimalCategory, string> = {
  mammal: "marker-mammal",
  bird: "marker-bird",
  "reptile-amphibian": "marker-reptile-amphibian",
  marine: "marker-marine",
};

const markerIcons: Record<AnimalCategory, L.DivIcon> = {
  mammal: createMarkerIcon("mammal"),
  bird: createMarkerIcon("bird"),
  "reptile-amphibian": createMarkerIcon("reptile-amphibian"),
  marine: createMarkerIcon("marine"),
};

function createMarkerIcon(category: AnimalCategory) {
  return L.divIcon({
    className: `wildlife-marker ${categoryMarkerClass[category]}`,
    html: '<span aria-hidden="true"></span>',
    iconSize: [28, 28],
    iconAnchor: [14, 28],
    popupAnchor: [0, -24],
  });
}

const allMarkerIcon = L.divIcon({
  className: "wildlife-marker",
  html: '<span aria-hidden="true"></span>',
  iconSize: [28, 28],
  iconAnchor: [14, 28],
  popupAnchor: [0, -24],
});

function App() {
  const [selectedCategory, setSelectedCategory] = useState<AnimalCategory | "all">("all");
  const [selectedHotspot, setSelectedHotspot] = useState<SelectedHotspot>(() => ({
    animal: wildlife[0],
    hotspot: wildlife[0].hotspots[0],
  }));
  const [focusedAnimalId, setFocusedAnimalId] = useState<string | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(true);

  const categoryAnimals = useMemo(
    () =>
      selectedCategory === "all"
        ? wildlife
        : wildlife.filter((animal) => animal.category === selectedCategory),
    [selectedCategory],
  );

  const visibleAnimals = useMemo(
    () =>
      focusedAnimalId
        ? categoryAnimals.filter((animal) => animal.id === focusedAnimalId)
        : categoryAnimals,
    [categoryAnimals, focusedAnimalId],
  );

  const totalHotspots = wildlife.reduce((count, animal) => count + animal.hotspots.length, 0);

  const handleCategoryChange = (category: AnimalCategory | "all") => {
    setSelectedCategory(category);
    setFocusedAnimalId(null);
    const nextAnimal =
      category === "all" ? wildlife[0] : wildlife.find((animal) => animal.category === category) ?? wildlife[0];
    setSelectedHotspot({ animal: nextAnimal, hotspot: nextAnimal.hotspots[0] });
    setIsDetailOpen(true);
  };

  const handleAnimalFocus = (animal: Animal) => {
    setFocusedAnimalId((currentId) => (currentId === animal.id ? null : animal.id));
    setSelectedHotspot({ animal, hotspot: animal.hotspots[0] });
    setIsDetailOpen(true);
  };

  const handleHotspotSelect = (animal: Animal, hotspot: Hotspot) => {
    setSelectedHotspot({ animal, hotspot });
    setIsDetailOpen(true);
  };

  return (
    <main className="app-shell">
      <section className="map-stage" aria-label="Interactive UK wildlife hotspot map">
        <MapContainer
          center={[54.7, -3.1]}
          zoom={5.6}
          minZoom={5}
          maxZoom={12}
          scrollWheelZoom
          zoomControl={false}
          className="uk-map"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <MapResizeHandler />
          <ZoomControl position="bottomleft" />
          {visibleAnimals.flatMap((animal) =>
            animal.hotspots.map((hotspot) => (
              <Marker
                key={`${animal.id}-${hotspot.id}`}
                position={hotspot.coordinates}
                icon={markerIcons[animal.category] ?? allMarkerIcon}
                eventHandlers={{
                  click: () => handleHotspotSelect(animal, hotspot),
                }}
              >
                <Popup>
                  <button
                    className="popup-button"
                    type="button"
                    onClick={() => handleHotspotSelect(animal, hotspot)}
                  >
                    <strong>{animal.name}</strong>
                    <span>{hotspot.name}</span>
                  </button>
                </Popup>
              </Marker>
            )),
          )}
        </MapContainer>
      </section>

      <section className="control-panel" aria-label="Wildlife filters and map summary">
        <div>
          <p className="eyebrow">UK wildlife hotspots</p>
          <h1>Find wild animals across the UK</h1>
          <p className="intro">
            Explore family-friendly places where these animals are often seen. Markers show
            known hotspots, not guaranteed sightings.
          </p>
        </div>

        <div className="stats-row" aria-label="Map totals">
          <span>
            <strong>{wildlife.length}</strong> animals
          </span>
          <span>
            <strong>{totalHotspots}</strong> hotspots
          </span>
        </div>

        <div className="filter-group" aria-label="Filter animals by category">
          {(Object.keys(categoryLabels) as Array<AnimalCategory | "all">).map((category) => {
            const Icon = categoryIcons[category];
            const isActive = selectedCategory === category;

            return (
              <button
                key={category}
                className={isActive ? "filter-pill active" : "filter-pill"}
                type="button"
                aria-pressed={isActive}
                onClick={() => handleCategoryChange(category)}
              >
                <Icon size={17} aria-hidden="true" />
                {category !== "all" ? (
                  <span className={`filter-swatch ${categoryMarkerClass[category]}`} aria-hidden="true" />
                ) : null}
                <span>{categoryLabels[category]}</span>
              </button>
            );
          })}
        </div>

        <div className="visible-list" aria-label="Visible animals">
          {categoryAnimals.map((animal) => (
            <button
              key={animal.id}
              type="button"
              className={focusedAnimalId === animal.id ? "animal-chip selected" : "animal-chip"}
              aria-pressed={focusedAnimalId === animal.id}
              onClick={() => handleAnimalFocus(animal)}
            >
              {animal.name}
            </button>
          ))}
        </div>
      </section>

      {isDetailOpen ? (
        <AnimalDetail
          animal={selectedHotspot.animal}
          hotspot={selectedHotspot.hotspot}
          onClose={() => setIsDetailOpen(false)}
        />
      ) : null}

      <div className="made-by" aria-label="Creator credit">
        Made by Ellie
      </div>
    </main>
  );
}

function MapResizeHandler() {
  const map = useMap();

  useEffect(() => {
    const container = map.getContainer();
    const resizeObserver = new ResizeObserver(() => {
      map.invalidateSize();
    });

    resizeObserver.observe(container);
    window.setTimeout(() => map.invalidateSize(), 0);

    return () => resizeObserver.disconnect();
  }, [map]);

  return null;
}

function AnimalDetail({
  animal,
  hotspot,
  onClose,
}: {
  animal: Animal;
  hotspot: Hotspot;
  onClose: () => void;
}) {
  return (
    <aside className="detail-panel" aria-label={`${animal.name} facts`}>
      <div className="detail-media">
        <img src={animal.image.src} alt={animal.image.alt} />
        <a href={animal.image.sourceUrl} target="_blank" rel="noreferrer">
          {animal.image.credit}
        </a>
      </div>

      <div className="detail-content">
        <div className="detail-heading">
          <div>
            <p className="eyebrow">{categoryLabels[animal.category]}</p>
            <h2>{animal.name}</h2>
          </div>
          <button className="icon-button" type="button" onClick={onClose} aria-label="Close animal details">
            <X size={19} aria-hidden="true" />
          </button>
        </div>

        <p className="summary">{animal.summary}</p>

        <div className="hotspot-card">
          <div className="hotspot-title">
            <MapPin size={18} aria-hidden="true" />
            <div>
              <strong>{hotspot.name}</strong>
              <span>{hotspot.region}</span>
            </div>
          </div>
          <p>{hotspot.note}</p>
          {hotspot.bestTime ? (
            <p className="best-time">
              <Binoculars size={16} aria-hidden="true" />
              {hotspot.bestTime}
            </p>
          ) : null}
          <a href={hotspot.sourceUrl} target="_blank" rel="noreferrer">
            Hotspot source
          </a>
        </div>

        <section>
          <h3>
            <Info size={18} aria-hidden="true" />
            Quick facts
          </h3>
          <ul className="fact-list">
            {animal.facts.map((fact) => (
              <li key={fact}>{fact}</li>
            ))}
          </ul>
        </section>

        <section>
          <h3>Habitat</h3>
          <p>{animal.habitat}</p>
        </section>
      </div>
    </aside>
  );
}

export default App;
