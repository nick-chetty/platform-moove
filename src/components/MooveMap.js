import React, { useEffect, useRef } from 'react';
import { View, StyleSheet } from 'react-native';
import MapView, { Marker, Polyline } from 'react-native-maps';
import { MaterialCommunityIcons as Icon } from '@expo/vector-icons';
import { C } from '../theme';

const DURBAN = {
  latitude: -29.8587,
  longitude: 31.0218,
  latitudeDelta: 0.22,
  longitudeDelta: 0.22,
};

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

const toLatLng = (p) => ({ latitude: p.lat, longitude: p.lng });

export default function MooveMap({ pickup, dropoff, vehiclePos, vehicleIcon = 'truck', bottomPad = 320, style }) {
  const ref = useRef(null);

  const fit = () => {
    const pts = [pickup, dropoff].filter(Boolean).map(toLatLng);
    if (!ref.current) return;
    if (pts.length === 2) {
      ref.current.fitToCoordinates(pts, {
        edgePadding: { top: 120, right: 70, bottom: bottomPad, left: 70 },
        animated: true,
      });
    } else if (pts.length === 1) {
      ref.current.animateToRegion({ ...pts[0], latitudeDelta: 0.05, longitudeDelta: 0.05 }, 500);
    }
  };

  useEffect(() => {
    const t = setTimeout(fit, 250);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pickup && pickup.id, dropoff && dropoff.id]);

  return (
    <MapView
      ref={ref}
      style={[StyleSheet.absoluteFill, style]}
      initialRegion={DURBAN}
      onMapReady={fit}
      customMapStyle={MAP_STYLE}
      showsCompass={false}
      showsPointsOfInterest={false}
      toolbarEnabled={false}
    >
      {pickup && dropoff ? (
        <Polyline
          coordinates={[toLatLng(pickup), toLatLng(dropoff)]}
          strokeColor={C.ink}
          strokeWidth={4}
        />
      ) : null}
      {pickup ? (
        <Marker coordinate={toLatLng(pickup)} title="Pickup" description={pickup.name} anchor={{ x: 0.5, y: 0.5 }}>
          <View style={[styles.dot, { backgroundColor: C.ink }]}>
            <View style={styles.dotInner} />
          </View>
        </Marker>
      ) : null}
      {dropoff ? (
        <Marker coordinate={toLatLng(dropoff)} title="Drop-off" description={dropoff.name} anchor={{ x: 0.5, y: 0.5 }}>
          <View style={[styles.square, { backgroundColor: C.ink }]}>
            <View style={styles.squareInner} />
          </View>
        </Marker>
      ) : null}
      {vehiclePos ? (
        <Marker coordinate={toLatLng(vehiclePos)} anchor={{ x: 0.5, y: 0.5 }}>
          <View style={styles.vehicle}>
            <Icon name={vehicleIcon} size={20} color="#fff" />
          </View>
        </Marker>
      ) : null}
    </MapView>
  );
}

const styles = StyleSheet.create({
  dot: {
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: '#fff',
  },
  dotInner: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#fff' },
  square: {
    width: 22,
    height: 22,
    borderRadius: 5,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: '#fff',
  },
  squareInner: { width: 6, height: 6, backgroundColor: '#fff' },
  vehicle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: C.ink,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: '#fff',
  },
});
