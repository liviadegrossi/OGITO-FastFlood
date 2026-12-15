import { AfterViewChecked, AfterViewInit, Component, EventEmitter, OnDestroy, OnInit, Output } from '@angular/core';
import { MatSnackBar, MatSnackBarRef } from '@angular/material/snack-bar';
import { MatDialog } from '@angular/material/dialog';
import { Subscription } from 'rxjs';
import { Map, View } from 'ol';
import OSM  from 'ol/source/OSM.js';
import Feature from 'ol/Feature';
import Overlay from 'ol/Overlay.js';
import { fromLonLat } from 'ol/proj';
import VectorSource from 'ol/source/Vector';
import VectorLayer from 'ol/layer/Vector';
import TileLayer from 'ol/layer/Tile';
import ImageLayer from 'ol/layer/Image';
import Geolocation from 'ol/Geolocation.js';
import {
  defaults as defaultInteractions,
  DragPan,
  DragRotate,
  DragZoom,
  Draw,
  PinchRotate,
  PinchZoom,
  Snap,
} from 'ol/interaction';
import { LineString, MultiLineString, MultiPolygon, Polygon } from 'ol/geom';
import { Fill, Stroke, Style } from 'ol/style';
import { createBox } from 'ol/interaction/Draw';
import WebGLTileLayer from 'ol/layer/WebGLTile.js';
import { ImageWMS, VectorTile, GeoTIFF } from 'ol/source';
import VectorTileLayer from 'ol/layer/VectorTile';
import MVT from 'ol/format/MVT.js';
import WMSCapabilities from 'ol/format/WMSCapabilities.js';
import GeoJSON from 'ol/format/GeoJSON';
import { OpenLayersService } from '../services/open-layers.service';
import { FastFloodService } from '../services/fastflood.service';
import { GeotiffProcessingService } from '../services/geotiff-processing.service';
import { MitigationMeasurePropertiesComponent } from '../mitigation-measure-properties/mitigation-measure-properties.component';
import { ElevationComponent } from '../elevation/elevation.component';
import { FloodCategoriesComponent } from '../flood-categories/flood-categories.component';
import { MitigationMeasures } from '../models/MitigationMeasures';
import { MitigationMeasureProperties } from '../models/MitigationMeasureProperties';
import { Scenarios } from '../models/Scenarios';
import { TypeLayers } from '../models/TypeLayers';
import { ElevationDatasets } from '../models/ElevationDatasets';
import { isEmpty } from 'fp-ts/lib/Array';
import shpwrite from '@mapbox/shp-write';
import { saveAs } from 'file-saver';
import { AppconfigService } from '../config/appconfig.service';


@Component({
    selector: 'app-map',
    templateUrl: './map.component.html',
    styleUrls: ['./map.component.scss'],
    standalone: false
})

export class MapComponent implements OnInit, OnDestroy, AfterViewInit, AfterViewChecked {
  
  @Output() updateLayerList = new EventEmitter<any>();
  
  // Base scenario
  map: Map = new Map();
  view: View = new View();
  userLocation: Geolocation = new Geolocation({projection: 'EPSG:3857'});

  // Second scenario
  mapSecond: Map = new Map();
  viewSecond: View = new View();

  // flood level categories
  floodCategory: number[] = [0, 0.05, 0.5, 1.0, 10.0];

  // Layers
  sketchMeasureLayer: VectorLayer = new VectorLayer();
  mitigationMeasureLayer: VectorLayer = new VectorLayer();
  floodExtentFirst: WebGLTileLayer = new WebGLTileLayer();
  floodExtentSecond: WebGLTileLayer = new WebGLTileLayer();
  floodExtentThird: WebGLTileLayer = new WebGLTileLayer();
  floodDepth: WebGLTileLayer = new WebGLTileLayer();
  studyArea: VectorLayer = new VectorLayer();
  currentLayer: VectorLayer = new VectorLayer();
  catchmentBoundary: VectorTileLayer = new VectorTileLayer();
  demAhnCapabilities: WMSCapabilities = new WMSCapabilities();
  dtmAHN: ImageLayer<ImageWMS> = new ImageLayer<ImageWMS>();
  ahnServiceURL: string = '';
  featureToBeDeleted: Feature = new Feature();

  // Layers of the second scenario
  sketchMeasureLayerSecond: VectorLayer = new VectorLayer();
  mitigationMeasureLayerSecond: VectorLayer = new VectorLayer();
  floodExtentFirstSecond: WebGLTileLayer = new WebGLTileLayer();
  floodExtentSecondSecond: WebGLTileLayer = new WebGLTileLayer();
  floodExtentThirdSecond: WebGLTileLayer  = new WebGLTileLayer();
  studyAreaSecond: VectorLayer = new VectorLayer(); 
  catchmentBoundarySecond: VectorTileLayer = new VectorTileLayer();
  dtmAHNSecond: ImageLayer<ImageWMS> = new ImageLayer<ImageWMS>();
  featureToBeDeletedSecond: Feature = new Feature(); 

  // FastFlood Model parameters
  private mitigationMeasure: MitigationMeasureProperties = {
    typeMeasure: '',
    type: "LineString",
    geometry: new LineString([])
  };
  private rainfallDuration: number = 3; 
  private rainfallIntensity: number = 60; 
  private rainfallDurationSecond: number = 3;
  private rainfallIntensitySecond: number = 60;
  private elevationDataset: string = 'Copernicus'; 
  private elevationResolution: string = '20m'; 
  private simulateFloodExtentRequest: any;
  private activeScenario: string = 'baseScenario'; // the scenario considered when simulating the flood extent

  // Flags
  compareScenarios: boolean = false; // Flag to indicate if the user is comparing scenarios or not
  compareScenariosFlag: boolean = false; // Flag to prevent re-execution (ngAfterViewCheck())
  showLegend: boolean = false; // flag to indicate if the flood extent layer is active or not (shows the legend)
  private studyAreaActive: boolean = false; // flag to indicate if the study area has been defined or not

  // map interactions
  draw!: Draw; 
  snap!: Snap;
  modify: any;
  translate: any;
  pinchZoom: any;
  pinchRotate: any;
  dragPan: any;
  dragRotate: any;
  dragZoom: any;
  dragBox: any;
  dragAndDropInteraction: any;
  dragAndDropLayerCount = 0;
  dragAndDropLayerPrefix = 'Drag & Drop Layer';

  drawMeasureSubs: Subscription = new Subscription();
  simulateFloodExtentSubs: Subscription = new Subscription();
  defineStudyAreaSubs: Subscription = new Subscription();
  defineRainfallEventSubs: Subscription = new Subscription();
  layerVisibilitySubs: Subscription = new Subscription();
  userLocationSubs: Subscription = new Subscription();
  deleteLayerSubs: Subscription = new Subscription();
  elevationDatasetSubs: Subscription = new Subscription();
  downloadLayerSubs: Subscription = new Subscription();
  createSecondScenarioSubs: Subscription = new Subscription();

  // Display the feature information (base scenario)
  popupContainer: HTMLElement = document.createElement('div');
  popupMeasureContent: HTMLElement = document.createElement('div');
  popupStudyAreaContent: HTMLElement = document.createElement('div');
  popupCloser: HTMLAnchorElement = document.createElement('a');
  popup: Overlay = new Overlay({ //CHECK THIS ONE
    element: this.popupContainer,
    autoPan: true,
  });
  // Display the feature information (second scenario)
  popupContainerSecond: HTMLElement = document.createElement('div');
  popupMeasureContentSecond: HTMLElement = document.createElement('div');
  popupStudyAreaContentSecond: HTMLElement = document.createElement('div');
  popupCloserSecond: HTMLAnchorElement = document.createElement('a');
  popupSecond: Overlay = new Overlay({
    element: this.popupContainerSecond,
    autoPan: true,
  });

  snackBarRef?: MatSnackBarRef<any>;

  constructor(
    private service: OpenLayersService, 
    private snackBar: MatSnackBar, 
    public dialog: MatDialog, 
    private fastFloodService: FastFloodService,
    private geotiffProcessingService: GeotiffProcessingService,
    private appSettings: AppconfigService
  ) { } 

