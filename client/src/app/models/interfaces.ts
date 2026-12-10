import Feature from "ol/Feature"; // a vector object for geographic features with a geometry and other attribute properties (similar to features in GeoJSON)
import VectorLayer from "ol/layer/Vector";
import VectorSource from "ol/source/Vector"; // it provides a source of features for vector layers


export interface EditLayer{
  defaultSRS: string,
  geometryType: "Multi" | "Line" | "Polygon" | "Point" | "MultiPolygon" | "MultiPolygonZ" | "MultiPoint",
  layerName: string,
  layerTitle: string,
  operations: string[],
  source: VectorSource
}

export interface SketchLayerDescripton{
  name: string,
  editable: boolean,
  showDefaultFields: boolean
}

export interface EditedFeature{
  layer: VectorLayer
  feature: Feature
}
  
export interface CustomDialogDescription{
  layerName: string,
  header: string,
  handler: (layer: VectorLayer, feature: Feature) => void
}
  
export interface DialogClosedEvent{
  layerName: string,
  isAborted: boolean,
}
  