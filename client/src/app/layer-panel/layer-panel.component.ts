import {Component, OnInit, OnDestroy } from '@angular/core';
import {OpenLayersService} from '../services/open-layers.service';
import {MatIconRegistry} from '@angular/material/icon';
import {DomSanitizer} from '@angular/platform-browser';
import { Constants } from '../config/constants';
import { TypeLayers } from '../models/TypeLayers';
import { DeleteLayerComponent } from '../delete-layer/delete-layer.component';
import { MatDialog } from '@angular/material/dialog';
import { ElevationComponent } from '../elevation/elevation.component';
import { Subscription } from 'rxjs';
import { string } from 'io-ts';
import { ElevationDatasets } from '../models/ElevationDatasets';
import { Scenarios } from '../models/Scenarios';

export interface FloodExtentMetadata {
  elevationDataset: string,
  elevationResolution: string,
  rainfallDuration: number,
  rainfallIntensity: number,
  mitigationMeasures: boolean 
}

@Component({
    selector: 'app-layer-panel',
    templateUrl: './layer-panel.component.html',
    styleUrls: ['./layer-panel.component.scss'], 
    standalone: false
})
export class LayerPanelComponent implements OnInit, OnDestroy {

  groupLayers: string[] = Constants.layers;
  compareScenarios: boolean = false;

  // Metadata of the flood extent layers (base scenario)
  floodExtentFirstMetadata: FloodExtentMetadata = {
    elevationDataset: '',
    elevationResolution: '',
    rainfallDuration: 0,
    rainfallIntensity: 0,
    mitigationMeasures: false
  };
  floodExtentSecondMetadata: FloodExtentMetadata = {
    elevationDataset: '',
    elevationResolution: '',
    rainfallDuration: 0,
    rainfallIntensity: 0,
    mitigationMeasures: false
  };
  floodExtentThirdMetadata: FloodExtentMetadata = {
    elevationDataset: '',
    elevationResolution: '',
    rainfallDuration: 0,
    rainfallIntensity: 0,
    mitigationMeasures: false
  };

  // Metadata of the flood extent layers (second scenario)
  floodExtentFirstSecMetadata: FloodExtentMetadata = {
    elevationDataset: '',
    elevationResolution: '',
    rainfallDuration: 0,
    rainfallIntensity: 0,
    mitigationMeasures: false
  };
  floodExtentSecondSecMetadata: FloodExtentMetadata = {
    elevationDataset: '',
    elevationResolution: '',
    rainfallDuration: 0,
    rainfallIntensity: 0,
    mitigationMeasures: false
  };
  floodExtentThirdSecMetadata: FloodExtentMetadata = {
    elevationDataset: '',
    elevationResolution: '',
    rainfallDuration: 0,
    rainfallIntensity: 0,
    mitigationMeasures: false
  };
  
  // Metadata of the study area
  studyAreaMetadata: any = {
    elevationDataset: string,
    elevationResolution: string
  };

  // variables used to show information about a layer
  studyAreaInformation: boolean = false;
  floodExtentFirstInformation: boolean = false;
  floodExtentSecondInformation: boolean = false;
  floodExtentThirdInformation: boolean = false;
  mitigationMeasureLegend: boolean = false;

  floodExtentInformationSubs: Subscription = new Subscription();
  elevationDatasetSubs: Subscription = new Subscription();
  layerSelectionSubs: Subscription = new Subscription();
  secondScenarioActiveSubs: Subscription = new Subscription();

  // Layers of the base scenario
  layers = {
    MITIGATION_MEASURE: {
        TITLE: TypeLayers.MITIGATION_MEASURE,
        VISIBLE: false
    },
    SKETCH_MEASURE: {
        TITLE: TypeLayers.SKETCH_MEASURE,
        VISIBLE: false,
    },
    FLOOD_EXTENT_FIRST: {
        TITLE: TypeLayers.FLOOD_EXTENT_FIRST,
        VISIBLE: false,
    },
    FLOOD_EXTENT_SECOND: {
        TITLE: TypeLayers.FLOOD_EXTENT_SECOND,
        VISIBLE: false,
    },
    FLOOD_EXTENT_THIRD: {
        TITLE: TypeLayers.FLOOD_EXTENT_THIRD,
        VISIBLE: false,
    },
    STUDY_AREA: {
        TITLE: TypeLayers.STUDY_AREA,
        VISIBLE: false,
    },
    CATCHMENT: {
        TITLE: TypeLayers.CATCHMENT,
        VISIBLE: false,
    },
    ELEVATION: {
        TITLE: TypeLayers.ELEVATION,
        VISIBLE: false,
    },
  };