  ngOnInit(){

    this.drawMeasureSubs = this.service.drawMeasure$.subscribe({
      /**
      * It enable the user to draw a mitigation measure of the shape type (point, line or polygon)
      * @param typeMeasure specifies the type of mitigation measure (dam, dike, channel, reservoir)
      * @param layerName specifies the name of the layer to which the measure belongs
      * @param scenario specifies the scenario for which the measure is being drawn
      */  
      next: data => {
        if (data != null){ 
          this.drawMitigationMeasureGeometry(data.typeMeasure, data.layerName, data.scenario);
        }
        else this.removeInteractions(Scenarios.BASE_SCENARIO);
      },
      error: err => console.log('Error in drawing mitigation measure geometry', err),
    });

    this.simulateFloodExtentSubs = this.service.simulateFloodExtent$.subscribe({
      /**
       * Subscription to simulate the flood extent for the active scenario
       * @data activeScenario specifies which scenario should be considered in the simulation
       * @data layers is the list of layers to include in the simulation
      */
      next: (data) => {
        this.activeScenario = data.activeScenario; 
        console.log('Active scenario:', this.activeScenario);
        this.simulateFloodExtent(data.layers);
      },
      error: (error) => {
        console.error('Error while simulating the flood extent', error);
        this.snackBar.open('Error while simulating the flood extent', 'Ok', {
          horizontalPosition: 'center',
          verticalPosition: 'top',
          duration: 5000,
        });
      }
    });   

    this.defineStudyAreaSubs = this.service.studyArea$.subscribe({
      /**
       * Subscription to draw the study area
       * @param userFlowStart specifies the starting point of the user flow for defining the study area
       * StudyArea represents the first time the study area is being defined
       * Simulation represents the change of the elevation parameters for the study area
      */
      next: data => {
        if(!this.studyAreaActive) { 
          this.studyAreaActive = true;
          this.defineStudyArea(data.userFlowStart);
        } else {
          this.snackBar.open('The study area has already been defined', 'Ok', {
            horizontalPosition: 'center',
            verticalPosition: 'top',
            duration: 5000,
          });
        }
      },
      error: err => {
        console.error('Error while defining the study area.', err); 
        this.snackBar.open('Error while defining the study area', 'Ok', {
          horizontalPosition: 'center',
          verticalPosition: 'top',
          duration: 5000,
        });}
    });
    
    this.defineRainfallEventSubs = this.service.rainfallEvent.subscribe({
      /**
       * Subscription to define the rainfall event for the active scenario
       * @param duration specifies the duration of the rainfall event
       * @param intensity specifies the intensity of the rainfall event
       * @param scenario specifies the scenario for which the rainfall event is being defined
      */
      next: data => {
        if(data.scenario){
          this.setRainfallEvent(data.duration, data.intensity, data.scenario);
        } else {
          this.setRainfallEvent(data.duration, data.intensity);
        }
      },
      error: err => {
        console.error('Error while defining the rainfall event', err);
        this.snackBar.open('Error while defining the rainfall event', 'Ok', {
          horizontalPosition: 'center',
          verticalPosition: 'top',
          duration: 5000,
        });
      }
    });

    this.layerVisibilitySubs = this.service.layerVisibility$.subscribe({
      /**
       * Subscription to update the visibility of a specific layer within a scenario
       * @param name specifies the layer title
       * @param selection specifies if the layer should be visible or not
       * @param scenario specifies the scenario to which the layer belongs
       */
      next: data => {this.updateLayerVisibility(data.name, data.selection, data.scenario);},
      error: err => {
        console.error('Error while changing the layer visibility', err);
        this.snackBar.open('Error while changing the layer visibility', 'Ok', {
          horizontalPosition: 'center',
          verticalPosition: 'top',
          duration: 5000,
        });
      }
    });

    this.userLocationSubs = this.service.userCurrentLocation$.subscribe({
      /**
       * Subscription to center the map on the user's current location
      */
      next: () => {
        this.centerToUserLocation();
      },
      error: err => console.error('Error while centering the map on user current location', err)
    });
    
    this.deleteLayerSubs = this.service.deleteLayer$.subscribe({
      /**
       * Subscription to delete a specific layer
       * @param layerTitle specifies the title of the layer to be deleted
      */
      next: (layerTitle) => {
        this.deleteLayer(layerTitle);
      },
      error: (error) => {
        console.log('Error while deleting the layer.', error)
        this.snackBar.open('Error while deleting the layer', 'Ok', {
          horizontalPosition: 'center',
          verticalPosition: 'top',
          duration: 5000,
        });
      }
    });

    this.createSecondScenarioSubs = this.service.createSecondScenario$.subscribe({
      /**
       * Subscription to create the second scenario for comparison
       * @param scenarioAssumption contains the scenario assumption 
       * Precipitation scenario: keeps the same mitigation measures and defines a new rainfall event
       * Mitigation measure scenario: keeps the same rainfall event and defines new mitigation measures
       */
      next: (data) => {
        
        if(!this.compareScenarios){
          this.compareScenarios = true; 
          this.compareScenariosFlag = true; 
  
          (data.scenarioAssumption === 'precipitationScenario') ? 
          this.initializeSecondScenario(data.scenarioAssumption, data.rainfallIntensity, data.rainfallDuration) : 
          this.initializeSecondScenario(data.scenarioAssumption)
        }
      },
      error: (error) => {
        console.error('Error while initializing the second scenario.', error);
        this.snackBar.open('Error while creating the second scenario.', 'Ok', {
          horizontalPosition: 'center',
          verticalPosition: 'top',
          duration: 5000,
        });
      }
    });

    this.elevationDatasetSubs = this.service.elevationDataset.subscribe({
      /**
       * Subscription to update the elevation dataset and resolution
       * @param dataset the new elevation dataset to be used in the simulation 
       * @param resolution the new resolution of the elevation dataset
       */
      next: (data) => this.setElevationDataset(data.dataset, data.resolution),
      error: (err) => console.error('Error while updating the elevation dataset and resolution. ', err)
    });

    this.downloadLayerSubs = this.service.downloadLayer.subscribe({
      /**
       * Subscription to download a specific layer from a given scenario
       * @param layers the set of layers to be downloaded
       * @param scenario the scenario from which the layers should be downloaded
      */
      next: (data) => {
        this.downloadLayer(data.layers, data.scenario);
      },
      error: (err) => console.error('Error downloading a layer.', err)
    });

    // Initialize the catchment boundary layer
    this.catchmentBoundary = new VectorTileLayer({
      visible: false,
      zIndex: 2,
      source: new VectorTile({
        format: new MVT(),
        url: 'https://pmtiles.fastflood.workers.dev/catchments.pmtiles/{z}/{x}/{y}.mvt',
      }),
      updateWhileAnimating: true,
      style: this.setStyle('Catchments'),
    });

  }

  ngAfterViewInit() {

    this.initializeMap();
    this.initializeLayers(); 
    this.centerToUserLocation();
    this.initializePopupBaseScenario();

  }

  ngAfterViewChecked() {
    /**
     * Sets the map targets for the base and second scenario containers if comparing scenarios.
     * This ensures that the maps are correctly displayed in their respective HTML containers.
    */

    if(this.compareScenariosFlag){
    
      // Set a new layout for the map containers
      this.mapSecond.setTarget('mapSecondScenario');
      this.map.setTarget('mapBaseScenario');

      this.compareScenariosFlag = false; // Flag to prevent this re-execution
      this.initializePopUpSecondScenario();
    }
  }

  ngOnDestroy() {
    /**
     * Unsubscribe all the subscriptions to prevent memory leak
    */
    const subscriptions = new Subscription();
    subscriptions.unsubscribe();
  }

  initializeMap() {
    // Initialize the map with the default view and the OpenStreetMap as the base layer
    this.map = new Map({
      layers: [
        new TileLayer({source: new OSM()}),
      ],
      view: new View({
        center: fromLonLat([0.0, 0.0]), // transforms the coordinates from WGS84 (EPSG:4326) to Web Mercator (EPSG:3857)
        projection: 'EPSG:3857', // the default projection is EPSG:3857 (Web Mercator)
        zoom: 1,
        enableRotation: false
      }),
      target: 'map'
    });

    // Add existing layers to the map
    this.map.addLayer(this.catchmentBoundary);
  }

  async initializeLayers() {
    
    /** It initializes the variable for each layer type and adds to the map */
    this.studyArea = new VectorLayer({
      visible: false,
      source: new VectorSource({wrapX: false}),
      style: this.setStyle('Study area'),
      zIndex: 3, 
    });
    this.studyArea.set('title', TypeLayers.STUDY_AREA);

    this.floodExtentFirst = new WebGLTileLayer({ zIndex: 4, opacity: 0.7 });
    this.floodExtentSecond = new WebGLTileLayer({ zIndex: 5, opacity: 0.7 });
    this.floodExtentThird = new WebGLTileLayer({ zIndex: 6, opacity: 0.7 });

    this.mitigationMeasureLayer = new VectorLayer({
      visible: false,
      source: new VectorSource({wrapX: false}),
      style: this.setStyle('Mitigation measure'),
      opacity: 0.7,
      zIndex: 8,
    });
    this.mitigationMeasureLayer.set('title', TypeLayers.MITIGATION_MEASURE);

    this.sketchMeasureLayer = new VectorLayer({
      visible: false,
      source: new VectorSource({wrapX: false}),
      style: this.setStyle('Sketch measure'),
      opacity: 0.7,
      zIndex: 7,
    });
    this.sketchMeasureLayer.set('title', TypeLayers.SKETCH_MEASURE);

    this.catchmentBoundary = new VectorTileLayer({
      visible: false,
      zIndex: 2,
      source: new VectorTile({
        format: new MVT(),
        url: 'https://pmtiles.fastflood.workers.dev/catchments.pmtiles/{z}/{x}/{y}.mvt',
      }),
      updateWhileAnimating: true,
      style: this.setStyle('Catchments'),
    });
    this.catchmentBoundary.set('title', TypeLayers.CATCHMENT);

    this.demAhnCapabilities = new WMSCapabilities();

    await fetch('https://service.pdok.nl/rws/ahn/wms/v1_0?SERVICE=WMS&request=GetCapabilities')
    .then((response) => response.text())
    .then((capabilities) => {
      const capabilitiesResult = this.demAhnCapabilities.read(capabilities);
      const capability = capabilitiesResult.Capability;
      this.ahnServiceURL = capability.Request.GetMap.DCPType[0].HTTP.Get.OnlineResource; 
    }),

    this.dtmAHN = new ImageLayer({
      source: new ImageWMS({
        url: this.ahnServiceURL,
        params: {
          'LAYERS': 'dtm_05m',
          'CRS': 'EPSG:3857', 
        },
        projection: 'EPSG:3857',
        ratio: 1
      }),
      opacity: 0.7,
      zIndex: 1,
      visible: false,
    });   

    this.map.addLayer(this.studyArea);
    this.map.addLayer(this.floodExtentFirst);
    this.map.addLayer(this.floodExtentSecond);
    this.map.addLayer(this.floodExtentThird);
    this.map.addLayer(this.sketchMeasureLayer);
    this.map.addLayer(this.mitigationMeasureLayer);
    this.map.addLayer(this.catchmentBoundary);
    this.map.addLayer(this.dtmAHN);     

  }

  centerToUserLocation() {
    /**
     * Centers the map on the user's current location.
     * Uses the Geolocation API to track the user's position and updates the map view accordingly.
    */
    
    this.userLocation = new Geolocation({
      tracking: true,
      projection: this.map.getView().getProjection(),
    });

    this.userLocation.once('change:position', () => {
      this.map.getView().setCenter(this.userLocation.getPosition()); // Center the map view to the user's location
      this.map.getView().setZoom(12); // Set a reasonable zoom level for the user's location
      this.userLocation.setTracking(false); // Stop tracking after the first position is obtained
    });
  }

