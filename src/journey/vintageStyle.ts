// A hand-rolled antique-atlas style for OpenFreeMap vector tiles (OpenMapTiles schema).
// Parchment land, grey-green seas with an engraved coastline, sepia roads, serif lettering.
import type { StyleSpecification, LayerSpecification, ExpressionSpecification, SkySpecification } from 'maplibre-gl'
import type { Lang } from '../types'

export const MAP_COLORS = {
  paper: '#ecdcb9',
  paperDeep: '#e2cfa5',
  sea: '#b7c7bb',
  seaDeep: '#9fb4a8',
  coast: '#5d7268',
  river: '#8fa79b',
  wood: '#c9c794',
  ink: '#3a2a1c',
  inkSoft: '#6b5540',
  road: '#9a7a52',
  roadMajor: '#7d5d3a',
  rail: '#4c3a2b',
  border: '#7b4f3a',
  borderWash: '#c98a63',
  seaInk: '#4f6b68',
  wax: '#8c1f1f',
  halo: 'rgba(240,226,196,0.92)',
}
const C = MAP_COLORS

// Glyph stacks that really exist on the OpenFreeMap glyph server (checked: Noto Sans Regular / Italic / Bold).
// `font-faces` (MapLibre GL JS 6) overlays them with the app's own antique serif faces for Latin text;
// if those files fail to load, or for other scripts, the Noto glyphs are used.
const REGULAR = ['Noto Sans Regular']
const ITALIC = ['Noto Sans Italic']
const CAPS = ['Noto Sans Bold']

const LATIN = ['U+0000-00FF', 'U+0131', 'U+0152-0153', 'U+02C6', 'U+02DA', 'U+02DC', 'U+2013-2014', 'U+2018-201A', 'U+201C-201E', 'U+2026']
const LATIN_EXT = ['U+0100-02AF', 'U+1E00-1EFF']
const GS = 'https://fonts.gstatic.com/s/'
const FONT_FACES = {
  'Noto Sans Regular': [
    { url: GS + 'imfellenglish/v14/Ktk1ALSLW8zDe0rthJysWrnLsAzHEKOY.woff2', 'unicode-range': LATIN },
    { url: GS + 'ebgaramond/v33/SlGUmQSNjdsmc35JDF1K5GR7SDktYw.woff2', 'unicode-range': LATIN_EXT },
  ],
  'Noto Sans Italic': [
    { url: GS + 'imfellenglish/v14/Ktk3ALSLW8zDe0rthJysWrnLsAzHFZOafYs.woff2', 'unicode-range': LATIN },
    { url: GS + 'ebgaramond/v33/SlGFmQSNjdsmc35JDF1K5GRwUjcdlttVFm-rI7e8QL9zU6ingQ.woff2', 'unicode-range': LATIN_EXT },
  ],
  'Noto Sans Bold': [
    { url: GS + 'imfellenglishsc/v16/a8IENpD3CDX-4zrWfr1VY879qFF05pZ7PIIP.woff2', 'unicode-range': LATIN },
    { url: GS + 'ebgaramond/v33/SlGUmQSNjdsmc35JDF1K5GR7SDktYw.woff2', 'unicode-range': LATIN_EXT },
  ],
}

const isLine: ExpressionSpecification = ['match', ['geometry-type'], ['LineString', 'MultiLineString'], true, false]
const isPoly: ExpressionSpecification = ['match', ['geometry-type'], ['Polygon', 'MultiPolygon'], true, false]
const cls = (...c: string[]): ExpressionSpecification => ['match', ['get', 'class'], c, true, false]
const notTunnel: ExpressionSpecification = ['!=', ['get', 'brunnel'], 'tunnel']

