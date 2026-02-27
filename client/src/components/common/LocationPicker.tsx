import React, { useState, useCallback, useRef, useEffect, useMemo } from 'react';
import { Input, Button, AutoComplete, Spin, Typography } from 'antd';
import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Navigation, MapPin, X, Crosshair } from 'lucide-react';

const { Text } = Typography;

delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

export interface LocationValue {
  address?: string;
  lat: number;
  lng: number;
}

interface LocationPickerProps {
  value?: LocationValue | null;
  onChange?: (val: LocationValue | null) => void;
  disabled?: boolean;
  required?: boolean;
}

interface NominatimResult {
  display_name: string;
  lat: string;
  lon: string;
}

const DEFAULT_CENTER: [number, number] = [25.6866, -100.3161];
const DEFAULT_ZOOM = 12;

function debounce<T extends (...args: any[]) => any>(fn: T, ms: number) {
  let timer: ReturnType<typeof setTimeout>;
  return (...args: Parameters<T>) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), ms);
  };
}

function MapClickHandler({ onClick }: { onClick: (lat: number, lng: number) => void }) {
  useMapEvents({
    click(e) {
      onClick(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
}

function MapUpdater({ center, zoom }: { center: [number, number]; zoom?: number }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, zoom ?? map.getZoom(), { animate: true });
  }, [center[0], center[1]]);
  return null;
}

function DraggableMarker({ position, onDragEnd }: { position: [number, number]; onDragEnd: (lat: number, lng: number) => void }) {
  const markerRef = useRef<L.Marker>(null);
  const eventHandlers = useMemo(() => ({
    dragend() {
      const marker = markerRef.current;
      if (marker) {
        const pos = marker.getLatLng();
        onDragEnd(pos.lat, pos.lng);
      }
    },
  }), [onDragEnd]);

  return <Marker draggable position={position} ref={markerRef} eventHandlers={eventHandlers} />;
}

async function reverseGeocode(lat: number, lng: number): Promise<string | null> {
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=0`,
      { headers: { 'Accept-Language': 'es' } }
    );
    if (!res.ok) return null;
    const data = await res.json();
    return data.display_name || null;
  } catch {
    return null;
  }
}

const LocationPicker: React.FC<LocationPickerProps> = ({ value, onChange, disabled }) => {
  const [searchText, setSearchText] = useState('');
  const [options, setOptions] = useState<{ value: string; label: string; lat: number; lng: number }[]>([]);
  const [searching, setSearching] = useState(false);
  const [geocoding, setGeocoding] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [mapCenter, setMapCenter] = useState<[number, number]>(
    value?.lat && value?.lng ? [value.lat, value.lng] : DEFAULT_CENTER
  );

  useEffect(() => {
    if (value?.lat && value?.lng) {
      setMapCenter([value.lat, value.lng]);
    }
  }, [value?.lat, value?.lng]);

  const pendingRef = useRef<AbortController | null>(null);

  const searchNominatim = useCallback(
    debounce(async (query: string) => {
      if (!query || query.length < 3) {
        setOptions([]);
        setSearching(false);
        return;
      }
      if (pendingRef.current) pendingRef.current.abort();
      const controller = new AbortController();
      pendingRef.current = controller;
      setSearching(true);
      setSearchError(null);
      try {
        const res = await fetch(
          `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=6`,
          { signal: controller.signal, headers: { 'Accept-Language': 'es' } }
        );
        const data: NominatimResult[] = await res.json();
        if (data.length === 0) {
          setSearchError('No se encontraron resultados para esta búsqueda.');
        }
        setOptions(
          data.map((r) => ({
            value: r.display_name,
            label: r.display_name,
            lat: parseFloat(r.lat),
            lng: parseFloat(r.lon),
          }))
        );
      } catch (err: any) {
        if (err?.name !== 'AbortError') {
          setSearchError('Error al buscar. Intenta de nuevo.');
        }
      } finally {
        setSearching(false);
        pendingRef.current = null;
      }
    }, 500),
    []
  );

  const handleSelect = (_: string, option: any) => {
    const loc: LocationValue = { address: option.value, lat: option.lat, lng: option.lng };
    onChange?.(loc);
    setMapCenter([option.lat, option.lng]);
    setSearchText(option.value);
    setOptions([]);
    setSearchError(null);
  };

  const handleMapClick = useCallback(async (lat: number, lng: number) => {
    if (disabled) return;
    setGeocoding(true);
    const addr = await reverseGeocode(lat, lng);
    onChange?.({ address: addr || undefined, lat, lng });
    setMapCenter([lat, lng]);
    if (addr) setSearchText(addr);
    setGeocoding(false);
  }, [disabled, onChange]);

  const handleMarkerDrag = useCallback(async (lat: number, lng: number) => {
    setGeocoding(true);
    const addr = await reverseGeocode(lat, lng);
    onChange?.({ address: addr || undefined, lat, lng });
    setMapCenter([lat, lng]);
    if (addr) setSearchText(addr);
    setGeocoding(false);
  }, [onChange]);

  const handleClear = () => {
    onChange?.(null);
    setSearchText('');
    setMapCenter(DEFAULT_CENTER);
  };

  const handleCurrentLocation = () => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        setGeocoding(true);
        const addr = await reverseGeocode(lat, lng);
        onChange?.({ address: addr || undefined, lat, lng });
        setMapCenter([lat, lng]);
        if (addr) setSearchText(addr);
        setGeocoding(false);
      },
      () => {}
    );
  };

  const displayValue = value
    ? value.address || `${value.lat.toFixed(6)}, ${value.lng.toFixed(6)}`
    : '';

  return (
    <div style={{ width: '100%' }} data-testid="location-picker">
      {!disabled && (
        <AutoComplete
          style={{ width: '100%', marginBottom: 8 }}
          options={options.map(o => ({ ...o, label: <span style={{ fontSize: 13 }}>{o.label}</span> }))}
          onSearch={(text) => {
            setSearchText(text);
            searchNominatim(text);
          }}
          onSelect={handleSelect}
          value={searchText}
          data-testid="location-search"
        >
          <Input
            prefix={<MapPin size={14} color="#98A2B3" />}
            suffix={searching ? <Spin size="small" /> : null}
            placeholder="Buscar dirección o lugar..."
            style={{ borderRadius: 8 }}
          />
        </AutoComplete>
      )}

      {searchError && !searching && (
        <Text type="danger" style={{ fontSize: 12, display: 'block', marginBottom: 8 }}>{searchError}</Text>
      )}

      <div style={{ position: 'relative', borderRadius: 8, overflow: 'hidden', border: '1px solid #EAECF0' }}>
        {geocoding && (
          <div style={{
            position: 'absolute', top: 8, right: 8, zIndex: 1000, background: 'white',
            borderRadius: 6, padding: '4px 10px', boxShadow: '0 1px 4px rgba(0,0,0,0.15)',
            display: 'flex', alignItems: 'center', gap: 6, fontSize: 12,
          }}>
            <Spin size="small" /> Geocodificando...
          </div>
        )}
        <MapContainer
          center={mapCenter}
          zoom={DEFAULT_ZOOM}
          style={{ height: 'clamp(200px, 30vw, 240px)', width: '100%' }}
          scrollWheelZoom
          attributionControl={false}
        >
          <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
          <MapUpdater center={mapCenter} zoom={value ? 15 : undefined} />
          {!disabled && <MapClickHandler onClick={handleMapClick} />}
          {value && (
            <DraggableMarker
              position={[value.lat, value.lng]}
              onDragEnd={handleMarkerDrag}
            />
          )}
        </MapContainer>
      </div>

      {!disabled && (
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 8 }}>
          <Button
            size="small"
            icon={<Crosshair size={13} />}
            onClick={handleCurrentLocation}
            data-testid="button-current-location"
            style={{ borderRadius: 6, fontSize: 12, display: 'flex', alignItems: 'center', gap: 4 }}
          >
            Ubicación actual
          </Button>
          <Button
            size="small"
            icon={<X size={13} />}
            onClick={handleClear}
            disabled={!value}
            data-testid="button-clear-location"
            style={{ borderRadius: 6, fontSize: 12, display: 'flex', alignItems: 'center', gap: 4 }}
          >
            Limpiar
          </Button>
        </div>
      )}
    </div>
  );
};

interface LocationDisplayProps {
  value: LocationValue;
}

export function LocationDisplay({ value }: LocationDisplayProps) {
  return (
    <div style={{ marginTop: 4 }}>
      <div style={{
        display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6,
      }}>
        <MapPin size={14} color="#2F54EB" />
        <Text style={{ fontSize: 13, color: '#344054' }}>
          {value.address || `${value.lat.toFixed(4)}, ${value.lng.toFixed(4)}`}
        </Text>
        <Text style={{ fontSize: 11, color: '#98A2B3', whiteSpace: 'nowrap' }}>
          ({value.lat.toFixed(4)}, {value.lng.toFixed(4)})
        </Text>
      </div>
      <div style={{ borderRadius: 8, overflow: 'hidden', border: '1px solid #EAECF0', height: 180 }}>
        <MapContainer
          center={[value.lat, value.lng]}
          zoom={15}
          style={{ height: '100%', width: '100%' }}
          zoomControl={false}
          dragging={false}
          scrollWheelZoom={false}
          doubleClickZoom={false}
          touchZoom={false}
          attributionControl={false}
        >
          <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
          <Marker position={[value.lat, value.lng]} />
        </MapContainer>
      </div>
    </div>
  );
}

export default LocationPicker;