  initializePopupBaseScenario() {
    /**
     * Initializes the popup overlay for displaying mitigation measure information on the map.
     * Filters the popup to show only for features in the mitigation measure layer.
    */
    
    this.popupContainer = (document.getElementById('popup') as HTMLElement);
    // Initialize the popup overlay for the map
    this.popup = new Overlay({
      element: this.popupContainer,
      positioning: 'center-right',
      stopEvent: true, //important!!
      insertFirst: false,
      autoPan: {
        animation: {duration: 300},
      },
    });

    this.popupCloser = (document.getElementById('popup-closer') as HTMLAnchorElement);
    // Set up the click event listener for the popup closer
    this.popupCloser.addEventListener('click', () => {
      this.popup.setPosition(undefined);
      this.popupCloser.blur();
      return false;
    });

    this.popupMeasureContent = (document.getElementById('popup-content') as HTMLElement);
    // Set up the click event listener for the map to show the popup with feature information
    this.map.on('click', (event) => {
            
      this.map.forEachFeatureAtPixel(event.pixel, (feature) => {
        this.popupMeasureContent.innerHTML = `
          <p></p>
          <h3>Mitigation measure information</h3>
          <p>Type of measure: ${feature.getProperties().typeMeasure}</p>
          <p>Length: ${feature.getProperties().length} m</p>
          <p>Height: ${feature.getProperties().height} m</p>`;
        this.popup.setPosition(event.coordinate);
        this.map.addOverlay(this.popup);
        
        // Save the feature information in variables in case the user wants to delete it
        this.featureToBeDeleted = (feature as Feature);                  
      }, 
      {
        // Filters the layers to show the popup only for the mitigation measure layer
        layerFilter: (layer) => { 
          return layer.getProperties().title === TypeLayers.MITIGATION_MEASURE;
        },
        hitTolerance: 10,
      }
      );      
    });
  }

  initializeSecondScenario(scenarioAssumption: string, rainfallIntensity?: number, rainfallDuration?: number){
    /**
     * Initialize the layers for the second scenario based on the scenario assumption
     * @param scenarioAssumption is the assumption for the second scenario (e.g., precipitation assumption or mitigation measure assumption)
     * @param rainfallIntensity is the intensity of the new rainfall event (precipitation assumption)
     * @param rainfallDuration is the duration of the new rainfall event (precipitation assumption)
    */

    this.mapSecond = new Map({
      layers: [
        new TileLayer({source: new OSM()}),
      ],
      view: new View({
        center: this.map.getView().getCenter(), // Center the second scenario map on the same center as the base scenario map
        zoom: this.map.getView().getZoom(), // Set the same zoom level as the base scenario map 
        projection: 'EPSG:3857', // the default projection 
        enableRotation: false
      }),
    });

    // Clone the layers from the base scenario map to the second scenario map
    this.studyAreaSecond = new VectorLayer({
      source: new VectorSource({wrapX: false}),  
      style: this.setStyle('Study area'),
      zIndex: 3,
    });
    this.studyAreaSecond.set('title', TypeLayers.STUDY_AREA);
    this.studyAreaSecond.setSource(this.studyArea.getSource());
    this.studyAreaSecond.setVisible(true);

    this.floodExtentFirstSecond = new WebGLTileLayer({zIndex: 4, opacity: 0.7});
    this.floodExtentSecondSecond = new WebGLTileLayer({ zIndex: 5, opacity: 0.7});
    this.floodExtentThirdSecond = new WebGLTileLayer({ zIndex: 6, opacity: 0.7});

    this.sketchMeasureLayerSecond = new VectorLayer({
      visible: false,
      source: new VectorSource({wrapX: false}),
      style: this.setStyle('Sketch measure'),
      opacity: 0.7,
      zIndex: 7,
    });
    this.sketchMeasureLayerSecond.set('title', TypeLayers.SKETCH_MEASURE);

    this.catchmentBoundarySecond = new VectorTileLayer({
      visible: false,
      zIndex: 2,
      source: new VectorTile({
        format: new MVT(),
        url: 'https://pmtiles.fastflood.workers.dev/catchments.pmtiles/{z}/{x}/{y}.mvt',
      }),
      updateWhileAnimating: true,
      style: this.setStyle('Catchments'),
    });
    this.catchmentBoundarySecond.set('title', TypeLayers.CATCHMENT);

    this.dtmAHNSecond = new ImageLayer({
      source: new ImageWMS({
        url: this.ahnServiceURL,
        params: {
          'LAYERS': 'dtm_05m',
          'CRS': 'EPSG:3857', 
        },
        projection: 'EPSG:3857',
        ratio: 1
      }),
      opacity: 0.7,
      zIndex: 1, 
      visible: false,
    });   

    // Define a new rainfall event and keep the same mitigation measures of the base scenario map
    if(scenarioAssumption === 'precipitationScenario'){
      
      this.rainfallIntensitySecond = (rainfallIntensity) ? rainfallIntensity : 0;
      this.rainfallDurationSecond = (rainfallDuration) ? rainfallDuration : 0;

      // Copy the mitigation measures of the base scenario
      this.mitigationMeasureLayerSecond = new VectorLayer({
        source: new VectorSource({wrapX: false}),
        style: this.setStyle('Mitigation measure'),
        opacity: 0.7,
        zIndex: 8,
      });
      this.mitigationMeasureLayerSecond.set('title', TypeLayers.MITIGATION_MEASURE);


      // Clone the mitigation measure layer from the base scenario map
      const baseSource = this.mitigationMeasureLayer.getSource();
      const secondSource = this.mitigationMeasureLayerSecond.getSource();

      if(baseSource && secondSource) {
        const clonedFeatures = baseSource.getFeatures().map((feature: Feature) => feature.clone());
        secondSource.addFeatures(clonedFeatures);
      }

      this.mitigationMeasureLayerSecond.setVisible(true);

      if(secondSource && secondSource.getFeatures().length > 0) {
        this.service.updateLayerSelection(TypeLayers.MITIGATION_MEASURE, true, Scenarios.SECOND_SCENARIO);
      }
    
    } else { 
      // Define new mitigation measures for the second scenario and keep the same rainfall event of the base scenario map
      
      // Copy the rainfall event of the base scenario
      this.rainfallDurationSecond = this.rainfallDuration;
      this.rainfallIntensitySecond = this.rainfallIntensity;

      // Create a new mitigation measure layer for the second scenario
      this.mitigationMeasureLayerSecond = new VectorLayer({
        source: new VectorSource({wrapX: false}),
        style: this.setStyle('Mitigation measure'),
        opacity: 0.7,
        zIndex: 8,
      });
      this.mitigationMeasureLayerSecond.set('title', TypeLayers.MITIGATION_MEASURE);

      // Let the user know that he/she can draw a new mitigation measure in the second scenario
      this.snackBar.open('Click on the Mitigation Measure in the menu to add a measure.', 'Ok', {
        horizontalPosition: 'center',
        verticalPosition: 'top',
        duration: 5000,
      });

    }

    // Add the layers to the second scenario map
    this.mapSecond.addLayer(this.dtmAHNSecond);
    this.mapSecond.addLayer(this.catchmentBoundary);
    this.mapSecond.addLayer(this.studyAreaSecond);
    this.mapSecond.addLayer(this.floodExtentFirstSecond);
    this.mapSecond.addLayer(this.floodExtentSecondSecond);
    this.mapSecond.addLayer(this.floodExtentThirdSecond);
    this.mapSecond.addLayer(this.sketchMeasureLayerSecond);
    this.mapSecond.addLayer(this.mitigationMeasureLayerSecond);
 
  }

  initializePopUpSecondScenario(){
    /**
     * Initialize the popup for the second scenario map
    */

    this.popupContainerSecond = document.getElementById('popupSecond') as HTMLElement;
    this.popupSecond  = new Overlay({
      element: this.popupContainerSecond,
      positioning: 'center-right',
      stopEvent: true, //important!!
      insertFirst: false,
      autoPan: {
        animation: {duration: 300},
      },
    });

    this.popupCloserSecond = (document.getElementById('popup-closer-second') as HTMLAnchorElement);
    this.popupCloserSecond.addEventListener('click', () => {
      this.popupSecond.setPosition(undefined);
      this.popupCloserSecond.blur();
      return false;
    });

    this.popupMeasureContentSecond = document.getElementById('popup-content-second') as HTMLElement;
    this.mapSecond.on('click', (event) => {
      this.mapSecond.forEachFeatureAtPixel(event.pixel, (feature) => {
          this.popupMeasureContentSecond.innerHTML = `
            <p></p>
            <h3>Mitigation measure information</h3>
            <p>Type of measure: ${feature.getProperties().typeMeasure}</p>
            <p>Length: ${feature.getProperties().length} m</p>
            <p>Height: ${feature.getProperties().height} m</p>`;

          this.popupSecond.setPosition(event.coordinate);
          this.mapSecond.addOverlay(this.popupSecond);
          // Save the feature information in variables in case the user wants to delete it
          this.featureToBeDeletedSecond = (feature as Feature);                 
        }, 
        {
          layerFilter: (layer) => { // Filters the layers to show the popup only for the mitigation measure layer
            return layer.getProperties().title === TypeLayers.MITIGATION_MEASURE; 
          },
          hitTolerance: 10,
        }
      );      
    });
  }

  deleteFeature(scenario: String){
    /** 
     * Delete a feature from the mitigation measure layer 
    */
    
    // Confirm with the user if he/she wants to delete the feature indeed
    if(scenario === Scenarios.BASE_SCENARIO){

      if(confirm(`Are you sure you want to delete this ${this.featureToBeDeleted.getProperties().typeMeasure.toLowerCase()}?`)) {
        this.map.removeOverlay(this.popup);
        const source = this.mitigationMeasureLayer.getSource();
        if(!source) return;
        source.removeFeature(this.featureToBeDeleted);
        if(isEmpty(source.getFeatures())) {
          // If there are no more features in the mitigation measure layer, hide the layer
          this.mitigationMeasureLayer.setVisible(false);
          // Notify the layer panel component that the mitigation measure layer has been deleted and its checkbox should be deselected
          this.service.updateLayerSelection(TypeLayers.MITIGATION_MEASURE, false, Scenarios.BASE_SCENARIO);
        }
      }
    } else {

      if(confirm(`Are you sure you want to delete this ${this.featureToBeDeletedSecond.getProperties().typeMeasure.toLowerCase()}?`)) {
        this.mapSecond.removeOverlay(this.popupSecond);
        const source = this.mitigationMeasureLayerSecond.getSource();
        if(!source) return;
        source.removeFeature(this.featureToBeDeletedSecond);
        if(isEmpty(source.getFeatures())) {
          // If there are no more features in the mitigation measure layer, hide the layer
          this.mitigationMeasureLayerSecond.setVisible(false);
          // Notify the layer panel component that the mitigation measure layer has been deleted and its checkbox should be deselected
          this.service.updateLayerSelection(TypeLayers.MITIGATION_MEASURE, false, Scenarios.SECOND_SCENARIO);
        }
      }
    }
  }

