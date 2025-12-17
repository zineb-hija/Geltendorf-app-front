export const generateLeafletMapHTML = (locations: any[], selectedMarkerId?: string) => {
  const center = locations?.[0]?.position || { latitude: 51.1657, longitude: 10.4515 };
  
  const markersGeoJSON = locations?.map((loc) => ({
    type: 'Feature',
    geometry: {
      type: 'Point',
      coordinates: [loc.position?.longitude || 0, loc.position?.latitude || 0]
    },
    properties: {
      id: loc.id,
      title: loc.title || 'Position',
      serviceName: loc.serviceName || '',
      iconName: loc.iconName || 'location',
      iconColor: loc.iconColor || '#0C7634',
      isSelected: loc.id === selectedMarkerId
    }
  })) || [];

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Map</title>
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css" />
  <script src="https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js"></script>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    html, body { height: 100%; }
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }
    #map { width: 100%; height: 100%; background: #e8f4f8; }
    #debug { position: fixed; top: 10px; left: 10px; background: rgba(0,0,0,0.8); color: white; padding: 10px; font-size: 11px; z-index: 9999; border-radius: 4px; font-family: monospace; }
    .leaflet-popup-content-wrapper { border-radius: 8px; }
    .leaflet-popup-content { margin: 8px; font-size: 13px; }
    .popup-title { font-weight: 600; margin-bottom: 4px; }
    .popup-service { font-size: 11px; color: #666; }
    .popup-coords { font-size: 10px; color: #999; margin-top: 4px; }
  </style>
</head>
<body>
  <div id="debug">Chargement...</div>
  <div id="map"></div>
  <script>
    console.log('🗺️ Leaflet script started');
    const debugEl = document.getElementById('debug');
    
    if (window.ReactNativeWebView) {
      window.ReactNativeWebView.postMessage('Leaflet: initializing');
    }
    
    if (!window.L) {
      debugEl.innerHTML = '❌ Leaflet not loaded';
      if (window.ReactNativeWebView) {
        window.ReactNativeWebView.postMessage('ERROR: Leaflet library failed to load');
      }
    } else {
      try {
        const geoJSON = ${JSON.stringify(markersGeoJSON)};
        const centerLat = ${center.latitude};
        const centerLng = ${center.longitude};
        
        console.log('🗺️ Creating map at', centerLat, centerLng, 'with', geoJSON.length, 'markers');
        debugEl.innerHTML = 'Map: ' + geoJSON.length + ' markers';
        
        const map = L.map('map').setView([centerLat, centerLng], 12);
        
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          attribution: '© OpenStreetMap',
          maxZoom: 19
        }).addTo(map);
        
        // Add markers
        geoJSON.forEach(feature => {
          const coords = feature.geometry.coordinates;
          const props = feature.properties;
          const latlng = [coords[1], coords[0]];
          
          const popupContent = '<div class="popup-title">' + props.title + '</div>' +
            (props.serviceName ? '<div class="popup-service">' + props.serviceName + '</div>' : '') +
            '<div class="popup-coords">📍 ' + coords[1].toFixed(4) + ', ' + coords[0].toFixed(4) + '</div>';
          
          L.circleMarker(latlng, {
            radius: props.isSelected ? 12 : 8,
            fillColor: props.iconColor,
            color: props.isSelected ? '#000' : '#fff',
            weight: props.isSelected ? 3 : 2,
            opacity: 1,
            fillOpacity: 0.8
          }).bindPopup(popupContent).addTo(map);
        });
        
        // Fit bounds
        if (geoJSON.length > 0) {
          const bounds = L.latLngBounds(geoJSON.map(f => {
            const c = f.geometry.coordinates;
            return [c[1], c[0]];
          }));
          map.fitBounds(bounds, { padding: [50, 50] });
        }
        
        setTimeout(() => { 
          map.invalidateSize(true); 
          console.log('✅ Map rendered');
          debugEl.innerHTML = '✅ ' + geoJSON.length + ' markers';
          if (window.ReactNativeWebView) {
            window.ReactNativeWebView.postMessage('SUCCESS: Map rendered with ' + geoJSON.length + ' markers');
          }
          setTimeout(() => { debugEl.style.display = 'none'; }, 3000);
        }, 100);
      } catch (error) {
        console.error('Map error:', error);
        debugEl.innerHTML = '❌ ' + error.message;
        debugEl.style.background = 'rgba(255,0,0,0.8)';
        if (window.ReactNativeWebView) {
          window.ReactNativeWebView.postMessage('ERROR: ' + error.message);
        }
      }
    }
  </script>
</body>
</html>
  `;
};
