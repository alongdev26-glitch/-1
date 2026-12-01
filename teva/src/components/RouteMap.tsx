import { createElement } from 'react';
import { Platform, View } from 'react-native';
import { KOTEL } from '../lib/geo';
import type { Route } from '../lib/route';
import { Icon, Muted } from './ui';

type Props = { from: { lat: number; lon: number }; route: Route | null; height: number; gold: string; dark: boolean };

/** Leaflet page drawn inside an iframe: OpenStreetMap tiles, the road route in gold, both ends marked. */
function mapHtml({ from, route, gold, dark }: Omit<Props, 'height'>): string {
  const data = JSON.stringify({ from, to: KOTEL, coords: route?.coords ?? null }).replace(/</g, '\\u003c');
  return `<!doctype html><html dir="ltr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css">
<style>html,body,#m{height:100%;margin:0;background:${dark ? '#16130E' : '#F7F3EA'}}
.lbl{direction:rtl;background:#fff;border:1px solid ${gold};border-radius:10px;padding:2px 8px;font:600 13px Heebo,system-ui,sans-serif;color:#1D1A15;white-space:nowrap}
.leaflet-control-attribution{font-size:10px}${dark ? '.leaflet-tile{filter:brightness(.75) contrast(1.1) sepia(.25)}' : ''}</style></head>
<body><div id="m"></div><script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script><script>
var d=${data};
var m=L.map('m',{zoomControl:true,attributionControl:true});
L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:18,attribution:'© OpenStreetMap'}).addTo(m);
var a=[d.from.lat,d.from.lon],b=[d.to.lat,d.to.lon];
var line=d.coords?L.polyline(d.coords,{color:'${gold}',weight:6,opacity:.9}):L.polyline([a,b],{color:'${gold}',weight:4,dashArray:'8 8'});
line.addTo(m);
L.circleMarker(a,{radius:8,color:'#fff',weight:3,fillColor:'#3B82F6',fillOpacity:1}).addTo(m).bindTooltip('אתם כאן',{permanent:true,direction:'top',className:'lbl',offset:[0,-8]});
L.circleMarker(b,{radius:10,color:'#fff',weight:3,fillColor:'${gold}',fillOpacity:1}).addTo(m).bindTooltip('הכותל המערבי',{permanent:true,direction:'top',className:'lbl',offset:[0,-10]});
m.fitBounds(line.getBounds(),{padding:[40,40]});
</script></body></html>`;
}

export function RouteMap(props: Props) {
  if (Platform.OS !== 'web') {
    return (
      <View style={{ height: props.height / 2, alignItems: 'center', justifyContent: 'center', gap: 8 }}>
        <Icon name="map-search" size={40} color={props.gold} />
        <Muted style={{ textAlign: 'center' }}>המפה מוצגת באתר. לניווט פתחו את Waze או Google Maps.</Muted>
      </View>
    );
  }
  return (
    <View style={{ height: props.height, borderRadius: 22, overflow: 'hidden' }}>
      {createElement('iframe', {
        title: 'מפת הדרך לכותל',
        srcDoc: mapHtml(props),
        style: { border: 0, width: '100%', height: '100%' },
        loading: 'lazy',
      })}
    </View>
  );
}