  deleteLayer(layerTitle: string){ // TO_DO
    /**
     * Delete the specified layer
     * @param layerTitle The title of the layer to be deleted
    */

    // Delete all the layers related to the study area
    if(layerTitle === TypeLayers.STUDY_AREA){
      this.studyArea.dispose();
      this.floodExtentFirst.dispose();
      this.floodExtentSecond.dispose();
      this.floodExtentThird.dispose();
      this.sketchMeasureLayer.dispose();
      this.mitigationMeasureLayer.dispose();

      // Notify the layer panel component that all layers have been deleted and its checkbox should be deselected
      this.service.updateLayerSelection(TypeLayers.STUDY_AREA, false, Scenarios.BASE_SCENARIO);
      this.service.updateLayerSelection(TypeLayers.FLOOD_EXTENT_FIRST, false, Scenarios.BASE_SCENARIO);
      this.service.updateLayerSelection(TypeLayers.FLOOD_EXTENT_SECOND, false, Scenarios.BASE_SCENARIO);
      this.service.updateLayerSelection(TypeLayers.FLOOD_EXTENT_THIRD, false, Scenarios.BASE_SCENARIO);
      this.service.updateLayerSelection(TypeLayers.SKETCH_MEASURE, false, Scenarios.BASE_SCENARIO);
      this.service.updateLayerSelection(TypeLayers.MITIGATION_MEASURE, false, Scenarios.BASE_SCENARIO);
    
      // When comparing scenarios, also delete the second scenario layers
      if(this.compareScenarios){ 
        this.studyAreaSecond.dispose();
        this.floodExtentFirstSecond.dispose();
        this.floodExtentSecondSecond.dispose();
        this.floodExtentThirdSecond.dispose();
        this.sketchMeasureLayerSecond.dispose();
        this.mitigationMeasureLayerSecond.dispose();
      }
  
      // if the user confirms the deletion, remove the study area flag
      this.studyAreaActive = false;
      this.showLegend = false;

      this.initializeLayers();
    }

    // TO_DO: Implement deletion logic for other layer types 
    
  }

  defineStudyArea(userFlowStart: string) {
    /**
     * Define the bounding box of the study area, which is used to simulate the flood extent
     * @param userFlowStart Indicates where the user flow started ('StudyArea' or 'Simulation')
     * StudyArea represents the first time the study area is being defined
     * Simulation represents the change of the elevation parameters for the study area
    */
   
    this.snackBar.open('Drag to define the study area', 'Ok', {
      horizontalPosition: 'center',
      verticalPosition: 'top',
      duration: 3000,
    });

    this.draw = new Draw({
      source: this.studyArea.getSource() ?? undefined,
      type: 'Circle',
      freehand: true,
      stopClick: true, 
      style: this.setStyle('Study area'),
      geometryFunction: createBox(),
    });

    this.map.addInteraction(this.draw);

    this.draw.on('drawend', async () => {

      //Notify the toolbar component that a study area has been defined
      this.service.updateStudyAreaDefinition(); 

      // Make the study area layer visible
      this.studyArea.setVisible(true); 

      //Ask user to select the dataset and its resolution
      const dialogElevation = this.dialog.open(ElevationComponent, {
        width: '500px',

        //Notify the component where the user flow started
        data: { userFlowStart: userFlowStart }
      }); 
  
      dialogElevation.afterClosed().subscribe((result) => {

        // When the user clicks on cancel when defining the elevation dataset and resolution, the study area is not defined
        if(result === 'Dialog was closed') this.deleteLayer(TypeLayers.STUDY_AREA); 
        else this.setElevationDataset(result.dataset, result.resolution);        

        // If the user flow started in the simulate flood extent functionality
        if(userFlowStart === 'Simulation')
          this.simulateFloodExtent(['Elevation']); //CHANGE HERE TO RECEIVE THE ARRAY WITH LAYERS
      });

      // Notifies the layer panel component that the study area has been defined and its checkbox should be selected
      this.service.updateLayerSelection(TypeLayers.STUDY_AREA, true, Scenarios.BASE_SCENARIO);

      this.map.removeInteraction(this.draw);
    });
  }

  setElevationDataset(dataset: string, resolution: string){
    /**
     * Set the elevation dataset and its resolution
     * @param dataset is the elevation dataset to be used
     * @param resolution is the resolution of the elevation dataset
    */

    switch(dataset) {
      case ElevationDatasets.dataset[0]: { // Copernicus
        this.elevationDataset = 'cop30';
        (resolution) ? this.elevationResolution = resolution : this.elevationResolution = '20m';
        break;
      }
      
      case ElevationDatasets.dataset[1]: { // Current Dutch Elevation (AHN) 
        this.elevationDataset = 'ahn5';
        (resolution) ? this.elevationResolution = resolution : this.elevationResolution = '5m';
        break;
      }

      case ElevationDatasets.dataset[2]: { // US National Elevation
        this.elevationDataset = 'usned';
        (resolution) ? this.elevationResolution = resolution : this.elevationResolution = '10m';
        break;
      }
            
      default: {
        this.elevationDataset = 'cop30';
        (resolution) ? this.elevationResolution = resolution : this.elevationResolution = '20m';
        break;
      }
    }
  }
 
  setRainfallEvent(duration: number, intensity: number, scenario?: string){
    /**
     * Set the rainfall event duration and intensity
     * @param duration is the duration of the rainfall event
     * @param intensity is the intensity of the rainfall event
    */

    if (this.rainfallDuration !== duration || this.rainfallIntensity !== intensity){
      this.snackBar.open('The rainfall event has been defined successfully', 'Ok', {
        horizontalPosition: 'center',
        verticalPosition: 'top',
        duration: 3000,
      });
    }

    switch(scenario){

      case 'Base scenario': {
        this.rainfallDuration = duration;
        this.rainfallIntensity = intensity;
        break;
      }

      case 'Second scenario': {
        this.rainfallDurationSecond = duration;
        this.rainfallIntensitySecond = intensity;
        break;
      }

      default: {
        this.rainfallDuration = duration;
        this.rainfallIntensity = intensity;
        break;
      }
    }
    
  }

