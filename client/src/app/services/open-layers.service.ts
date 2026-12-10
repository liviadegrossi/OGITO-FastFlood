import { Injectable } from '@angular/core';
import {BehaviorSubject, Subject} from 'rxjs';
import { SketchLayerDescripton } from '../models/interfaces';
import { Scenarios } from '../models/Scenarios';

@Injectable({providedIn: 'root'})
export class OpenLayersService {
  
  private drawMitigationMeasure = new Subject<{typeMeasure: string; layerName: string; scenario: string;}>(); 
  drawMeasure$ = this.drawMitigationMeasure.asObservable();
  private addSketchLayerSource = new Subject<SketchLayerDescripton>();
  addSketchLayer$ = this.addSketchLayerSource.asObservable();
  private userCurrentLocation = new Subject<any>();
  userCurrentLocation$ = this.userCurrentLocation.asObservable();
  private simulateFloodExtent = new Subject<{layers: string[]; activeScenario: string;}>();
  simulateFloodExtent$ = this.simulateFloodExtent.asObservable();
  private studyArea = new Subject<any>();
  studyArea$ = this.studyArea.asObservable();
  private layerVisibility = new Subject<any>();
  layerVisibility$ = this.layerVisibility.asObservable();
  private layerSelection = new Subject<any>();
  layerSelection$ = this.layerSelection.asObservable();
  private deleteLayer = new Subject<string>();
  deleteLayer$ = this.deleteLayer.asObservable();
  elevationDataset = new BehaviorSubject<any>({'dataset': "Copernicus", 'resolution': '20m'});
  floodExtentInformation = new Subject<any>();
  downloadLayer = new Subject<{layers: Array<string>; scenario: string}>();
  private createSecondScenario = new Subject<any>();
  createSecondScenario$ = this.createSecondScenario.asObservable();
  definitionStudyArea = new BehaviorSubject<boolean>(false);
  rainfallEvent = new BehaviorSubject<any>({'duration': 3, 'intensity': 60});
  secondScenarioCreated = new BehaviorSubject<boolean>(false);

  constructor() { }

  notifySimulationFloodExtent(layers: string[], activeScenario: string = 'Base scenario'){
    /**
     * Notify the map component to simulate the flood extent for the active scenario
     * @param layers is all the layers that should be included in the flood simulation
     * @param activeScenario is the scenario (Base scenario or Second scenario) considered in the flood simulation
     */
    this.simulateFloodExtent.next({layers: layers, activeScenario: activeScenario});

  }

  notifyDefinitionStudyArea(userFlowStart: string){
    /**
     * @param userFlowStart corresponds to the functionality (study area or simulate flood) in which the user started to define the study area 
     */
    this.studyArea.next({'userFlowStart': userFlowStart, 'define': true});
  }

  notifyDeleteLayer(layerTitle: string){
    /**
     * Notify the map component to delete the layer
     * @param layerTitle is the title of the layer to be deleted
     */
    this.deleteLayer.next(layerTitle);
  }

  notifyFloodExtentInformation(layer: string, elevationDataset: string, elevationResolution: string, rainfallDuration: number, rainfallIntensity: number, mitigationMeasures: string){
    /**
     * Notify the layer component the metadata of the flood extent layers
     * @param layer is the type of layer (first or latest)
     * @param elevationDataset is the dataset used to simulate the flood extent
     * @param elevationResolution is the resolution of the elevation dataset used to simulate the flood extent
     * @param rainfallDuration is the duration of the rainfall event used to simulate the flood extent
     * @param rainfallIntensity is the intensity of the rainfall event used to simulate the flood extent
     * @param mitigationMeasure is the 
     */

    this.floodExtentInformation.next({
      'layer': layer, 
      'elevationDataset': elevationDataset,
      'elevationResolution': elevationResolution,
      'rainfallDuration': rainfallDuration,
      'rainfallIntensity': rainfallIntensity,
      'mitigationMeasures': mitigationMeasures
    });
  }

