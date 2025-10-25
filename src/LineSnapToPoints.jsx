import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

const LineSnapToPoints = () => {
  const mapRef = useRef(null);
  const tempLine = useRef(null);
  const startPoint = useRef(null);

  // Dummy existing points
  const existingPoints = [
    { id: 'P1', latlng: L.latLng(22.7196, 75.8577) },
    { id: 'P2', latlng: L.latLng(22.7210, 75.8590) },
    { id: 'P3', latlng: L.latLng(22.7180, 75.8580) }
  ];

  useEffect(() => {
    if (mapRef.current) return; 
    const map = L.map('map').setView([22.7196, 75.8577], 16);
    mapRef.current = map;

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png').addTo(map);

    // 1. Show existing points on map
    existingPoints.forEach((p) => {
      const marker = L.circleMarker(p.latlng, {
        radius: 6,
        color: 'green',
        fillColor: 'lightgreen',
        fillOpacity: 1
      })
        .addTo(map)
        .bindPopup(p.id);

      marker.on('click', () => {
        startPoint.current = p.latlng;
        console.log('Start point selected:', p.id);

        // Start temp line
        if (!tempLine.current) {
          tempLine.current = L.polyline([p.latlng, p.latlng], {
            color: 'gray',
            dashArray: '5, 5'
          }).addTo(map);
        }

        // Update mousemove to follow cursor
        map.on('mousemove', handleMouseMove);
        map.once('click', handleClickToEnd);
      });
    });

    // 2. Follow cursor with dashed line
    const handleMouseMove = (e) => {
      if (tempLine.current && startPoint.current) {
        tempLine.current.setLatLngs([startPoint.current, e.latlng]);
      }
    };

    // 3. Click to end line
    const handleClickToEnd = (e) => {
      map.off('mousemove', handleMouseMove);

      const endPoint = e.latlng;

      const nearest = findNearbyPoint(endPoint, existingPoints, 20);
      const finalEnd = nearest ? nearest.latlng : endPoint;

      // Draw solid final line
      L.polyline([startPoint.current, finalEnd], { color: 'red' }).addTo(map);

      console.log("From → To", startPoint.current, finalEnd);

      // Cleanup
      if (tempLine.current) {
        map.removeLayer(tempLine.current);
        tempLine.current = null;
      }

      startPoint.current = null;
    };

    const findNearbyPoint = (latlng, list, maxDist = 50) => {
      let closest = null;
      let minDist = Infinity;

      for (let obj of list) {
        const dist = latlng.distanceTo(obj.latlng);
        if (dist <= maxDist && dist < minDist) {
          closest = obj;
          minDist = dist;
        }
      }
      return closest;
    };
  }, []);

  return <div id="map" style={{ height: '600px' }} />;
};


export default LineSnapToPoints;
