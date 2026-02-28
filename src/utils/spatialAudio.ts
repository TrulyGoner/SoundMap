export interface MapCoordinates {
  lat: number;
  lng: number;
}

export interface AudioContext {
  context: globalThis.AudioContext;
  panners: Map<string, StereoPannerNode>;
}

export const calculateDistance = (
  from: MapCoordinates,
  to: MapCoordinates
): number => {
  const R = 6371; 
  const dLat = ((to.lat - from.lat) * Math.PI) / 180;
  const dLng = ((to.lng - from.lng) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((from.lat * Math.PI) / 180) *
      Math.cos((to.lat * Math.PI) / 180) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};

export const calculateVolumeByDistance = (
  distance: number,
  maxDistance: number = 5
): number => {
  if (distance >= maxDistance) return 0;
  return Math.max(0, 1 - distance / maxDistance);
};

export const calculatePan = (
  userCoords: MapCoordinates,
  soundCoords: MapCoordinates
): number => {
  const lng = soundCoords.lng - userCoords.lng;
  return Math.min(1, Math.max(-1, lng * 80)); 
};

export const initAudioContext = (): globalThis.AudioContext => {
  const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
  return audioContext;
};

export const createSpatialPanner = (
  audioContext: globalThis.AudioContext,
  pan: number
): StereoPannerNode => {
  const panner = audioContext.createStereoPanner();
  panner.pan.value = pan;
  return panner;
};