  drawMitigationMeasureGeometry(typeMeasure: string, layerTitle: string, scenario: string) {
    /** It enables the user to start drawing a geometry of the shape type
    * @param typeMeasure is a string with the type of measure to be drawn 
    * @param layerTile is the title of the layer in which the new feature will be added
    * @param scenario is the scenario in which the measure will be drawn
    */

    if(layerTitle === 'Sketch measure'){
      if(scenario === Scenarios.BASE_SCENARIO) {
        this.sketchMeasureLayer.setVisible(true);
        this.currentLayer = this.sketchMeasureLayer;
      
      } else { // Second scenario
        this.sketchMeasureLayerSecond.setVisible(true);
        this.currentLayer = this.sketchMeasureLayerSecond;
      }
    }

    if(layerTitle === 'Mitigation measure'){
      if(scenario === Scenarios.BASE_SCENARIO) {
        this.mitigationMeasureLayer.setVisible(true);
        this.currentLayer = this.mitigationMeasureLayer;
      
      } else { // Second scenario
        this.mitigationMeasureLayerSecond.setVisible(true);
        this.currentLayer = this.mitigationMeasureLayerSecond;
      }
    }
    
    // Remove all interactions of the map while the user is drawing a geometry
    this.removeInteractions(scenario); 
  
    try {
      switch (typeMeasure) {
        case MitigationMeasures.DAM: {
          this.draw = new Draw({
            source: this.currentLayer.getSource() ?? undefined,
            type: 'LineString',
            freehand: true,
            stopClick: true, 
            style: this.setStyle(MitigationMeasures.DAM),
          });
          break;
        }
        case MitigationMeasures.DIKE: {
          this.draw = new Draw({
            source: this.currentLayer.getSource() ?? undefined,
            type: 'LineString',
            freehand: true,
            stopClick: true, 
            style: this.setStyle(MitigationMeasures.DIKE),
          });
          break;
        }
        case MitigationMeasures.CHANNEL: {
          this.draw = new Draw({
            source: this.currentLayer.getSource() ?? undefined,
            type: 'LineString',
            freehand: true,
            stopClick: true, 
            style: this.setStyle(MitigationMeasures.CHANNEL),
          });
          break;
        }
        case MitigationMeasures.RESERVOIR: {
          this.draw = new Draw({
            source: this.currentLayer.getSource() ?? undefined,
            type: 'Polygon',
            freehand: true,
            stopClick: true, 
            style: this.setStyle(MitigationMeasures.RESERVOIR),
            // condition: (olBrowserEvent) => {
            //   if (olBrowserEvent.originalEvent.touches) {
            //     return olBrowserEvent.originalEvent.touches.length < 2;
            //   }
            //   return false;
            // },
          });
          break;
        }
      }
      
      // Add the geometry to the appropriate map based on the scenario
      if(scenario === Scenarios.BASE_SCENARIO) this.map.addInteraction(this.draw);
      else this.mapSecond.addInteraction(this.draw);

      // adding snap interaction always after the draw interaction
      this.snap = new Snap({ 
        source: this.currentLayer.getSource() ?? undefined,
      });

      if(scenario === Scenarios.BASE_SCENARIO) this.map.addInteraction(this.snap);
      else this.mapSecond.addInteraction(this.snap);

      this.draw.on('drawend', async (event) => {
        // Request to users additional data related to the mitigation measure recently drawn
        if(layerTitle === 'Mitigation measure'){
          if(event.feature.getProperties().geometry instanceof LineString){
            this.mitigationMeasure = {
              typeMeasure: typeMeasure,
              type: 'LineString',
              geometry: event.feature.getProperties().geometry,
              length: event.feature.getProperties().geometry.getLength(),
            }        
  
          } else if (event.feature.getProperties().geometry instanceof Polygon){
            this.mitigationMeasure = {
              typeMeasure: typeMeasure,
              type: 'Polygon',
              geometry: event.feature.getProperties().geometry,
              area: event.feature.getProperties().geometry.getArea(),
            }        
          }

          const dialogMitigationMeasure = this.dialog.open(MitigationMeasurePropertiesComponent, {
            width: '500px',
            data: {
              mitigationMeasure: this.mitigationMeasure 
            }, 
          }); 
      
          dialogMitigationMeasure.afterClosed().subscribe((result: any) => {
            
            // remove feature from the layer if the user cancels the provision of the mitigation measure properties
            if (result === 'No additional data was provided'){
              this.currentLayer.getSource()?.removeFeature(event.feature);

              if(isEmpty(this.mitigationMeasureLayer.getSource()?.getFeatures() ?? []) && scenario ===  Scenarios.BASE_SCENARIO) {
                // If there are no more features in the mitigation measure layer, hide the layer
                this.mitigationMeasureLayer.setVisible(false);
                // Notify the layer panel component that the mitigation measure layer has been deleted and its checkbox should be deselected
                this.service.updateLayerSelection(TypeLayers.MITIGATION_MEASURE, false, Scenarios.BASE_SCENARIO);
              }

              if(isEmpty(this.mitigationMeasureLayerSecond.getSource()?.getFeatures() ?? []) &&scenario ===  Scenarios.SECOND_SCENARIO) {
                // If there are no more features in the mitigation measure layer, hide the layer
                this.mitigationMeasureLayerSecond.setVisible(false);
                // Notify the layer panel component that the mitigation measure layer has been deleted and its checkbox should be deselected
                this.service.updateLayerSelection(TypeLayers.MITIGATION_MEASURE, false, Scenarios.SECOND_SCENARIO);
              }

            } else {

              switch (result.typeMeasure){
                case MitigationMeasures.DAM:{
                  event.feature.setProperties({'typeMeasure': result.typeMeasure});
                  event.feature.setProperties({'length': result.length});
                  event.feature.setProperties({'height': result.height});
                  event.feature.setStyle(this.setStyle(MitigationMeasures.DAM));
                  break;
                }
                case MitigationMeasures.DIKE: {
                  event.feature.setProperties({'typeMeasure': result.typeMeasure});
                  event.feature.setProperties({'length': result.length});
                  event.feature.setProperties({'height': result.height});
                  event.feature.setStyle(this.setStyle(MitigationMeasures.DIKE));
                  break;
                }
                case MitigationMeasures.CHANNEL: {
                  event.feature.setProperties({'typeMeasure': result.typeMeasure});
                  event.feature.setProperties({'length': result.length});
                  event.feature.setProperties({'height': result.depth});
                  event.feature.setStyle(this.setStyle(MitigationMeasures.CHANNEL))
                  break;
                }
                case MitigationMeasures.RESERVOIR: {
                  event.feature.setProperties({'typeMeasure': result.typeMeasure});
                  event.feature.setProperties({'area': result.area});
                  event.feature.setProperties({'height': result.depth});
                  event.feature.setStyle(this.setStyle(MitigationMeasures.RESERVOIR));
                  break;
                }
              }
            }
          });
        }

        if(scenario === Scenarios.BASE_SCENARIO) this.map.removeInteraction(this.draw);
        else this.mapSecond.removeInteraction(this.draw);

        if(scenario === Scenarios.BASE_SCENARIO){
          // Notifies the layer panel component that a measure has been created/sketched and the layer's checkbox should be selected
          if(layerTitle === TypeLayers.MITIGATION_MEASURE) this.service.updateLayerSelection(TypeLayers.MITIGATION_MEASURE, true, Scenarios.BASE_SCENARIO);
          if(layerTitle === TypeLayers.SKETCH_MEASURE) this.service.updateLayerSelection(TypeLayers.SKETCH_MEASURE, true, Scenarios.BASE_SCENARIO);
        
        } else { // Second scenario

          // Notifies the layer panel component that a measure has been created/sketched and the layer's checkbox should be selected
          if(layerTitle === TypeLayers.MITIGATION_MEASURE) this.service.updateLayerSelection(TypeLayers.MITIGATION_MEASURE, true, Scenarios.SECOND_SCENARIO);
          if(layerTitle === TypeLayers.SKETCH_MEASURE) this.service.updateLayerSelection(TypeLayers.SKETCH_MEASURE, true, Scenarios.SECOND_SCENARIO);
        }
        

        // adding the interactions that were stopped when drawing
        const drawnGeometryType = event.feature.getGeometry()?.getType();
        if (drawnGeometryType === 'LineString' || drawnGeometryType === 'Polygon') {
          setTimeout(() => {
            this.addDragPinchInteractions();
          }, 500);
        }  

      });
      
    } catch (e) {
      console.log('Error adding draw interactions', e);
    }    
  }

  setStyle(type: string) {
    /** Set the drawing style of the mitigation measure depending on if it is a sketch or not 
     * @param layerTitle represents the type of mitigation measure being drawn (sketch or not)
    */

    switch(type){

      case MitigationMeasures.DAM: {
        return new Style({ 
          stroke: new Stroke({
            color: 'rgba(214, 2, 182, 0.7)',
            width: 4,
            lineDash: undefined,
          })
        });
      }

      case MitigationMeasures.DIKE: {
        return new Style({ 
          stroke: new Stroke({
            color: 'rgba(214, 189, 2, 0.7)',
            width: 4,
            lineDash: undefined,
          })
        });
      }

      case MitigationMeasures.CHANNEL: {
        return new Style({ 
          stroke: new Stroke({
            color: 'rgba(2, 2, 214, 0.7)',
            width: 4,
            lineDash: undefined,
          })
        }); 
      }

      case MitigationMeasures.RESERVOIR: {
        return new Style({ 
          fill: new Fill({
            color: 'rgba(0, 128, 0, 0.3)',
          }),
          stroke: new Stroke({
            color: 'rgba(0, 128, 0, 0.7)',
            width: 4,
            lineDash: undefined,
          })
        });  
      }

      case 'Sketch measure': {
        return new Style({
          fill: new Fill({
            color: 'rgba(255, 128, 0, 0.3)',
          }),
          stroke: new Stroke({
            color: 'rgba(255, 128, 0, 0.7)',
            width: 4,
            lineDash: undefined,
          })
        }); 
      }
      
      case 'Catchments': {
        return new Style({
          fill: new Fill({
            color: 'rgba(255, 255, 255, 0.0)',
          }),
          stroke: new Stroke({
            color: 'rgba(0, 0, 0, 0.7)',
            width: 3,
            lineDash: undefined,
          })
        });    
      }
      
      case 'Study area': {
        return new Style({
          fill: new Fill({
            color: 'rgba(255, 255, 255, 0.0)',
          }),
          stroke: new Stroke({
            color: 'rgba(0, 0, 0, 0.7)',
            width: 4,
            lineDash: undefined,
          })
        });    
      }
    }
  }

  async simulateFloodExtent(layers: Array<string>) {

    /**
     * Simulate the flood extent for a given study area
     * @param layers is an array of strings with the layers to be included in the simulation
    */

    let geotiffUrl = '';
    console.log('Simulating flood extent for layers:', layers);

    // Notify the user that the simulation is running in the background
    this.snackBarRef = this.snackBar.open('Please wait until the simulation completes', '', {
      horizontalPosition: 'center',
      verticalPosition: 'top',
      duration: 50000
    });

    // Create the request body (JSON)
    const requestBody = this.formatRequestBodyFastFloodAPI(layers);
    console.log('Request body for FastFlood API:', requestBody);

    // Request the FastFlood service to simulate the flood extent
    this.fastFloodService.simulateFloodExtent(requestBody).subscribe({
      next: (response) => {
        console.log('Flood simulation response:', response);
        geotiffUrl = response.data?.floodExtentUrl;
      },
      error: (err) => {
        console.error('Error while simulating the flood extent.', err); 
        this.snackBarRef?.dismiss(); // Dismiss the notification when an error occurs
        this.snackBar.open('Error while simulating the flood extent', 'Ok', { 
          horizontalPosition: 'center', 
          verticalPosition: 'top',
          duration: 5000,
        });
      },
      // When the flood simulation completes successfully, dismiss the notification
      complete: () => this.snackBarRef?.dismiss()
    });
  }

