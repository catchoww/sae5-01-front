import type { ExpressionSpecification, LayerSpecification, StyleSpecification } from 'maplibre-gl';

const OPENFREEMAP = 'https://tiles.openfreemap.org';

/** GeoJSON sources the riddle screen fills: the zone of the running halte, the trail of the found ones. */
export const ZONE_SOURCE = 'zone';
export const TRAIL_SOURCE = 'trail';

function paletteColor(name: string): string {
  return getComputedStyle(document.documentElement).getPropertyValue(`--color-${name}`).trim();
}

function byClass(...classes: string[]): ExpressionSpecification {
  return [
    'all',
    ['match', ['get', 'class'], classes, true, false],
    ['match', ['get', 'brunnel'], ['tunnel'], false, true],
  ];
}

function widthByZoom(at14: number, at19: number): ExpressionSpecification {
  return ['interpolate', ['exponential', 1.4], ['zoom'], 12, at14 / 4, 14, at14, 19, at19];
}

const frenchName: ExpressionSpecification = ['coalesce', ['get', 'name:fr'], ['get', 'name']];

/**
 * The real map in the palette, on the OpenFreeMap vector tiles: OpenStreetMap
 * data, free and without a key. Water in sea blues, land in parchment, roads
 * in paper with a light ink outline, labels in ink, no point of interest.
 */