export function vintageStyle(lang: Lang): StyleSpecification {
  const name: ExpressionSpecification = ['coalesce', ['get', `name:${lang}`], ['get', 'name:latin'], ['get', 'name']]
  const src = 'omt'
  const line = (id: string, layer: string, filter: ExpressionSpecification, paint: Record<string, unknown>, extra: Record<string, unknown> = {}): LayerSpecification =>
    ({ id, type: 'line', source: src, 'source-layer': layer, filter, layout: { 'line-cap': 'round', 'line-join': 'round' }, paint, ...extra }) as LayerSpecification
  const label = (id: string, layer: string, filter: ExpressionSpecification, layout: Record<string, unknown>, paint: Record<string, unknown>, extra: Record<string, unknown> = {}): LayerSpecification =>
    ({
      id, type: 'symbol', source: src, 'source-layer': layer, filter,
      layout: { 'text-field': name, 'text-font': REGULAR, 'text-max-width': 7, 'text-padding': 4, ...layout },
      paint: { 'text-color': C.ink, 'text-halo-color': C.halo, 'text-halo-width': 1.4, 'text-halo-blur': 0.6, ...paint },
      ...extra,
    }) as LayerSpecification

  const layers: LayerSpecification[] = [
    { id: 'paper', type: 'background', paint: { 'background-color': C.paper } },

    // shaded relief, bleached to grey so it reads as engraved hachures on the parchment
    {
      id: 'relief', type: 'raster', source: 'relief', maxzoom: 9,
      paint: {
        'raster-saturation': -1, 'raster-contrast': 0.35, 'raster-brightness-min': 0.25,
        'raster-opacity': ['interpolate', ['linear'], ['zoom'], 0, 0.2, 5, 0.2, 9, 0],
      },
    },

    { id: 'ice', type: 'fill', source: src, 'source-layer': 'landcover', filter: ['all', isPoly, cls('ice')], paint: { 'fill-color': '#f3ecd9', 'fill-opacity': 0.8 } },
    { id: 'sand', type: 'fill', source: src, 'source-layer': 'landcover', filter: ['all', isPoly, cls('sand')], paint: { 'fill-color': '#ead6a4', 'fill-opacity': 0.5 } },
    {
      id: 'wood', type: 'fill', source: src, 'source-layer': 'landcover', filter: ['all', isPoly, cls('wood')],
      paint: { 'fill-color': C.wood, 'fill-opacity': ['interpolate', ['linear'], ['zoom'], 3, 0.22, 10, 0.3, 14, 0.2] },
    },
    { id: 'park', type: 'fill', source: src, 'source-layer': 'park', minzoom: 9, filter: isPoly, paint: { 'fill-color': C.wood, 'fill-opacity': 0.14 } },
    {
      id: 'town', type: 'fill', source: src, 'source-layer': 'landuse', minzoom: 8, filter: ['all', isPoly, cls('residential', 'suburb', 'neighbourhood', 'commercial', 'industrial')],
      paint: { 'fill-color': C.paperDeep, 'fill-opacity': ['interpolate', ['linear'], ['zoom'], 8, 0.7, 13, 0.45, 16, 0.2] },
    },

    // rivers
    line('river', 'waterway', ['all', isLine, notTunnel, cls('river', 'canal')], {
      'line-color': C.river, 'line-width': ['interpolate', ['exponential', 1.4], ['zoom'], 6, 0.5, 10, 1.2, 14, 3],
    }),
    line('stream', 'waterway', ['all', isLine, notTunnel, ['!', cls('river', 'canal')]], {
      'line-color': C.river, 'line-width': ['interpolate', ['linear'], ['zoom'], 11, 0.4, 15, 1.2],
    }, { minzoom: 11 }),

    // sea and lakes
    { id: 'water', type: 'fill', source: src, 'source-layer': 'water', filter: ['all', isPoly, notTunnel], paint: { 'fill-color': C.sea, 'fill-antialias': false } },
    // engraved coast: soft bands fading into the sea, then a crisp ink line
    {
      id: 'coast-shade-far', type: 'line', source: src, 'source-layer': 'water', filter: ['all', isPoly, notTunnel],
      paint: { 'line-color': C.seaDeep, 'line-width': ['interpolate', ['linear'], ['zoom'], 0, 4, 6, 9, 12, 14], 'line-blur': ['interpolate', ['linear'], ['zoom'], 0, 4, 6, 8, 12, 12], 'line-opacity': 0.75 },
    },
    {
      id: 'coast-shade-near', type: 'line', source: src, 'source-layer': 'water', filter: ['all', isPoly, notTunnel],
      paint: { 'line-color': '#869c91', 'line-width': ['interpolate', ['linear'], ['zoom'], 0, 1.5, 6, 3, 12, 4], 'line-blur': 2, 'line-opacity': 0.6 },
    },
    {
      id: 'coast', type: 'line', source: src, 'source-layer': 'water', filter: ['all', isPoly, notTunnel],
      paint: { 'line-color': C.coast, 'line-width': ['interpolate', ['linear'], ['zoom'], 0, 0.5, 6, 0.8, 12, 1.1], 'line-opacity': 0.9 },
    },

    // buildings
    {
      id: 'building', type: 'fill', source: src, 'source-layer': 'building', minzoom: 13.5,
      paint: { 'fill-color': '#d3bd92', 'fill-outline-color': '#a98f66', 'fill-opacity': ['interpolate', ['linear'], ['zoom'], 13.5, 0, 14.5, 0.8] },
    },

    // roads: thin sepia pen strokes, heavier for the great roads
    line('road-path', 'transportation', ['all', isLine, notTunnel, cls('path', 'track')], {
      'line-color': C.road, 'line-width': 0.7, 'line-dasharray': [2, 2], 'line-opacity': 0.7,
    }, { minzoom: 14 }),
    line('road-minor', 'transportation', ['all', isLine, notTunnel, cls('minor', 'service')], {
      'line-color': C.road, 'line-opacity': ['interpolate', ['linear'], ['zoom'], 12, 0.35, 14, 0.8],
      'line-width': ['interpolate', ['exponential', 1.5], ['zoom'], 12, 0.4, 14, 0.9, 17, 4],
    }, { minzoom: 12 }),
    line('road-tertiary', 'transportation', ['all', isLine, notTunnel, cls('tertiary', 'secondary')], {
      'line-color': C.road, 'line-opacity': ['interpolate', ['linear'], ['zoom'], 8.5, 0.4, 10.5, 0.9],
      'line-width': ['interpolate', ['exponential', 1.5], ['zoom'], 8.5, 0.5, 12, 1.2, 17, 6],
    }, { minzoom: 8.5 }),
    line('road-primary', 'transportation', ['all', isLine, notTunnel, cls('primary', 'trunk')], {
      'line-color': C.roadMajor, 'line-opacity': ['interpolate', ['linear'], ['zoom'], 6, 0.4, 8.5, 0.95],
      'line-width': ['interpolate', ['exponential', 1.5], ['zoom'], 6, 0.5, 10, 1.5, 14, 2.4, 17, 8],
    }, { minzoom: 6 }),
    line('road-motorway', 'transportation', ['all', isLine, notTunnel, cls('motorway')], {
      'line-color': C.roadMajor, 'line-opacity': ['interpolate', ['linear'], ['zoom'], 5, 0.35, 8, 0.95],
      'line-width': ['interpolate', ['exponential', 1.5], ['zoom'], 5, 0.5, 10, 1.7, 14, 2.8, 17, 9],
    }, { minzoom: 5 }),

    // railways: a dark line with cross-ties, as on old railway maps
    line('rail', 'transportation', ['all', isLine, notTunnel, cls('rail'), ['!', ['has', 'service']]], {
      'line-color': C.rail, 'line-opacity': ['interpolate', ['linear'], ['zoom'], 7, 0.35, 10, 0.8],
      'line-width': ['interpolate', ['linear'], ['zoom'], 7, 0.5, 12, 0.9, 16, 1.4],
    }, { minzoom: 7 }),
    {
      id: 'rail-ties', type: 'line', source: src, 'source-layer': 'transportation', minzoom: 10,
      filter: ['all', isLine, notTunnel, cls('rail'), ['!', ['has', 'service']]],
      paint: { 'line-color': C.rail, 'line-opacity': 0.8, 'line-width': ['interpolate', ['linear'], ['zoom'], 10, 2.5, 16, 6], 'line-dasharray': [0.15, 1.6] },
    },

    // frontiers: a tinted wash under a dash-dot line, as hand-coloured atlases have
    {
      id: 'border-wash', type: 'line', source: src, 'source-layer': 'boundary',
      filter: ['all', ['==', ['get', 'admin_level'], 2], ['!=', ['get', 'maritime'], 1]],
      layout: { 'line-join': 'round' },
      paint: { 'line-color': C.borderWash, 'line-opacity': 0.3, 'line-width': ['interpolate', ['linear'], ['zoom'], 1, 2, 5, 5, 10, 9], 'line-blur': ['interpolate', ['linear'], ['zoom'], 1, 1, 5, 3, 10, 5] },
    },
    {
      id: 'border', type: 'line', source: src, 'source-layer': 'boundary',
      filter: ['all', ['==', ['get', 'admin_level'], 2], ['!=', ['get', 'maritime'], 1]],
      layout: { 'line-join': 'round' },
      paint: { 'line-color': C.border, 'line-opacity': 0.85, 'line-width': ['interpolate', ['linear'], ['zoom'], 1, 0.5, 6, 1, 12, 1.4], 'line-dasharray': [5, 2, 1, 2] },
    },
    {
      id: 'border-province', type: 'line', source: src, 'source-layer': 'boundary', minzoom: 5,
      filter: ['all', ['match', ['get', 'admin_level'], [3, 4], true, false], ['!=', ['get', 'maritime'], 1]],
      paint: { 'line-color': C.border, 'line-opacity': 0.4, 'line-width': 0.6, 'line-dasharray': [2, 4] },
    },

    // ── lettering ──
    label('label-river', 'waterway', ['all', isLine, cls('river', 'canal')], {
      'symbol-placement': 'line', 'text-font': ITALIC, 'text-size': 12, 'text-letter-spacing': 0.1, 'symbol-spacing': 400,
    }, { 'text-color': C.seaInk }, { minzoom: 10 }),
    label('label-sea-line', 'water_name', isLine, {
      'symbol-placement': 'line', 'text-font': ITALIC, 'text-size': ['interpolate', ['linear'], ['zoom'], 2, 13, 6, 17], 'text-letter-spacing': 0.25, 'symbol-spacing': 500,
    }, { 'text-color': C.seaInk, 'text-halo-color': 'rgba(183,199,187,0.6)' }),
    label('label-sea', 'water_name', ['all', ['!', isLine], cls('ocean', 'sea')], {
      'text-font': ITALIC, 'text-letter-spacing': 0.25, 'text-max-width': 6, 'text-line-height': 1.25,
      'text-size': ['interpolate', ['linear'], ['zoom'], 1, ['match', ['get', 'class'], 'ocean', 15, 11], 5, ['match', ['get', 'class'], 'ocean', 22, 15], 9, 20],
    }, { 'text-color': C.seaInk, 'text-halo-color': 'rgba(183,199,187,0.6)' }),
    label('label-lake', 'water_name', ['all', ['!', isLine], ['!', cls('ocean', 'sea')]], {
      'text-font': ITALIC, 'text-size': 12, 'text-letter-spacing': 0.08, 'text-max-width': 6,
    }, { 'text-color': C.seaInk, 'text-halo-color': 'rgba(183,199,187,0.6)' }, { minzoom: 7 }),

    label('label-road', 'transportation_name', ['all', isLine, cls('primary', 'secondary', 'tertiary', 'trunk', 'minor')], {
      'symbol-placement': 'line', 'text-font': ITALIC, 'text-size': 11.5, 'text-letter-spacing': 0.04,
    }, { 'text-color': C.inkSoft }, { minzoom: 14 }),

    label('label-hamlet', 'place', cls('hamlet', 'suburb', 'neighbourhood', 'quarter', 'isolated_dwelling'), {
      'text-font': ITALIC, 'text-size': 12,
    }, { 'text-color': C.inkSoft }, { minzoom: 12.5 }),
    label('label-village', 'place', cls('village'), {
      'text-size': ['interpolate', ['linear'], ['zoom'], 10, 11.5, 14, 14],
    }, { 'text-color': C.inkSoft }, { minzoom: 10 }),
    label('label-town', 'place', cls('town'), {
      'icon-image': 'lj-dot-small', 'icon-size': 1, 'icon-allow-overlap': false, 'icon-optional': false,
      'text-variable-anchor': ['left', 'right', 'top', 'bottom'], 'text-radial-offset': 0.45, 'text-justify': 'auto',
      'text-size': ['interpolate', ['linear'], ['zoom'], 7, 11.5, 11, 14, 14, 17],
    }, {}, { minzoom: 7 }),
    label('label-city', 'place', ['all', cls('city'), ['!=', ['get', 'capital'], 2]], {
      'icon-image': 'lj-dot', 'icon-size': 1,
      'text-variable-anchor': ['left', 'right', 'top', 'bottom'], 'text-radial-offset': 0.5, 'text-justify': 'auto',
      'symbol-sort-key': ['get', 'rank'],
      'text-size': ['interpolate', ['linear'], ['zoom'], 3, 11, 7, 14.5, 11, 18, 14, 21],
    }, {}, { minzoom: 3.5 }),
    label('label-capital', 'place', ['all', cls('city'), ['==', ['get', 'capital'], 2]], {
      'icon-image': 'lj-capital', 'icon-size': 1,
      'text-variable-anchor': ['left', 'right', 'top', 'bottom'], 'text-radial-offset': 0.6, 'text-justify': 'auto',
      'symbol-sort-key': ['get', 'rank'],
      'text-size': ['interpolate', ['linear'], ['zoom'], 3, 12.5, 7, 16, 11, 20, 14, 23],
    }, {}, { minzoom: 3 }),
    label('label-state', 'place', cls('state', 'province'), {
      'text-font': CAPS, 'text-transform': 'uppercase', 'text-letter-spacing': 0.2, 'text-size': 11, 'text-max-width': 8,
    }, { 'text-color': '#8a6f55', 'text-halo-width': 1 }, { minzoom: 4.5, maxzoom: 8 }),
    label('label-country', 'place', cls('country'), {
      'text-font': CAPS, 'text-transform': 'uppercase', 'text-max-width': 7,
      'text-letter-spacing': ['interpolate', ['linear'], ['zoom'], 1, 0.1, 5, 0.3],
      'symbol-sort-key': ['get', 'rank'],
      'text-size': ['interpolate', ['linear'], ['zoom'], 1, ['case', ['<=', ['get', 'rank'], 2], 11, 9.5], 4, ['case', ['<=', ['get', 'rank'], 2], 16, 13], 7, 20],
    }, { 'text-color': '#5a3320', 'text-halo-width': 1.6 }, { minzoom: 1.2, maxzoom: 8.5 }),
    label('label-continent', 'place', cls('continent'), {
      'text-font': CAPS, 'text-transform': 'uppercase', 'text-letter-spacing': 0.5, 'text-size': 15,
    }, { 'text-color': '#5a3320', 'text-opacity': 0.8 }, { maxzoom: 1.6 }),
  ]

  return {
    version: 8,
    name: 'Lontano antique atlas',
    glyphs: 'https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf',
    'font-faces': FONT_FACES,
    sources: {
      omt: { type: 'vector', url: 'https://tiles.openfreemap.org/planet' },
      relief: {
        type: 'raster', tileSize: 256, maxzoom: 6,
        tiles: ['https://tiles.openfreemap.org/natural_earth/ne2sr/{z}/{x}/{y}.png'],
        attribution: 'Relief: <a href="https://www.naturalearthdata.com/" target="_blank">Natural Earth</a>',
      },
    },
    layers,
    sky: hazeSky(0),
  }
}

