import React, { useEffect, useMemo, useRef } from 'react';
import { View, StyleSheet } from 'react-native';
import MapView, { Marker, Polyline } from 'react-native-maps';
import { MaterialCommunityIcons as Icon } from '@expo/vector-icons';
import { C } from '../theme';

const DURBAN = { latitude: -29.8587, longitude: 31.0218, latitudeDelta: 0.22, longitudeDelta: 0.22 };

// Muted grey map like Uber (applies to Google Maps on Android).
const MAP_STYLE = [
  { elementType: 'geometry', stylers: [{ color: '#f5f5f5' }] },
  { elementType: 'labels.icon', stylers: [{ visibility: 'off' }] },
  { elementType: 'labels.text.fill', stylers: [{ color: '#616161' }] },
  { elementType: 'labels.text.stroke', stylers: [{ color: '#f5f5f5' }] },
  { featureType: 'poi', elementType: 'geometry', stylers: [{ color: '#eeeeee' }] },
  { featureType: 'poi.park', elementType: 'geometry', stylers: [{ color: '#e5f2e5' }] },
  { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#ffffff' }] },
  { featureType: 'road.highway', elementType: 'geometry', stylers: [{ color: '#dadada' }] },
  { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#c9d8e6' }] },
];

const ll = (p) => ({ latitude: p.lat, longitude: p.lng });
const key = (p) => (p ? `${Number(p.lat).toFixed(5)},${Number(p.lng).toFixed(5)}` : '');

/**
 * pickup / dropoff / vehiclePos / center: { lat, lng }
 * route: [{ lat, lng }] road path (falls back to a straight line)
 */
export default function MooveMap({ pickup, dropoff, route, vehiclePos, vehicleIcon = 'truck', center, bottomPad = 320, followVehicle }) {
  const ref = useRef(null);
  const path = useMemo(() => {
    if (route && route.length > 1) return route.map(ll);
    if (pickup && dropoff) return [ll(pickup), ll(dropoff)];
    return null;
  }, [route, pickup, dropoff]);

  const fit = () => {
    const map = ref.current;
    if (!map) return;
    const pts = path ? [...path] : [];
    if (!path && pickup) pts.push(ll(pickup));
    if (vehiclePos && (followVehicle || pts.length < 2)) pts.push(ll(vehiclePos));
    if (pts.length >= 2) {
      map.fitToCoordinates(pts, { edgePadding: { top: 120, right: 70, bottom: bottomPad, left: 70 }, animated: true });
    } else if (pts.length === 1 || center) {
      const c = pts[0] || ll(center);
      map.animateToRegion({ ...c, latitudeDelta: 0.04, longitudeDelta: 0.04 }, 500);
    }
  };

  useEffect(() => {
    const t = setTimeout(fit, 300);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key(pickup), key(dropoff), path ? path.length : 0, followVehicle ? key(vehiclePos) : '', key(center)]);

  return (
    <MapView
      ref={ref}
      style={StyleSheet.absoluteFill}
      initialRegion={center ? { ...ll(center), latitudeDelta: 0.06, longitudeDelta: 0.06 } : DURBAN}
      onMapReady={fit}
      customMapStyle={MAP_STYLE}
      showsCompass={false}
      showsPointsOfInterest={false}
      toolbarEnabled={false}
    >
      {path ? <Polyline coordinates={path} strokeColor={C.ink} strokeWidth={4} /> : null}
      {pickup ? (
        <Marker coordinate={ll(pickup)} anchor={{ x: 0.5, y: 0.5 }} tracksViewChanges={false}>
          <View style={styles.dot}>
            <View style={styles.inner} />
          </View>
        </Marker>
      ) : null}
      {dropoff ? (
        <Marker coordinate={ll(dropoff)} anchor={{ x: 0.5, y: 0.5 }} tracksViewChanges={false}>
          <View style={styles.square}>
            <View style={[styles.inner, { borderRadius: 0 }]} />
          </View>
        </Marker>
      ) : null}
      {vehiclePos ? (
        <Marker coordinate={ll(vehiclePos)} anchor={{ x: 0.5, y: 0.5 }}>
          <View style={styles.vehicle}>
            <Icon name={vehicleIcon} size={20} color="#fff" />
          </View>
        </Marker>
      ) : null}
    </MapView>
  );
}

const styles = StyleSheet.create({
  dot: { width: 22, height: 22, borderRadius: 11, backgroundColor: C.ink, alignItems: 'center', justifyContent: 'center', borderWidth: 3, borderColor: '#fff' },
  square: { width: 22, height: 22, borderRadius: 4, backgroundColor: C.ink, alignItems: 'center', justifyContent: 'center', borderWidth: 3, borderColor: '#fff' },
  inner: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#fff' },
  vehicle: { width: 38, height: 38, borderRadius: 19, backgroundColor: C.ink, alignItems: 'center', justifyContent: 'center', borderWidth: 3, borderColor: '#fff' },
});