export function riddleMapStyle(): StyleSpecification {
  const ink = paletteColor('ink');
  const paper = paletteColor('paper');
  const sand = paletteColor('sand');
  const gold = paletteColor('gold');
  const parchment = paletteColor('parchment');
  const foam = paletteColor('foam');
  const sea = paletteColor('sea');
  const verdigris = paletteColor('verdigris');
  const vermilion = paletteColor('vermilion');

  const roads: { id: string; classes: string[]; color: string; at14: number; at19: number }[] = [
    { id: 'service', classes: ['service', 'track'], color: paper, at14: 1.5, at19: 9 },
    { id: 'minor', classes: ['minor'], color: paper, at14: 3, at19: 18 },
    { id: 'secondary', classes: ['secondary', 'tertiary'], color: sand, at14: 5, at19: 24 },
    { id: 'primary', classes: ['primary', 'trunk', 'motorway'], color: sand, at14: 7, at19: 30 },
  ];

  const layers: LayerSpecification[] = [
    { id: 'land', type: 'background', paint: { 'background-color': parchment } },
    {
      id: 'green',
      type: 'fill',
      source: 'openmaptiles',
      'source-layer': 'landcover',
      filter: ['match', ['get', 'class'], ['grass', 'wood', 'farmland'], true, false],
      paint: { 'fill-color': verdigris, 'fill-opacity': 0.16 },
    },
    {
      id: 'park',
      type: 'fill',
      source: 'openmaptiles',
      'source-layer': 'park',
      paint: { 'fill-color': verdigris, 'fill-opacity': 0.16 },
    },
    {
      id: 'water',
      type: 'fill',
      source: 'openmaptiles',
      'source-layer': 'water',
      filter: ['!=', ['get', 'brunnel'], 'tunnel'],
      paint: { 'fill-color': foam, 'fill-outline-color': sea },
    },
    {
      id: 'river',
      type: 'line',
      source: 'openmaptiles',
      'source-layer': 'waterway',
      filter: byClass('river', 'canal', 'stream'),
      layout: { 'line-cap': 'round' },
      paint: { 'line-color': foam, 'line-width': widthByZoom(3, 14) },
    },
    {
      id: 'building',
      type: 'fill',
      source: 'openmaptiles',
      'source-layer': 'building',
      minzoom: 14,
      paint: { 'fill-color': ink, 'fill-opacity': 0.07 },
    },
    {
      id: 'path',
      type: 'line',
      source: 'openmaptiles',
      'source-layer': 'transportation',
      minzoom: 15,
      filter: byClass('path', 'pedestrian'),
      paint: { 'line-color': paper, 'line-width': 1.5, 'line-dasharray': [2, 1.5] },
    },
    ...roads.map(({ id, classes, at14, at19 }): LayerSpecification => ({
      id: `${id}-outline`,
      type: 'line',
      source: 'openmaptiles',
      'source-layer': 'transportation',
      filter: byClass(...classes),
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: {
        'line-color': ink,
        'line-opacity': 0.22,
        'line-width': widthByZoom(at14 + 1.5, at19 + 3),
      },
    })),
    ...roads.map(({ id, classes, color, at14, at19 }): LayerSpecification => ({
      id,
      type: 'line',
      source: 'openmaptiles',
      'source-layer': 'transportation',
      filter: byClass(...classes),
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: { 'line-color': color, 'line-width': widthByZoom(at14, at19) },
    })),
    {
      id: 'major-tint',
      type: 'line',
      source: 'openmaptiles',
      'source-layer': 'transportation',
      filter: byClass('primary', 'trunk', 'motorway'),
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: { 'line-color': gold, 'line-opacity': 0.3, 'line-width': widthByZoom(7, 30) },
    },
    {
      id: 'zone-fill',
      type: 'fill',
      source: ZONE_SOURCE,
      paint: { 'fill-color': vermilion, 'fill-opacity': 0.14 },
    },
    {
      id: 'zone-edge',
      type: 'line',
      source: ZONE_SOURCE,
      paint: { 'line-color': vermilion, 'line-width': 2.5, 'line-dasharray': [2.5, 1.5] },
    },
    {
      id: 'trail',
      type: 'line',
      source: TRAIL_SOURCE,
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: {
        'line-color': ink,
        'line-opacity': 0.75,
        'line-width': 2.5,
        'line-dasharray': [0.2, 2],
      },
    },
    {
      id: 'water-name',
      type: 'symbol',
      source: 'openmaptiles',
      'source-layer': 'water_name',
      layout: {
        'symbol-placement': 'line',
        'text-field': frenchName,
        'text-font': ['Noto Sans Bold'],
        'text-size': 11,
        'text-letter-spacing': 0.12,
        'text-transform': 'uppercase',
      },
      paint: { 'text-color': sea, 'text-halo-color': paper, 'text-halo-width': 1.2 },
    },
    {
      id: 'road-name',
      type: 'symbol',
      source: 'openmaptiles',
      'source-layer': 'transportation_name',
      minzoom: 15,
      filter: [
        'match',
        ['get', 'class'],
        ['minor', 'secondary', 'tertiary', 'primary', 'trunk'],
        true,
        false,
      ],
      layout: {
        'symbol-placement': 'line',
        'text-field': frenchName,
        'text-font': ['Noto Sans Bold'],
        'text-size': 10,
        'text-letter-spacing': 0.1,
        'text-transform': 'uppercase',
      },
      paint: { 'text-color': ink, 'text-halo-color': paper, 'text-halo-width': 1.2 },
    },
    {
      id: 'place-name',
      type: 'symbol',
      source: 'openmaptiles',
      'source-layer': 'place',
      filter: [
        'match',
        ['get', 'class'],
        ['suburb', 'quarter', 'neighbourhood', 'village', 'town', 'city'],
        true,
        false,
      ],
      layout: {
        'text-field': frenchName,
        'text-font': ['Noto Sans Bold'],
        'text-size': 12,
        'text-letter-spacing': 0.14,
        'text-transform': 'uppercase',
      },
      paint: {
        'text-color': ink,
        'text-opacity': 0.6,
        'text-halo-color': paper,
        'text-halo-width': 1.2,
      },
    },
  ];

  return {
    version: 8,
    glyphs: `${OPENFREEMAP}/fonts/{fontstack}/{range}.pbf`,
    sources: {
      openmaptiles: { type: 'vector', url: `${OPENFREEMAP}/planet` },
      [ZONE_SOURCE]: { type: 'geojson', data: { type: 'FeatureCollection', features: [] } },
      [TRAIL_SOURCE]: { type: 'geojson', data: { type: 'FeatureCollection', features: [] } },
    },
    layers,
  };
}
