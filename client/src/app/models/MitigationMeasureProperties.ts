import { LineString, Polygon } from "ol/geom";

export interface MitigationMeasureProperties {
    typeMeasure: string,
    type: "LineString" | "Polygon",
    description?: string,
    purpose?: string,
    geometry: LineString | Polygon,
    length?: number,
    height?: number,
    width?: number,
    area?: number,
    depth?: number,
    storageCapacity?: number
  }