  // Layers of the second scenario
  layersSecondScenario = {
    MITIGATION_MEASURE: {
        TITLE: TypeLayers.MITIGATION_MEASURE,
        VISIBLE: false
    },
    SKETCH_MEASURE: {
        TITLE: TypeLayers.SKETCH_MEASURE,
        VISIBLE: false,
    },
    FLOOD_EXTENT_FIRST: {
        TITLE: TypeLayers.FLOOD_EXTENT_FIRST,
        VISIBLE: false,
    },
    FLOOD_EXTENT_SECOND: {
        TITLE: TypeLayers.FLOOD_EXTENT_SECOND,
        VISIBLE: false,
    },
    FLOOD_EXTENT_THIRD: {
        TITLE: TypeLayers.FLOOD_EXTENT_THIRD,
        VISIBLE: false,
    },
    STUDY_AREA: {
        TITLE: TypeLayers.STUDY_AREA,
        VISIBLE: false,
    },
    CATCHMENT: {
        TITLE: TypeLayers.CATCHMENT,
        VISIBLE: false,
    },
    ELEVATION: {
        TITLE: TypeLayers.ELEVATION,
        VISIBLE: false,
    },
  };

  constructor(iconRegistry: MatIconRegistry, sanitizer: DomSanitizer, private service: OpenLayersService, private dialog: MatDialog) {
    iconRegistry.addSvgIcon(
      'delete',
      sanitizer.bypassSecurityTrustResourceUrl('assets/img/delete-blue-24dp.svg')
    );
  }
  
  ngOnInit(): void {

    // Initialize the layer panel with possible available layers
    this.groupLayers = Constants.layers;

    // Subscription to know when the scenario comparison is active
    this.secondScenarioActiveSubs = this.service.secondScenarioCreated.subscribe({
      next: (isActive) => this.compareScenarios = isActive ,
      error: (error) => console.error('Error in secondScenarioActive subscription.', error)
    });

    // Subscription to know when a layer is selected or deselected
    this.layerSelectionSubs = this.service.layerSelection$.subscribe({
      next: data => this.updateLayerSelection(data.title, data.selection, data.scenario),
      error: (err) => console.error('Error on layer initialization: ', err)
    });

    // Subscription to know when the elevation dataset is available
    this.elevationDatasetSubs = this.service.elevationDataset.subscribe({
      next: (data) => {
        if(data != 'Dialog was closed'){
          this.studyAreaMetadata.elevationDataset = data.dataset;
          this.studyAreaMetadata.elevationResolution = data.resolution;
        }
      },
      error: (err) => console.error('Error while obtaining the elevation dataset and resolution (Layer panel). ', err),
    });

    // Subscription to know when the flood extent information is available
    this.floodExtentInformationSubs = this.service.floodExtentInformation.subscribe({
      next: (data) => this.setFloodExtentInformation(data),
      error: (err) => console.error('Error setting the flood extent information in the layer panel.', err)
    });

  }

  ngOnDestroy(){
    this.elevationDatasetSubs.unsubscribe();
    this.layerSelectionSubs.unsubscribe();
    this.floodExtentInformationSubs.unsubscribe();
    this.secondScenarioActiveSubs.unsubscribe();
  }