  formatRequestBodyFastFloodAPI(layers: string[]): any{
    /**
     * Format the request body for the flood simulation API
     * @param layers is an array of strings with the layers to be included in the simulation
    */

    let requestBody = '';
    let precipitation;

    requestBody = '{';
    
    layers.forEach(layer => {

      if(layer === TypeLayers.STUDY_AREA){

        const studyAreaDefinition = `"d_dem": {
          "bbox": ${JSON.stringify(this.studyArea.getSource()?.getExtent())},
          "elevation_model_name": "${this.elevationDataset}",
          "resolution": "${this.elevationResolution}"
        }`;
        requestBody += studyAreaDefinition;
      }
      
      if(layer === TypeLayers.PRECIPITATION){
        if(this.activeScenario === Scenarios.BASE_SCENARIO){
          precipitation = `, "dur": ${this.rainfallDuration}, "rain": ${this.rainfallIntensity}`;
        } else {
          precipitation = `, "dur": ${this.rainfallDurationSecond}, "rain": ${this.rainfallIntensitySecond}`
        }
        
        requestBody += precipitation;
      }
      
      if(layer === TypeLayers.MITIGATION_MEASURE){

        // There are mitigation measures and the active scenario is base scenario
        if(this.activeScenario === Scenarios.BASE_SCENARIO && !isEmpty(this.mitigationMeasureLayer.getSource()?.getFeatures() ?? [])){

          let barriers = `, 
          "barriers": {
            "type":"geojson",
            "geojson": {
              "type": "FeatureCollection",
              "features": [`;
          
          requestBody += barriers;

          // Process all the mitigation measures
          this.mitigationMeasureLayer.getSource()?.getFeatures().forEach((feature, index) => {

            const mitigationMeasure = feature.clone(); // Clone the feature to avoid modifying the original one
            mitigationMeasure.getGeometry().transform('EPSG:3857', 'EPSG:4326'); // Transform the geometry's projection 
            const coordinates = mitigationMeasure.getGeometry().getCoordinates(); 

            if(index >= 1) { // If there is more than one mitigation measure
              requestBody += ', ';
            }

            // Mitigation measure is a dam, dike, or channel
            if(feature.getProperties().typeMeasure === MitigationMeasures.DAM || feature.getProperties().typeMeasure === MitigationMeasures.DIKE ||
              feature.getProperties().typeMeasure === MitigationMeasures.CHANNEL){

              const measure = `
              {
                "type": "Feature",
                "geometry": {
                  "type": "LineString",
                  "coordinates": ${JSON.stringify(coordinates)}
                },
                "properties": {
                  "height": ${feature.getProperties().height} 
                }
              }`;

              // Add the measure to the request body
              requestBody += measure;
            }

            // Mitigation measure is a reservoir
            if(feature.getProperties().typeMeasure === MitigationMeasures.RESERVOIR){

              const measure = `
              {
                "type": "Feature",
                "geometry": {
                  "type": "MultiLineString",
                  "coordinates": ${JSON.stringify(coordinates)}
                },
                "properties": {
                  "height": ${feature.getProperties().height} 
                }
              }`;

              // Add the measure to the request body
              requestBody += measure;
            }
          });

        } else if(this.activeScenario === Scenarios.SECOND_SCENARIO && !isEmpty(this.mitigationMeasureLayerSecond.getSource()?.getFeatures() ?? [])) {
          // There are mitigation measures and the active scenario is second scenario

          let barriers = `, 
          "barriers": {
            "type":"geojson",
            "geojson": {
              "type": "FeatureCollection",
              "features": [`;
          
          requestBody += barriers;

          // Process all the mitigation measures
          this.mitigationMeasureLayerSecond.getSource()?.getFeatures().forEach((feature, index) => {

            const mitigationMeasure = feature.clone(); // Clone the feature to avoid modifying the original one
            mitigationMeasure.getGeometry().transform('EPSG:3857', 'EPSG:4326'); // Transform the geometry's projection 
            const coordinates = mitigationMeasure.getGeometry().getCoordinates(); 

            if(index >= 1) { // If there is more than one mitigation measure
              requestBody += ', ';
            }

            // Mitigation measure is a dam, dike, or channel
            if(feature.getProperties().typeMeasure === MitigationMeasures.DAM || feature.getProperties().typeMeasure === MitigationMeasures.DIKE ||
              feature.getProperties().typeMeasure === MitigationMeasures.CHANNEL){

              const measure = `
              {
                "type": "Feature",
                "geometry": {
                  "type": "LineString",
                  "coordinates": ${JSON.stringify(coordinates)}
                },
                "properties": {
                  "height": ${feature.getProperties().height} 
                }
              }`;

              // Add the measure to the request body
              requestBody += measure;
            }

            // Mitigation measure is a reservoir
            if(feature.getProperties().typeMeasure === MitigationMeasures.RESERVOIR){

              const measure = `
              {
                "type": "Feature",
                "geometry": {
                  "type": "MultiLineString",
                  "coordinates": ${JSON.stringify(coordinates)}
                },
                "properties": {
                  "height": ${feature.getProperties().height} 
                }
              }`;

              // Add the measure to the request body
              requestBody += measure;
            }
          });
        }

          requestBody += `]}}`;

      } // Mitigation Measure
    });

    requestBody += '}';
    this.simulateFloodExtentRequest = JSON.parse(requestBody);

    return requestBody;
  }

  async retrieveFloodExtent(geotiffUrl: string) {
    /**
     * Retrieve the resulting GeoTIFF file with the flood extent and set the flood extent layer on the map
     * @param geotiffUrl is the URL to the GeoTIFF file with the flood extent
    */

    let layer: string = '';
    const uniqueSuffix = Date.now().toString();
  
    //const floodExtentUrl = this.appSettings.getAppConfig().floodExtentService;

    // Determine which flood extent layer to update based on the active scenario and available layers
    if(this.activeScenario === Scenarios.BASE_SCENARIO) {
      if (this.floodExtentFirst.getSource() === null) { layer = 'floodExtentFirst'; }
      else if(this.floodExtentSecond.getSource() === null) { layer = 'floodExtentSecond'; }
      else { layer = 'floodExtentThird'; }

    } else { // Second scenario
      if (this.floodExtentFirstSecond.getSource() === null) { layer = 'floodExtentFirstSecond'; }
      else if(this.floodExtentSecondSecond.getSource() === null) { layer = 'floodExtentSecondSecond'; }
      else { layer = 'floodExtentThirdSecond'; }
    }

    // Retrieve the GeoTIFF file for the determined layer 
    this.fastFloodService.retrieveGeotiffFile(geotiffUrl, layer + '_' + uniqueSuffix).subscribe({
      next: (response) => {
        console.log('Retrieve GeoTIFF response:', response);
        
        switch(layer) {
          case 'floodExtentFirst': {

            this.floodExtentFirst.setSource(new GeoTIFF({
              sources: [{
                url: response.data.url
              }],
            }));
            this.floodExtentFirst.setProperties({'file': 'whout' + layer + '_' + uniqueSuffix + '.tif'}); 
            this.floodExtentFirst.setVisible(true);

            this.showLegend = true;

            // Set the flood extent metadata for the first flood extent layer
            this.setFloodExtentMetadata('floodExtentFirst', this.simulateFloodExtentRequest);

            // Notifies the layer panel component that the flood extent has been defined and the checkbox should be selected
            this.service.updateLayerSelection(TypeLayers.FLOOD_EXTENT_FIRST, true, Scenarios.BASE_SCENARIO);

            break;
          }

          case 'floodExtentSecond': {

            this.floodExtentSecond.setSource(new GeoTIFF({
              sources: [{
                url: response.data.url
              }],
            }));
            this.floodExtentSecond.setProperties({'file': 'whout' + layer + '_' + uniqueSuffix + '.tif'});
            this.floodExtentSecond.setVisible(true);

            this.showLegend = true;

            // Set the flood extent metadata for the second flood extent layer
            this.setFloodExtentMetadata('floodExtentSecond', this.simulateFloodExtentRequest);

            // Notifies the layer panel component that the flood extent has been defined and the checkbox should be selected
            this.service.updateLayerSelection(TypeLayers.FLOOD_EXTENT_SECOND, true, Scenarios.BASE_SCENARIO); 

            break;
          }

          case 'floodExtentThird': {

            this.floodExtentThird.setSource(new GeoTIFF({
              sources: [{
                url: response.data.url
              }],
            }));
            this.floodExtentThird.setProperties({'file': 'whout' + layer + '_' + uniqueSuffix + '.tif'});
            this.floodExtentThird.setVisible(true);

            this.showLegend = true;

            // Set the flood extent metadata for the third flood extent layer
            this.setFloodExtentMetadata('floodExtentThird', this.simulateFloodExtentRequest);

            // Notifies the layer panel component that the flood extent has been defined and the checkbox should be selected
            this.service.updateLayerSelection(TypeLayers.FLOOD_EXTENT_THIRD, true, Scenarios.BASE_SCENARIO); 

            break;
          }

          case 'floodExtentFirstSecond': {
            this.floodExtentFirstSecond.setSource(new GeoTIFF({
              sources: [{
                url: response.data.url
              }],
            }));
            this.floodExtentFirstSecond.setProperties({'file': 'whout' + layer + '_' + uniqueSuffix + '.tif'});
            this.floodExtentFirstSecond.setVisible(true);

            // Set the flood extent metadata for the first-second flood extent layer
            this.setFloodExtentMetadata('floodExtentFirstSecond', this.simulateFloodExtentRequest);

            // Notifies the layer panel component that the flood extent has been defined and the checkbox should be selected
            this.service.updateLayerSelection(TypeLayers.FLOOD_EXTENT_FIRST, true, Scenarios.SECOND_SCENARIO);

            break;
          }
              
          case 'floodExtentSecondSecond': {
            this.floodExtentSecondSecond.setSource(new GeoTIFF({
              sources: [{
                url: response.data.url
              }],
            }));
            this.floodExtentSecondSecond.setProperties({'file': 'whout' + layer + '_' + uniqueSuffix + '.tif'});
            this.floodExtentSecondSecond.setVisible(true);

            // Set the flood extent metadata for the second flood extent layer
            this.setFloodExtentMetadata('floodExtentSecondSecond', this.simulateFloodExtentRequest);

            // Notifies the layer panel component that the flood extent has been defined and the checkbox should be selected
            this.service.updateLayerSelection(TypeLayers.FLOOD_EXTENT_SECOND, true, Scenarios.SECOND_SCENARIO); 

            break;
          }

          case 'floodExtentThirdSecond': {
            this.floodExtentThirdSecond.setSource(new GeoTIFF({
              sources: [{
                url: response.data.url
              }],
            }));
            this.floodExtentThirdSecond.setProperties({'file': 'whout' + layer + '_' + uniqueSuffix + '.tif'});
            this.floodExtentThirdSecond.setVisible(true);

            // Set the flood extent metadata for the third flood extent layer
            this.setFloodExtentMetadata('floodExtentThirdSecond', this.simulateFloodExtentRequest);

            // Notifies the layer panel component that the flood extent has been defined and the checkbox should be selected
            this.service.updateLayerSelection(TypeLayers.FLOOD_EXTENT_THIRD, true, Scenarios.SECOND_SCENARIO);

            break;
          }
        }
      },
      error: (err) => {
        console.error('Error while retrieving the GeoTIFF file:', err);
        this.snackBar.open('Error while retrieving the GeoTIFF file', 'Close', {
          horizontalPosition: 'center', 
          verticalPosition: 'top',
          duration: 5000,
        });
      }
    });
  }

  setFloodExtentMetadata(layer: string, simulationFloodMetadata: any){
    /**
     *  Sets the metadata for the flood extent layer based on the simulation parameters.
     * @param layer is the name of the flood extent layer
     * @param simulationFloodMetadata contains the parameters used for the flood simulation
    */

    let rainfallIntensity: number;
    let rainfallDuration: number;
    let mitigationMeasure: string; 

    // if rainfall event
    if (simulationFloodMetadata.rain === undefined){ rainfallIntensity = 60; rainfallDuration = 3;} 
    else { rainfallDuration = simulationFloodMetadata.dur; rainfallIntensity = simulationFloodMetadata.rain; }

    // if mitigation measures
    if(simulationFloodMetadata.barriers === undefined){mitigationMeasure = 'No mitigation measure has been included.'}
    else {mitigationMeasure = 'The mitigation measures have been included.'}

    // Notify the layer panel the flood extent metadata
    this.service.notifyFloodExtentInformation(
      layer, 
      simulationFloodMetadata.d_dem.elevation_model_name, 
      simulationFloodMetadata.d_dem.resolution, 
      rainfallDuration, 
      rainfallIntensity, 
      mitigationMeasure
    );

  }
  
