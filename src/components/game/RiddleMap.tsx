import { useEffect, useEffectEvent, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { createPortal } from 'react-dom';
import type { GeoJSONSource, Map as MapLibreMap } from 'maplibre-gl';
import { toRoman } from '../../lib/exports';
import { GlobeIcon } from '../icons/GlobeIcon';
import { RecenterIcon } from '../icons/RecenterIcon';
import { IconButton } from '../ui/IconButton';
import { Notice } from '../ui/Notice';
import { Tag } from '../ui/Tag';
import { riddleMapStyle, TRAIL_SOURCE, ZONE_SOURCE } from './riddleMapStyle';

type MapLibre = typeof import('maplibre-gl');

type Loaded = { maplibre: MapLibre; map: MapLibreMap };

type Point = { latitude: number; longitude: number };

/** A halte placed on the map, numbered by its order in the hunt. */
export type MapHalte = Point & { order: number };

/** The zone the API draws around the running halte: its point lies inside, away from the center. */
export type MapZone = { order: number; center: Point; radiusMeter: number };

const METERS_PER_DEGREE = 111_320;
/** The IUT, where the map opens before anything is placed on it. */
const CAMPUS: Point = { latitude: 49.2414, longitude: 4.0628 };

let library: Promise<MapLibre> | undefined;

/** MapLibre and its worker, loaded with the riddle screen only. */
function loadMapLibre(): Promise<MapLibre> {
  library ??= Promise.all([
    import('maplibre-gl'),
    import('maplibre-gl/dist/maplibre-gl-worker.mjs?url'),
    import('maplibre-gl/dist/maplibre-gl.css'),
  ]).then(([maplibre, { default: workerUrl }]) => {
    maplibre.setWorkerUrl(workerUrl);
    return maplibre;
  });
  library.catch(() => {
    library = undefined;
  });
  return library;
}

/** The point `meters` away from `origin`, `bearing` radians clockwise from the north. */
function moved(origin: Point, meters: number, bearing: number): Point {
  const latitudeRadians = (origin.latitude * Math.PI) / 180;
  return {
    latitude: origin.latitude + (meters * Math.cos(bearing)) / METERS_PER_DEGREE,
    longitude:
      origin.longitude +
      (meters * Math.sin(bearing)) / (METERS_PER_DEGREE * Math.cos(latitudeRadians)),
  };
}

function zoneOutline(center: Point, radiusMeter: number): [number, number][] {
  return Array.from({ length: 65 }, (_, index) => {
    const point = moved(center, radiusMeter, (index / 64) * 2 * Math.PI);
    return [point.longitude, point.latitude];
  });
}

/** Height of a halte pin above its point: the camera keeps it clear of the header. */
const PIN_HEIGHT = 44;

/** Room left around the points for the header, the buttons and the riddle panel. */
function cameraPadding(map: MapLibreMap) {
  const { clientWidth: width, clientHeight: height } = map.getContainer();
  if (window.matchMedia('(min-width: 64rem)').matches) {
    return { top: 140 + PIN_HEIGHT, right: 110, bottom: 80, left: Math.min(width * 0.45, 560) };
  }
  return { top: 150 + PIN_HEIGHT, right: 72, bottom: Math.round(height * 0.45), left: 40 };
}

function showAll({ maplibre, map }: Loaded, points: Point[], animate: boolean) {
  if (points.length === 0) {
    return;
  }
  const bounds = new maplibre.LngLatBounds();
  for (const { latitude, longitude } of points) {
    bounds.extend([longitude, latitude]);
  }
  map.fitBounds(bounds, {
    padding: cameraPadding(map),
    maxZoom: 17,
    duration: animate ? 600 : 0,
  });
}

type MapMarkerProps = Loaded & {
  at: Point;
  anchor?: 'center' | 'bottom';
  children: ReactNode;
};

/** React content pinned on the map: MapLibre moves the element, React fills it. */
function MapMarker({ maplibre, map, at, anchor = 'center', children }: MapMarkerProps) {
  const [element] = useState(() => document.createElement('div'));
  const { latitude, longitude } = at;

  useEffect(() => {
    const marker = new maplibre.Marker({ element, anchor })
      .setLngLat([longitude, latitude])
      .addTo(map);
    return () => {
      marker.remove();
    };
  }, [maplibre, map, element, anchor, latitude, longitude]);

  return createPortal(children, element);
}

function HaltePin({ order }: { order: number }) {
  return (
    <span className="relative block h-11 w-9">
      <svg viewBox="0 0 38 46" aria-hidden="true" className="absolute inset-0 size-full">
        <path
          d="M20 44c-1.6-5-12-14.2-12-23.4a12 12 0 0 1 24 0C32 29.8 21.6 39 20 44Z"
          className="fill-ink"
        />
        <path
          d="M18 42c-1.6-5-12-14.2-12-23.4a12 12 0 0 1 24 0C30 27.8 19.6 37 18 42Z"
          className="fill-gold stroke-ink"
          strokeWidth={3}
          strokeLinejoin="round"
        />
      </svg>
      <span className="absolute inset-x-0 top-2.5 pr-0.5 text-center font-display text-sm leading-none">
        {toRoman(order)}
      </span>
      <span className="sr-only">Halte {order} trouvée</span>
    </span>
  );
}

function PlayerDot() {
  return (
    <span className="relative grid size-14 place-items-center">
      <span aria-hidden="true" className="absolute inset-0 animate-ripple rounded-full bg-sea/30" />
      <span
        aria-hidden="true"
        className="absolute inset-0 animate-ripple rounded-full bg-sea/30"
        style={{ animationDelay: '0.9s' }}
      />
      <span className="relative size-5 rounded-full border-3 border-paper bg-sea shadow-sticker-xs" />
      <span className="sr-only">Tu es ici</span>
    </span>
  );
}

type RiddleMapProps = {
  /** The zone of the halte being played, as the API sends it: its point never reaches the app. */
  current: MapZone | null;
  /** The haltes already found, drawn as gold numbered pins. */
  found: MapHalte[];
};

/**
 * The real map of the riddle screen, on OpenStreetMap: where the player is,
 * the haltes they found and a zone around the running halte. Its buttons
 * recenter and zoom; the map falls back to the paper when it cannot load.
 *
 * @example
 * <RiddleMap current={{ order: 4, center, radiusMeter: 80 }} found={foundHaltes} />
 */
export function RiddleMap({ current, found }: RiddleMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const movedByPlayerRef = useRef(false);
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const [failed, setFailed] = useState(false);
  const [position, setPosition] = useState<Point | null>(null);
  const [positionBlocked, setPositionBlocked] = useState(false);

  const zoneTop = current ? moved(current.center, current.radiusMeter, 0) : null;
  const trail = JSON.stringify(
    [...found]
      .sort((a, b) => a.order - b.order)
      .map(({ latitude, longitude }) => [longitude, latitude])
      .concat(position ? [[position.longitude, position.latitude]] : []),
  );

  function pointsToShow(): Point[] {
    const points: Point[] = [...found];
    if (current) {
      points.push(
        ...[0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2].map((bearing) =>
          moved(current.center, current.radiusMeter, bearing),
        ),
      );
    }
    if (position) {
      points.push(position);
    }
    return points;
  }

  useEffect(() => {
    const container = containerRef.current;
    if (!container) {
      return;
    }
    let cancelled = false;
    let created: MapLibreMap | undefined;

    loadMapLibre()
      .then((maplibre) => {
        if (cancelled) {
          return;
        }
        const map = new maplibre.Map({
          container,
          style: riddleMapStyle(),
          center: [CAMPUS.longitude, CAMPUS.latitude],
          zoom: 16,
          minZoom: 11,
          maxZoom: 19,
          attributionControl: false,
          dragRotate: false,
          pitchWithRotate: false,
          touchPitch: false,
        });
        created = map;
        map.touchZoomRotate.disableRotation();
        map.getCanvas().setAttribute('aria-label', 'Carte réelle autour de toi');
        map.on('dragstart', () => {
          movedByPlayerRef.current = true;
        });
        map.once('style.load', () => {
          if (!cancelled) {
            setLoaded({ maplibre, map });
          }
        });
      })
      .catch(() => {
        if (!cancelled) {
          setFailed(true);
        }
      });

    return () => {
      cancelled = true;
      created?.remove();
    };
  }, []);

  useEffect(() => {
    if (!('geolocation' in navigator)) {
      return;
    }
    const watch = navigator.geolocation.watchPosition(
      ({ coords }) => {
        setPosition({ latitude: coords.latitude, longitude: coords.longitude });
        setPositionBlocked(false);
      },
      (error) => {
        if (error.code === error.PERMISSION_DENIED) {
          setPositionBlocked(true);
        }
      },
      { enableHighAccuracy: true, maximumAge: 10_000, timeout: 30_000 },
    );
    return () => navigator.geolocation.clearWatch(watch);
  }, []);

  const zoneLatitude = current?.center.latitude;
  const zoneLongitude = current?.center.longitude;
  const zoneRadius = current?.radiusMeter;
  useEffect(() => {
    const source = loaded?.map.getSource<GeoJSONSource>(ZONE_SOURCE);
    source?.setData({
      type: 'FeatureCollection',
      features:
        zoneLatitude === undefined || zoneLongitude === undefined || zoneRadius === undefined
          ? []
          : [
              {
                type: 'Feature',
                properties: {},
                geometry: {
                  type: 'Polygon',
                  coordinates: [
                    zoneOutline({ latitude: zoneLatitude, longitude: zoneLongitude }, zoneRadius),
                  ],
                },
              },
            ],
    });
  }, [loaded, zoneLatitude, zoneLongitude, zoneRadius]);

  useEffect(() => {
    const coordinates = JSON.parse(trail) as [number, number][];
    loaded?.map.getSource<GeoJSONSource>(TRAIL_SOURCE)?.setData({
      type: 'FeatureCollection',
      features:
        coordinates.length < 2
          ? []
          : [{ type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates } }],
    });
  }, [loaded, trail]);

  const frame = useEffectEvent((animate: boolean) => {
    if (loaded && !movedByPlayerRef.current) {
      showAll(loaded, pointsToShow(), animate);
    }
  });

  const hasPosition = position !== null;
  useEffect(() => {
    frame(hasPosition);
  }, [loaded, hasPosition]);

  function recenter() {
    if (!loaded) {
      return;
    }
    if (position) {
      loaded.map.easeTo({
        center: [position.longitude, position.latitude],
        zoom: Math.max(loaded.map.getZoom(), 17),
        padding: cameraPadding(loaded.map),
      });
      return;
    }
    showAll(loaded, pointsToShow(), true);
  }

  return (
    <div className="absolute inset-0">
      <div ref={containerRef} className="size-full" />

      {failed && (
        <p className="absolute inset-x-0 top-1/3 px-4 text-center font-hand text-2xl text-ink-soft lg:left-1/3">
          la carte réelle n’a pas pu s’afficher
        </p>
      )}

      {loaded &&
        found.map((halte) => (
          <MapMarker key={halte.order} {...loaded} at={halte} anchor="bottom">
            <HaltePin order={halte.order} />
          </MapMarker>
        ))}
      {loaded && current && zoneTop && (
        <>
          <MapMarker {...loaded} at={current.center}>
            <span aria-hidden="true" className="font-display text-3xl text-burgundy">
              ?
            </span>
          </MapMarker>
          <MapMarker {...loaded} at={zoneTop} anchor="bottom">
            <span className="block pb-1 font-hand text-2xl whitespace-nowrap text-paper [-webkit-text-stroke:4px_var(--color-ink)] [paint-order:stroke_fill]">
              la halte {toRoman(current.order)} est par ici…
            </span>
          </MapMarker>
        </>
      )}
      {loaded && position && (
        <MapMarker {...loaded} at={position}>
          <PlayerDot />
        </MapMarker>
      )}

      <div className="absolute top-[calc(env(safe-area-inset-top)+6.5rem)] right-4 z-10 flex flex-col gap-3 md:top-32 md:right-8 lg:top-10 lg:right-10">
        <IconButton
          aria-label={position ? 'Recentrer sur ma position' : 'Recentrer la carte'}
          onClick={recenter}
        >
          <RecenterIcon className="size-6" />
        </IconButton>
        <IconButton aria-label="Zoomer" onClick={() => loaded?.map.zoomIn()}>
          <span aria-hidden="true" className="text-2xl leading-none font-bold">
            +
          </span>
        </IconButton>
        <IconButton aria-label="Dézoomer" onClick={() => loaded?.map.zoomOut()}>
          <span aria-hidden="true" className="text-2xl leading-none font-bold">
            −
          </span>
        </IconButton>
      </div>

      <div className="absolute top-[calc(env(safe-area-inset-top)+6.5rem)] right-20 left-4 z-10 flex flex-col items-start gap-2 md:top-32 md:right-24 md:left-8 lg:top-auto lg:right-28 lg:bottom-10 lg:left-auto lg:w-96 lg:flex-col-reverse lg:items-end">
        <Tag>
          <GlobeIcon className="size-3.5" />
          carte réelle ·{' '}
          <a
            href="https://www.openstreetmap.org/copyright"
            target="_blank"
            rel="noreferrer"
            className="underline underline-offset-2"
          >
            © OpenStreetMap
          </a>
        </Tag>
        {positionBlocked && (
          <Notice variant="info" role="status" className="text-sm">
            Ta position est bloquée : autorise la localisation pour ce site dans les réglages du
            navigateur (le cadenas près de l’adresse) pour te voir sur la carte.
          </Notice>
        )}
      </div>
    </div>
  );
}