  showLayerInformation(layerTitle: string){
    /**
     * Toggles the visibility of the information section for the specified layer.
     * @param layerTitle: title of the layer to show or hide information for
     */

    switch(layerTitle){
      case this.layers.STUDY_AREA.TITLE: {
        this.studyAreaInformation = !this.studyAreaInformation;
        break;
      }
      case this.layers.FLOOD_EXTENT_FIRST.TITLE: {
        this.floodExtentFirstInformation = !this.floodExtentFirstInformation;
        break;
      }
      case this.layers.FLOOD_EXTENT_SECOND.TITLE: {
        this.floodExtentSecondInformation = !this.floodExtentSecondInformation;
        break;
      }
      case this.layers.FLOOD_EXTENT_THIRD.TITLE: {
        this.floodExtentThirdInformation = !this.floodExtentThirdInformation;
        break;
      }
      case this.layers.MITIGATION_MEASURE.TITLE: {
        this.mitigationMeasureLegend = !this.mitigationMeasureLegend;
        break;
      }
    }     
   
  }

  updateLayerVisibility($event: any, layerName: string, scenario: string = Scenarios.BASE_SCENARIO){
    /** This function emit an event to the map component to know that a layer was clicked
     * @param $event: define if the layer is checked or not
     * @param layer: the layer that the user clicked on to show or hide
     */
    this.service.updateLayerVisibility(layerName, $event.checked, scenario);
  }

  updateLayerSelection(layerTitle: string, selection: boolean, scenario: string) {
    /** updates the selection of a layer in the layer panel
     * @param layerTitle: title of the layer to update
     * @param selection: boolean value to set the selection of the layer
     */
    
    switch(layerTitle) {
      case(TypeLayers.MITIGATION_MEASURE): {
        if(scenario === Scenarios.BASE_SCENARIO) this.layers.MITIGATION_MEASURE.VISIBLE = selection;
        else this.layersSecondScenario.MITIGATION_MEASURE.VISIBLE = selection;
        break;
      }
      case(TypeLayers.SKETCH_MEASURE): {
        if(scenario === Scenarios.BASE_SCENARIO) this.layers.SKETCH_MEASURE.VISIBLE = selection;
        else this.layersSecondScenario.SKETCH_MEASURE.VISIBLE = selection;
        break;
      }
      case(TypeLayers.FLOOD_EXTENT_FIRST): {
        if(scenario === Scenarios.BASE_SCENARIO) this.layers.FLOOD_EXTENT_FIRST.VISIBLE = selection;
        else this.layersSecondScenario.FLOOD_EXTENT_FIRST.VISIBLE = selection;
        break;
      }
      case(TypeLayers.FLOOD_EXTENT_SECOND): {
        if(scenario === Scenarios.BASE_SCENARIO) this.layers.FLOOD_EXTENT_SECOND.VISIBLE = selection;
        else this.layersSecondScenario.FLOOD_EXTENT_SECOND.VISIBLE = selection;
        break;
      }
      case(TypeLayers.FLOOD_EXTENT_THIRD): {
        if(scenario === Scenarios.BASE_SCENARIO) this.layers.FLOOD_EXTENT_THIRD.VISIBLE = selection;
        else this.layersSecondScenario.FLOOD_EXTENT_THIRD.VISIBLE = selection;
        break;
      }
      case(TypeLayers.STUDY_AREA): {
        if(scenario === Scenarios.BASE_SCENARIO) this.layers.STUDY_AREA.VISIBLE = selection;
        else this.layersSecondScenario.STUDY_AREA.VISIBLE = selection;
        break;
      }
      case(TypeLayers.CATCHMENT): {
        if(scenario === Scenarios.BASE_SCENARIO) this.layers.CATCHMENT.VISIBLE = selection;
        else this.layersSecondScenario.CATCHMENT.VISIBLE = selection;
        break;
      }
      case(TypeLayers.ELEVATION): {
        if(scenario === Scenarios.BASE_SCENARIO) this.layers.ELEVATION.VISIBLE = selection;
        else this.layersSecondScenario.ELEVATION.VISIBLE = selection;
        break;
      }
    }
  }

  deleteLayer(layerTitle: string){
    /**
     * Opens a dialog to confirm the deletion of the specified layer.
     * @param layerTitle: title of the layer to delete
    */
  
    this.dialog.open(DeleteLayerComponent, {
      width: '500px',
      data: {layerTitle: layerTitle}
    });
  }