  updateLayerVisibility(selectedLayer: string, layerSelection: boolean, scenario: string) {
    /**
     * It updates the layer visibility on the map
     * @param selectedLayer is the layer that was clicked to show or hide by the user
     * @param layerSelection specifies whether the user is selecting or unselecting a layer
     * @param scenario specifies which scenario the layer belongs to
     */   

    switch(selectedLayer){

      case (TypeLayers.MITIGATION_MEASURE): {
        if(scenario === Scenarios.BASE_SCENARIO){
          if(!isEmpty(this.mitigationMeasureLayer.getSource()?.getFeatures() ?? [])) this.mitigationMeasureLayer.setVisible(!this.mitigationMeasureLayer.getVisible());
          if(isEmpty(this.mitigationMeasureLayer.getSource()?.getFeatures() ?? []) && layerSelection) { // Otherwise, notifies the user to define the layer
            this.snackBar.open(`The ${selectedLayer.toLocaleLowerCase()} layer has not been defined`, 'Ok', {
              horizontalPosition: 'center',
              verticalPosition: 'top',
              duration: 3000,
            });
          }
        } else { // Second scenario
          if(!isEmpty(this.mitigationMeasureLayerSecond.getSource()?.getFeatures() ?? [])) this.mitigationMeasureLayerSecond.setVisible(!this.mitigationMeasureLayerSecond.getVisible());
          if(isEmpty(this.mitigationMeasureLayerSecond.getSource()?.getFeatures() ?? []) && layerSelection) { // Otherwise, notifies the user to define the layer
            this.snackBar.open(`The ${selectedLayer.toLocaleLowerCase()} layer has not been defined`, 'Ok', {
              horizontalPosition: 'center',
              verticalPosition: 'top',
              duration: 3000,
            });
          }
        }
        break;
      } 

      case TypeLayers.SKETCH_MEASURE: {
        if(scenario === Scenarios.BASE_SCENARIO) {
          if(!isEmpty(this.sketchMeasureLayer.getSource()?.getFeatures() ?? [])) this.sketchMeasureLayer.setVisible(!this.sketchMeasureLayer.getVisible());
          if(isEmpty(this.sketchMeasureLayer.getSource()?.getFeatures() ?? []) && layerSelection) { // Otherwise, notifies the user to define the layer
            this.snackBar.open(`The ${selectedLayer.toLocaleLowerCase()} layer has not been defined`, 'Ok', {
              horizontalPosition: 'center',
              verticalPosition: 'top',
              duration: 3000,
            });
          }
        } else { // Second scenario
          if(!isEmpty(this.sketchMeasureLayerSecond.getSource()?.getFeatures() ?? [])) this.sketchMeasureLayerSecond.setVisible(!this.sketchMeasureLayerSecond.getVisible());
          if(isEmpty(this.sketchMeasureLayerSecond.getSource()?.getFeatures() ?? []) && layerSelection) { // Otherwise, notifies the user to define the layer
            this.snackBar.open(`The ${selectedLayer.toLocaleLowerCase()} layer has not been defined`, 'Ok', {
              horizontalPosition: 'center',
              verticalPosition: 'top',
              duration: 3000,
            });
          }
        }    
        break;
      } 

      case TypeLayers.FLOOD_EXTENT_FIRST: {
        if(scenario === Scenarios.BASE_SCENARIO){
          if(this.floodExtentFirst !== undefined) this.floodExtentFirst.setVisible(!this.floodExtentFirst.getVisible());
          if(this.floodExtentFirst === undefined && layerSelection) { // Otherwise, notifies the user to define the layer 
            this.snackBar.open(`The ${selectedLayer.toLocaleLowerCase()} layer has not been defined`, 'Ok', {
              horizontalPosition: 'center',
              verticalPosition: 'top',
              duration: 3000,
            });
          }
        } else { // Second scenario
          if(this.floodExtentFirstSecond !== undefined) this.floodExtentFirstSecond.setVisible(!this.floodExtentFirstSecond.getVisible());
          if(this.floodExtentFirstSecond === undefined && layerSelection) { // Otherwise, notifies the user to define the layer 
            this.snackBar.open(`The ${selectedLayer.toLocaleLowerCase()} layer has not been defined`, 'Ok', {
              horizontalPosition: 'center',
              verticalPosition: 'top',
              duration: 3000,
            });
          }
        }
        break;
      }

      case TypeLayers.FLOOD_EXTENT_SECOND: {
        if(scenario === Scenarios.BASE_SCENARIO){
          if(this.floodExtentSecond !== undefined) this.floodExtentSecond.setVisible(!this.floodExtentSecond.getVisible());
          if(this.floodExtentSecond === undefined && layerSelection) { // Otherwise, notifies the user to define the layer 
            this.snackBar.open(`The ${selectedLayer.toLocaleLowerCase()} layer has not been defined`, 'Ok', {
              horizontalPosition: 'center',
              verticalPosition: 'top',
              duration: 3000,
            });
          }
        } else {
          if(this.floodExtentSecondSecond !== undefined) this.floodExtentSecondSecond.setVisible(!this.floodExtentSecondSecond.getVisible());
          if(this.floodExtentSecondSecond === undefined && layerSelection) { // Otherwise, notifies the user to define the layer 
            this.snackBar.open(`The ${selectedLayer.toLocaleLowerCase()} layer has not been defined`, 'Ok', {
              horizontalPosition: 'center',
              verticalPosition: 'top',
              duration: 3000,
            });
          }
        }
        break;
      } 

      case TypeLayers.FLOOD_EXTENT_THIRD: {
        if(scenario === Scenarios.BASE_SCENARIO){
          if(this.floodExtentThird !== undefined) this.floodExtentThird.setVisible(!this.floodExtentThird.getVisible());
          if(this.floodExtentThird === undefined && layerSelection) { // Otherwise, notifies the user to define the layer 
            this.snackBar.open(`The ${selectedLayer.toLocaleLowerCase()} layer has not been defined`, 'Ok', {
              horizontalPosition: 'center',
              verticalPosition: 'top',
              duration: 3000,
            });
          }
        } else { // Second scenario
          if(this.floodExtentThirdSecond !== undefined) this.floodExtentThirdSecond.setVisible(!this.floodExtentThirdSecond.getVisible());
          if(this.floodExtentThirdSecond === undefined && layerSelection) { // Otherwise, notifies the user to define the layer 
            this.snackBar.open(`The ${selectedLayer.toLocaleLowerCase()} layer has not been defined`, 'Ok', {
              horizontalPosition: 'center',
              verticalPosition: 'top',
              duration: 3000,
            });
          }
        }  
        break;
      } 

      case TypeLayers.STUDY_AREA: {
        if(scenario === Scenarios.BASE_SCENARIO){
          if(!isEmpty(this.studyArea.getSource()?.getFeatures() ?? [])) this.studyArea.setVisible(!this.studyArea.getVisible());
          if(isEmpty(this.studyArea.getSource()?.getFeatures() ?? []) && layerSelection) { 
            this.snackBar.open(`The ${selectedLayer.toLocaleLowerCase()} layer has not been defined`, 'Ok', {
              horizontalPosition: 'center',
              verticalPosition: 'top',
              duration: 3000,
            });
          }
        } else { // Second scenario
          this.studyAreaSecond.setVisible(!this.studyAreaSecond.getVisible());
        }
        break;
      }  

      case TypeLayers.CATCHMENT: {
        if(scenario === Scenarios.BASE_SCENARIO) this.catchmentBoundary.setVisible(!this.catchmentBoundary.getVisible());
        else this.catchmentBoundarySecond.setVisible(!this.catchmentBoundarySecond.getVisible()); // Second scenario
        break;
      }

      case TypeLayers.ELEVATION: {
        if(scenario === Scenarios.BASE_SCENARIO) this.dtmAHN.setVisible(!this.dtmAHN.getVisible());
        else this.dtmAHNSecond.setVisible(!this.dtmAHNSecond.getVisible()); // Second scenario
        break;
      }
    }
  }

  addDragPinchInteractions() { 
    /**
     * Add the drag and pinch interactions to the map
     * It is used when the user is drawing a geometry on the map
    */
   
    try {
      this.map.getInteractions().forEach((interaction) => {
        if (interaction instanceof DragPan || interaction instanceof DragZoom || interaction instanceof DragRotate || 
          interaction instanceof PinchZoom || interaction instanceof PinchRotate) {
          interaction.setActive(true);
        }
      });
      
      if (!this.pinchZoom) {
        this.map.addInteraction(this.pinchZoom); 
      }
      
      if (!this.pinchRotate) {
        this.map.addInteraction(this.pinchRotate); 
      }

    } catch (e) {
      console.log('Error readding Drag/Pinch interactions', e);
    }
  }


  addInteractions(){
    /**
     * Adds the necessary interactions to the map for user interaction.
    */

    try{
      this.map.addInteraction(this.pinchZoom);
      this.map.addInteraction(this.snap);
      this.map.addInteraction(this.dragBox);
      this.map.addInteraction(this.dragPan);
      this.map.addInteraction(this.dragRotate);
      this.map.addInteraction(this.dragZoom);

    } catch (error) { 
      console.error('Error while adding interactions. ', error);
    }
  }

  removeInteractions(scenario: string) {
    /**
     * Remove the interactions to draw, select or move
    */

    try {
      if(scenario === Scenarios.BASE_SCENARIO) {
        this.map.removeInteraction(this.draw);
        this.map.removeInteraction(this.translate);
        this.map.removeInteraction(this.snap);
        this.map.removeInteraction(this.dragBox);
      
      } else {
        this.mapSecond.removeInteraction(this.draw);
        this.mapSecond.removeInteraction(this.translate);
        this.mapSecond.removeInteraction(this.snap);
        this.mapSecond.removeInteraction(this.dragBox);
      }
    } catch (e) {
      console.log('Error removing interactions', e);
    }
  }

  editFloodCategories() {
    /**
     * Requests from the user the new set of the flood categories.
    */

    const dialogEditFloodCategories = this.dialog.open(FloodCategoriesComponent, {
      width: '500px',
    }); 

    dialogEditFloodCategories.afterClosed().subscribe((result) => {

      // Only updates the flood categories if the user has defined new values
      if (result !== undefined){ 
        this.floodCategory[0] = result.category1;
        this.floodCategory[1] = result.category2;
        this.floodCategory[2] = result.category3;
        this.floodCategory[3] = result.category4;
        this.floodCategory[4] = result.category5;

        // Send a request to update the flood categories on the server
        this.updateFloodCategories();
      }
    });
  }