  notifyCreateSecondScenario(scenarioAssumption: string, rainfallIntensity?: number, rainfallDuration?: number){
    /**
     * Notify the map component to initialize the layers for the new scenario
     * @param scenarioAssumption is the type of assumption selected by the user
     * @param rainfallIntensity is the intensity of the rainfall event whether the assumption is precipitation scenario
     * @param rainfallDuration is the duration of the rainfall event whether the assumption is precipitation scenario
    */

    if(scenarioAssumption === 'precipitationScenario') // new rainfall event is defined
      this.createSecondScenario.next({
        'scenarioAssumption': scenarioAssumption,
        'rainfallIntensity': rainfallIntensity,
        'rainfallDuration': rainfallDuration
      });
    else this.createSecondScenario.next({'scenarioAssumption': scenarioAssumption}) // new mitigation measures will be draw
    
  }

  notifySecondScenarioCreated(isActive: boolean){
    /**
     * Notify the components whether the scenario comparison is active
     * @param isActive: true if the scenario comparison is active, false otherwise
    */
    this.secondScenarioCreated.next(isActive);
  }

  updateStudyAreaDefinition(){
    // Notify the other components that a study area has been defined
    this.definitionStudyArea.next(true);
  }

  updateRainfallEvent(rainfallDuration: number, rainfallIntensity: number, scenario?: string){
    /**
     * @param rainfallDuration: duration of the rainfall event in minutes
     * @param rainfallIntensity: intensity of the rainfall event in mm/h
     */
    // this.rainfallEvent.next({'duration': rainfallDuration, 'intensity': rainfallIntensity})
    scenario ? this.rainfallEvent.next({'duration': rainfallDuration, 'intensity': rainfallIntensity, 'scenario': scenario}) : this.rainfallEvent.next({'duration': rainfallDuration, 'intensity': rainfallIntensity})
  }

  updateElevationDataset(dataset: string, resolution: string){
    /**
     * @param rainfallDuration: duration of the rainfall event in minutes
     * @param rainfallIntensity: intensity of the rainfall event in mm/h
     */
    this.elevationDataset.next({'dataset': dataset, 'resolution': resolution})
  }

  updateAddSketchLayer(value: string, showDefaultFields = true, editable = true){
    /**
     * @param value: name of the sketch layer
     */

    this.addSketchLayerSource.next({name: value, editable: editable, showDefaultFields: showDefaultFields});
  }

  updateLayerVisibility(layerName: string, layerSelection: boolean, scenario: string){
    /**
     * sends a request to the map component to show/hide a layer
     * @param layerName: name of the layer to show/hide
     */
    this.layerVisibility.next({'name': layerName, 'selection': layerSelection, 'scenario': scenario});
  }

  updateLayerSelection(layerName: string, layerSelection: boolean, scenario: string){
    /**
    * sends a request to the map component to show/hide a layer
    * @param layerName: name of the layer to show/hide
    */
    this.layerSelection.next({'title': layerName, 'selection': layerSelection, 'scenario': scenario});
  }

  updateUserCurrentLocation(){
    /**
     * sends a request to the map component to center the map on user current location
    */
    this.userCurrentLocation.next(true);
  }

  updateShapeEditType(typeMeasure: string, layerName: string, scenario: string = Scenarios.BASE_SCENARIO){ // include scenario
    /**
     * An observable that notifies the observers (Map Component) of the type of shape to be added, enabling users to draw it
     * @param shapeType is the type of geometry to be added
     * @param layerName is the title of the layer in which the type o geometry will be added
     */
    this.drawMitigationMeasure.next({typeMeasure: typeMeasure, layerName: layerName, scenario: scenario});
  }

  notifyDownloadLayer(layer: Array<string>, scenario: string = Scenarios.BASE_SCENARIO){

    /** Notify the map component to download a layer
     * @param layer is the title of the layer that should be downloaded
     */
    this.downloadLayer.next({layers: layer, scenario: scenario});
  }





















}