  updateElevationDataset(){
    /**
     * Opens a dialog to update the elevation dataset and resolution used for flood extent simulation.
     * After the dialog is closed, it notifies the map component with the updated dataset and resolution.
    */
    const elevationDialog = this.dialog.open(ElevationComponent, {
      width: '500px',
      data: {userFlowStart: 'StudyArea'}
    });

    elevationDialog.afterClosed().subscribe((dialogResult) => {
      if(dialogResult != 'Dialog was closed'){
        this.service.updateElevationDataset(dialogResult.dataset, dialogResult.resolution)
      }
    });
  }

  setFloodExtentInformation(metadata: any){
    /**
     * Sets the metadata for the specified flood extent layer.
     * @param metadata: metadata object containing elevation dataset, resolution, rainfall duration, intensity, and mitigation measures.
    */
        
    let elevationDataset: string = '';

    // Set the full title elevation dataset in the metadata based on the short code provided
    switch(metadata.elevationDataset){
      case 'cop30': {
        elevationDataset = ElevationDatasets.dataset[0];
        break;
      }
      case 'ahn': {
        elevationDataset = ElevationDatasets.dataset[1];
        break;
      }
      case 'usned': {
        elevationDataset = ElevationDatasets.dataset[2];
        break;
      }
    }

    // Determine which flood extent layer the metadata belongs to and update the corresponding metadata object
    switch(metadata.layer) {
      case 'floodExtentFirst': { // first flood extent simulation of the base scenario
        this.floodExtentFirstMetadata = {
          elevationDataset: elevationDataset,
          elevationResolution: metadata.elevationResolution, 
          rainfallDuration: metadata.rainfallDuration,
          rainfallIntensity: metadata.rainfallIntensity,
          mitigationMeasures: metadata.mitigationMeasures
        }
        break;
      }

      case 'floodExtentSecond': { // second flood extent simulation of the base scenario
        this.floodExtentSecondMetadata = {
          elevationDataset: elevationDataset,
          elevationResolution: metadata.elevationResolution, 
          rainfallDuration: metadata.rainfallDuration,
          rainfallIntensity: metadata.rainfallIntensity,
          mitigationMeasures: metadata.mitigationMeasures
        }
        break;
      }

      case 'floodExtentThird': { // last flood extent simulation of the base scenario
        this.floodExtentThirdMetadata = {
          elevationDataset: elevationDataset,
          elevationResolution: metadata.elevationResolution, 
          rainfallDuration: metadata.rainfallDuration,
          rainfallIntensity: metadata.rainfallIntensity,
          mitigationMeasures: metadata.mitigationMeasures
        }
        break;
      }

      case 'floodExtentFirstSecond': { // first flood extent simulation of the second scenario
        this.floodExtentFirstSecMetadata = {
          elevationDataset: elevationDataset,
          elevationResolution: metadata.elevationResolution, 
          rainfallDuration: metadata.rainfallDuration,
          rainfallIntensity: metadata.rainfallIntensity,
          mitigationMeasures: metadata.mitigationMeasures
        }
        break;
      }

      case 'floodExtentSecondSecond': { // second flood extent simulation of the second scenario
        this.floodExtentSecondSecMetadata = {
          elevationDataset: elevationDataset,
          elevationResolution: metadata.elevationResolution, 
          rainfallDuration: metadata.rainfallDuration,
          rainfallIntensity: metadata.rainfallIntensity,
          mitigationMeasures: metadata.mitigationMeasures
        }
        break;
      }

      case 'floodExtentThirdSecond': { // last flood extent simulation of the second scenario
        this.floodExtentThirdSecMetadata = {
          elevationDataset: elevationDataset,
          elevationResolution: metadata.elevationResolution, 
          rainfallDuration: metadata.rainfallDuration,
          rainfallIntensity: metadata.rainfallIntensity,
          mitigationMeasures: metadata.mitigationMeasures
        }
        break;
      }
    }
    
  }

}
