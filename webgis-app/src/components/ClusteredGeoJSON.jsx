import { useEffect, useRef } from 'react';
import { useMap } from 'react-leaflet';
import L from 'leaflet';
import { MarkerClusterGroup } from 'leaflet.markercluster';
import 'leaflet.markercluster/dist/MarkerCluster.Default.css';

/**
 * Renders a GeoJSON point layer inside a theme-colored Leaflet MarkerClusterGroup.
 * Aggregates nearby points at lower zoom levels and expands/spiderfies on zoom in.
 */
const ClusteredGeoJSON = ({
  data,
  pane = 'infraPointsPane',
  pointToLayer,
  onEachFeature,
  clusterColor = '#1e3a8a',
  maxClusterRadius = 44,
  disableClusteringAtZoom = 16,
}) => {
  const map = useMap();
  const pointToLayerRef = useRef(pointToLayer);
  const onEachFeatureRef = useRef(onEachFeature);

  useEffect(() => {
    pointToLayerRef.current = pointToLayer;
  }, [pointToLayer]);

  useEffect(() => {
    onEachFeatureRef.current = onEachFeature;
  }, [onEachFeature]);

  useEffect(() => {
    if (!map || !data) return;

    const clusterGroup = new MarkerClusterGroup({
      clusterPane: pane,
      maxClusterRadius,
      disableClusteringAtZoom,
      spiderfyOnMaxZoom: true,
      showCoverageOnHover: false,
      zoomToBoundsOnClick: true,
      removeOutsideVisibleBounds: true,
      animate: true,
      spiderLegPolylineOptions: {
        weight: 1.5,
        color: clusterColor,
        opacity: 0.75,
      },
      iconCreateFunction: (cluster) => {
        const count = cluster.getChildCount();
        const size = count >= 50 ? 40 : count >= 15 ? 34 : 28;
        const fontSize = count >= 50 ? 13 : count >= 15 ? 12 : 11;
        return L.divIcon({
          html: `<div class="theme-cluster-bubble" style="--cluster-bg:${clusterColor};width:${size}px;height:${size}px;font-size:${fontSize}px;"><span>${count}</span></div>`,
          className: 'theme-cluster-icon',
          iconSize: L.point(size, size),
          iconAnchor: L.point(size / 2, size / 2),
        });
      },
    });

    const geoLayer = L.geoJSON(data, {
      pane,
      pointToLayer: (feature, latlng) =>
        pointToLayerRef.current ? pointToLayerRef.current(feature, latlng) : L.marker(latlng),
      onEachFeature: (feature, layer) => {
        if (onEachFeatureRef.current) onEachFeatureRef.current(feature, layer);
      },
    });

    clusterGroup.addLayer(geoLayer);
    map.addLayer(clusterGroup);

    return () => {
      map.removeLayer(clusterGroup);
      clusterGroup.clearLayers();
    };
  }, [map, data, pane, clusterColor, maxClusterRadius, disableClusteringAtZoom]);

  return null;
};

export default ClusteredGeoJSON;