  async updateFloodCategories(){
    /**
     * Update the existing flood extent layers to the new flood categories defined by the user
    */

    // Check if the layers has been defined and update its source for the new categories
    if(this.floodExtentFirst.getSource() !== null) {
      const file = this.floodExtentFirst.getProperties().file;
      this.geotiffProcessingService.convertFloodCategories(file, this.floodCategory).subscribe({
        next: (response) => {
          // Remove the first flood simulation layer of the base scenario
          this.map.removeLayer(this.floodExtentFirst);
          this.floodExtentFirst.dispose();

          // Create a new flood simulation layer with the updated flood categories
          this.floodExtentFirst = new WebGLTileLayer({
            source: new GeoTIFF({
              sources: [{
                url: response.data.url
              }]
            }),
            properties: {'file': file}
          });

          // Add the new flood simulation layer to the map
          this.map.addLayer(this.floodExtentFirst);
        },
        error: (err) => {
          console.error('Error updating flood categories for the first layer:', err);
          this.snackBar.open('Error updating flood categories for the flood extent', 'Ok', {
            horizontalPosition: 'center',
            verticalPosition: 'top',
            duration: 5000,
          });
        }
      });
    }
      
    // Check if the layers has been defined and update its source for the new categories
    if(this.floodExtentSecond.getSource() !== null) {
      const file = this.floodExtentSecond.getProperties().file;

      this.geotiffProcessingService.convertFloodCategories(file, this.floodCategory).subscribe({
        next: (response) => {
          // Remove the first flood simulation layer of the base scenario
          this.map.removeLayer(this.floodExtentSecond);
          this.floodExtentSecond.dispose();

          // Create a new flood simulation layer with the updated flood categories
          this.floodExtentSecond = new WebGLTileLayer({
            source: new GeoTIFF({
              sources: [{
                url: response.data.url
              }]
            }),
            properties: {'file': file}
          });

          // Add the new flood simulation layer to the map
          this.map.addLayer(this.floodExtentSecond);
        },
        error: (err) => {
          console.error('Error updating flood categories for the second layer:', err);
          this.snackBar.open('Error updating flood categories for the flood extent', 'Ok', {
            horizontalPosition: 'center',
            verticalPosition: 'top',
            duration: 5000,
          });
        }
      });
    } 

    // Check if the layers has been defined and update its source for the new categories
    if(this.floodExtentThird.getSource() !== null) {
      const file = this.floodExtentThird.getProperties().file;

      this.geotiffProcessingService.convertFloodCategories(file, this.floodCategory).subscribe({
        next: (response) => {
          // Remove the first flood simulation layer of the base scenario
          this.map.removeLayer(this.floodExtentThird);
          this.floodExtentThird.dispose();

          // Create a new flood simulation layer with the updated flood categories
          this.floodExtentThird = new WebGLTileLayer({
            source: new GeoTIFF({
              sources: [{
                url: response.data.url
              }]
            }),
            properties: {'file': file}
          });

          // Add the new flood simulation layer to the map
          this.map.addLayer(this.floodExtentThird);
        },
        error: (err) => {
          console.error('Error updating flood categories for the third layer:', err);
          this.snackBar.open('Error updating flood categories for the flood extent', 'Ok', {
            horizontalPosition: 'center',
            verticalPosition: 'top',
            duration: 5000,
          });
        }
      });
    } 

    if(this.compareScenarios) {
      
      if(this.floodExtentFirstSecond.getSource() !== null) {
        const file = this.floodExtentFirstSecond.getProperties().file;
        
        this.geotiffProcessingService.convertFloodCategories(file, this.floodCategory).subscribe({
          next: (response) => {
            // Remove the first flood simulation layer of the base scenario
            this.map.removeLayer(this.floodExtentFirstSecond);
            this.floodExtentFirstSecond.dispose();

            // Create a new flood simulation layer with the updated flood categories
            this.floodExtentFirstSecond = new WebGLTileLayer({
              source: new GeoTIFF({
                sources: [{
                  url: response.data.url
                }]
              }),
              properties: {'file': file}
            });

            // Add the new flood simulation layer to the map
            this.map.addLayer(this.floodExtentFirstSecond);
          },
          error: (err) => {
            console.error('Error updating flood categories for the first second layer:', err);
            this.snackBar.open('Error updating flood categories for the flood extent', 'Ok', {
              horizontalPosition: 'center',
              verticalPosition: 'top',
              duration: 5000,
            });
          }
        });
      }

      if(this.floodExtentSecondSecond.getSource() !== null) {
        const file = this.floodExtentSecondSecond.getProperties().file;
        
        this.geotiffProcessingService.convertFloodCategories(file, this.floodCategory).subscribe({
          next: (response) => {
            // Remove the first flood simulation layer of the base scenario
            this.map.removeLayer(this.floodExtentSecondSecond);
            this.floodExtentSecondSecond.dispose();

            // Create a new flood simulation layer with the updated flood categories
            this.floodExtentSecondSecond = new WebGLTileLayer({
              source: new GeoTIFF({
                sources: [{
                  url: response.data.url
                }]
              }),
              properties: {'file': file}
            });

            // Add the new flood simulation layer to the map
            this.map.addLayer(this.floodExtentSecondSecond);
          },
          error: (err) => {
            console.error('Error updating flood categories for the second second layer:', err);
            this.snackBar.open('Error updating flood categories for the flood extent', 'Ok', {
              horizontalPosition: 'center',
              verticalPosition: 'top',
              duration: 5000,
            });
          }
        });
      }

      if(this.floodExtentThirdSecond.getSource() !== null) {
        const file = this.floodExtentThirdSecond.getProperties().file;
        this.geotiffProcessingService.convertFloodCategories(file, this.floodCategory).subscribe({
          next: (response) => {
            // Remove the first flood simulation layer of the base scenario
            this.map.removeLayer(this.floodExtentThirdSecond);
            this.floodExtentThirdSecond.dispose();

            // Create a new flood simulation layer with the updated flood categories
            this.floodExtentThirdSecond = new WebGLTileLayer({
              source: new GeoTIFF({
                sources: [{
                  url: response.data.url
                }]
              }),
              properties: {'file': file}
            });

            // Add the new flood simulation layer to the map
            this.map.addLayer(this.floodExtentThirdSecond);
          },
          error: (err) => {
            console.error('Error updating flood categories for the third second layer:', err);
            this.snackBar.open('Error updating flood categories for the flood extent', 'Ok', {
              horizontalPosition: 'center',
              verticalPosition: 'top',
              duration: 5000,
            });
          }
        });
      }
    }
  }     


  async downloadLayer(layers: Array<string>, scenario: string) {

    const floodExtentUrl = this.appSettings.getAppConfig().floodExtent;

    let file: string;
    let polylineFeatures: any;
    let polygonFeatures: any;

    for (let i = 0; i < layers.length; i++){
      
      if(layers[i] === TypeLayers.MITIGATION_MEASURE) { // Download the mitigation measure as two shapefiles (polygon and linestring)

        if(scenario === Scenarios.BASE_SCENARIO){
          // Filter only the mitigation measures that are dam, dike and channel
          polylineFeatures = this.mitigationMeasureLayer.getSource()?.getFeatures().filter(
            feature => feature.getProperties().geometry instanceof LineString || feature.getProperties().geometry instanceof MultiLineString
          );
        } else {
          // Filter only the mitigation measures that are dam, dike and channel
          polylineFeatures = this.mitigationMeasureLayerSecond.getSource()?.getFeatures().filter(
            feature => feature.getProperties().geometry instanceof LineString || feature.getProperties().geometry instanceof MultiLineString
          );
        }
        
        if (polylineFeatures.length > 0) {this.saveFile(polylineFeatures, 'LineString');}

        if(scenario === Scenarios.BASE_SCENARIO){
          // Filter only the mitigation measures that are reservoir
          polygonFeatures = this.mitigationMeasureLayer.getSource()?.getFeatures().filter(
            feature => feature.getProperties().geometry instanceof Polygon || feature.getProperties().geometry instanceof MultiPolygon
          );
        } else {
          // Filter only the mitigation measures that are reservoir
          polygonFeatures = this.mitigationMeasureLayerSecond.getSource()?.getFeatures().filter(
            feature => feature.getProperties().geometry instanceof Polygon || feature.getProperties().geometry instanceof MultiPolygon
          );
        }
        
        if (polygonFeatures.length > 0) {this.saveFile(polygonFeatures, 'Polygon');}
      
      } else { // Download the geotiff files of the flood extent

        // Retrieve the name of the file
        if(layers[i] === TypeLayers.FLOOD_EXTENT_FIRST) {
          if(scenario === Scenarios.BASE_SCENARIO) file = this.floodExtentFirst.getProperties().file; 
          else file = this.floodExtentFirstSecond.getProperties().file; 
        }
        else if(layers[i] === TypeLayers.FLOOD_EXTENT_SECOND) {
          if(scenario === Scenarios.BASE_SCENARIO) file = this.floodExtentSecond.getProperties().file; 
          else file = this.floodExtentSecondSecond.getProperties().file;
        }
        else {
          if(scenario === Scenarios.BASE_SCENARIO) file = this.floodExtentThird.getProperties().file; 
          else file = this.floodExtentThirdSecond.getProperties().file;
        }
        
        await fetch(floodExtentUrl + file.substring(5))
        .then(response => {
          if(!response.ok) {throw new Error('Error exporting the flood extent layer');}

          return response.blob();
        })
        .then(blob => {
          saveAs(blob, file.substring(5));
        })
      }
    }

  }

  private async saveFile(features: Array<Feature>, type: string){
    /**
     * Save the mitigation measures as a shapefile
    */

    const geoJSONFormatter = new GeoJSON({
      dataProjection: 'EPSG:4326',
      featureProjection: 'EPSG:3857',
    });

    const featuresGeoJSON = geoJSONFormatter.writeFeaturesObject(features);

    const zipMeasures = await shpwrite.zip<'blob'>({ 
      type: "FeatureCollection",
      features: featuresGeoJSON.features,
    }, 
    { outputType: 'blob',
      compression: 'STORE'
    });

    saveAs(zipMeasures, 'mitigation_measures_' + type + '.zip');

  }

}