import React, { useEffect, useRef, useState } from 'react';
import { load } from '@2gis/mapgl';
import { useAudioStore } from '../../hooks/useAudioStore';
import './Map.css';

interface MapProps {
  onAddSound?: (coords: { lat: number; lng: number }) => void;
  onMarkerClick?: (soundId: string) => void;
}

const MapContainer = React.memo(
  () => {
    return <div id="map-container" style={{ width: '100%', height: '100%' }} />;
  },
  () => true
);

MapContainer.displayName = 'MapContainer';

function Map({ onAddSound, onMarkerClick }: MapProps) {
  const mapInstanceRef = useRef<any>(null);
  const markersRef = useRef<Record<string, any>>({});
  const sounds = useAudioStore((state) => state.sounds);
  const apiKeyRef = useRef(import.meta.env.VITE_MAPGL_API_KEY);
  const [mapReady, setMapReady] = useState(false);
  const mapglAPIRef = useRef<any>(null);

  const soundIds = sounds.map(s => s.id).join(',');

  const focusOnSound = (lng: number, lat: number) => {
    if (!mapInstanceRef.current) {
      console.warn('⚠️ Карта еще не инициализирована');
      return;
    }
    
    console.log(`📍 Фокусирую карту на координаты [${lng}, ${lat}]`);

    if (mapInstanceRef.current.setCenter) {
      mapInstanceRef.current.setCenter([lng, lat]);
    } else if (mapInstanceRef.current.flyTo) {
      mapInstanceRef.current.flyTo({
        center: [lng, lat],
        zoom: 15,
        duration: 1000,
      });
    }
  };

  useEffect(() => {
    const initMap = async () => {
      try {
        const mapglAPI = await load() as any;
        mapglAPIRef.current = mapglAPI;

        mapInstanceRef.current = new mapglAPI.Map('map-container', {
          center: [39.1994, 51.6623],
          zoom: 13,
          key: apiKeyRef.current,
        });

        mapInstanceRef.current.on('load', () => {
          console.log('🗺️ Карта MapGL загружена');
          setMapReady(true);
        });

        const handleMapClick = (event: any) => {
          if (onAddSound && event.lngLat) {
            onAddSound({
              lat: event.lngLat[1],
              lng: event.lngLat[0],
            });
          }
        };

        mapInstanceRef.current.on('click', handleMapClick);
      } catch (error) {
        console.error('❌ Ошибка при инициализации карты:', error);
      }
    };

    initMap();

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.destroy?.();
      }
    };
  }, [onAddSound]);

  useEffect(() => {
    if (!mapInstanceRef.current || !mapReady || !mapglAPIRef.current) {
      return;
    }

    console.log('📍 Обновляю маркеры. Всего звуков:', sounds.length);

    Object.values(markersRef.current).forEach((marker) => {
      marker.destroy?.();
    });
    markersRef.current = {};

    sounds.forEach((sound) => {
      try {
        const markerEl = document.createElement('div');
        markerEl.className = 'sound-marker';
        markerEl.style.cursor = 'pointer';
        
        const icon = document.createElement('div');
        icon.className = 'marker-icon';
        icon.textContent = '🔊';
        icon.style.fontSize = '24px';
        icon.style.filter = 'drop-shadow(0 1px 3px rgba(0,0,0,0.3))';
        
        markerEl.appendChild(icon);

        markerEl.addEventListener('click', (e) => {
          e.stopPropagation();
          console.log('🎵 Клик по маркеру:', sound.title);
          
          focusOnSound(sound.coordinates.lng, sound.coordinates.lat);
          
          if (onMarkerClick) {
            onMarkerClick(sound.id);
          }
        });

        markerEl.title = sound.title;

        const marker = new mapglAPIRef.current.Marker(mapInstanceRef.current, {
          coordinates: [sound.coordinates.lng, sound.coordinates.lat],
          element: markerEl,
        });

        markersRef.current[sound.id] = marker;
        console.log('✅ Маркер добавлен:', sound.title);
      } catch (error) {
        console.error('❌ Ошибка при добавлении маркера:', error);
      }
    });
  }, [soundIds, mapReady]);

  return (
    <div className="map-container">
      <MapContainer />
      <div className="map-info">
        <p>Нажмите на карту чтобы добавить звук</p>
        <p>Всего звуков: {sounds.length}</p>
      </div>
    </div>
  );
}

export default Map;