const mixHex = (a: string, b: string, t: number) => {
  const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16)
  const ch = (sh: number) => Math.round(((pa >> sh) & 255) + (((pb >> sh) & 255) - ((pa >> sh) & 255)) * t)
  return `rgb(${ch(16)},${ch(8)},${ch(0)})`
}
/**
 * The hazy distance seen past the far edge of the map when it is tilted steeply behind a courier:
 * pale parchment at the horizon darkening to sepia above, the upper sky cooler at night (0 day .. 1 night).
 * Only seen while the horizon is in view; the flat views never show it.
 */
export function hazeSky(night: number): SkySpecification {
  const n = Math.max(0, Math.min(1, night))
  return {
    // the horizon keeps the paper's own tone (the map's night wash cools both alike), so that sky and land meet without a seam
    'sky-color': mixHex('#c4a77a', '#6b6f84', n),
    'horizon-color': mixHex('#efe2c4', '#d9cdb6', n),
    'fog-color': mixHex('#ecdcb9', '#b8b2a6', n),
    'sky-horizon-blend': 0.75,
    'horizon-fog-blend': 0.6,
    'fog-ground-blend': 0.5,
    'atmosphere-blend': 0,
  }
}

/**
 * Low antique blocks for the towns at street level, under the 3D couriers: the OpenMapTiles `building` layer
 * raised to its `render_height` (kept modest so the lettering stays readable), in the paper tones of the flat buildings.
 */
export function buildingExtrusion(): LayerSpecification {
  return {
    id: 'building-3d', type: 'fill-extrusion', source: 'omt', 'source-layer': 'building', minzoom: 14.6,
    paint: {
      'fill-extrusion-color': ['interpolate', ['linear'], ['coalesce', ['get', 'render_height'], 8], 0, '#dcc79c', 30, '#cdb488'],
      'fill-extrusion-height': ['interpolate', ['linear'], ['zoom'], 14.6, 0, 15.6, ['*', 0.8, ['min', 60, ['coalesce', ['get', 'render_height'], 8]]]],
      'fill-extrusion-base': ['*', 0.8, ['min', 60, ['coalesce', ['get', 'render_min_height'], 0]]],
      'fill-extrusion-opacity': 0.82,
      'fill-extrusion-vertical-gradient': true,
    },
  }
}
