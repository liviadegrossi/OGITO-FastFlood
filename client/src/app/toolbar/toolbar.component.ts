import {Component, OnInit} from '@angular/core';
import {MatIconRegistry} from '@angular/material/icon';
import {DomSanitizer} from '@angular/platform-browser';
import {MatDialog} from '@angular/material/dialog';
import { OpenLayersService } from '../services/open-layers.service';
import { MitigationMeasureComponent } from '../mitigation-measure/mitigation-measure.component';
import { SimulateFloodComponent } from '../simulate-flood/simulate-flood.component';
import { CalibrateModelComponent } from '../calibrate-model/calibrate-model.component';
import { RainfallEventComponent } from '../rainfall-event/rainfall-event.component';
import { ElevationDialogComponent } from '../elevation/elevation-dialog/elevation-dialog.component';
import { Subscription } from 'rxjs';
import { CompareScenariosComponent } from '../compare-scenarios/compare-scenarios.component';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ExportLayerComponent } from '../export-layer/export-layer.component';
import { TypeLayers } from '../models/TypeLayers';


@Component({
    selector: 'app-toolbar',
    templateUrl: './toolbar.component.html',
    styleUrls: ['./toolbar.component.scss'],
    standalone: false
})
export class ToolbarComponent implements OnInit{

  studyArea: boolean = false;
  definitionStudyAreaSubs: Subscription = new Subscription();

  constructor(iconRegistry: MatIconRegistry, sanitizer: DomSanitizer, public dialog: MatDialog, private service: OpenLayersService, private snackBar: MatSnackBar) {
    iconRegistry.addSvgIcon(
      'fastflood',
      sanitizer.bypassSecurityTrustResourceUrl('assets/img/logo_fastflood (2).svg')
    );
  }

  ngOnInit() {
    this.definitionStudyAreaSubs = this.service.definitionStudyArea.subscribe({
      next: data => {
        if(data)
          this.studyArea = data;
      }
    });
  } 
 
  defineStudyArea(): void{
    // Notify the map component to start the definition of the study area
    this.service.notifyDefinitionStudyArea('StudyArea');
  }

  
  defineRainfallEvent(): void{

    const rainfallEventDialog = this.dialog.open(RainfallEventComponent, {
      width: '450px'
    });

    rainfallEventDialog.afterClosed().subscribe(result => {
      if(result !== undefined) { // The user only closed the dialog and did not change anything
        result.scenario ? this.service.updateRainfallEvent(result.duration, result.intensity, result.scenario) : this.service.updateRainfallEvent(result.duration, result.intensity);
      } 
    });

  }

  simulateFloodExtent() {
    // Ask users if the want to add the mitigation measures

    if(!this.studyArea){ //Study area has not been defined
      
      this.dialog.open(ElevationDialogComponent, {
        width: '500px',
      });

    } else { //Study area has been defined
      
      this.dialog.open(SimulateFloodComponent, {
        width: '600px',
        autoFocus: false,
      });
  
      // simulateFloodDialog.afterClosed().subscribe(result => {
      // console.log('the dialog to simulate flood extent was closed.');
      // });
    }
  }

  calibrateFloodModel() {
    // Ask users if the want to add the mitigation measures
    this.dialog.open(CalibrateModelComponent, {
      width: '450px',
    });

    // calibrateModelDialog.afterClosed().subscribe(result => {
    // console.log('the dialog to calibrate flood model was closed.');
    // });
  }

  addMitigationMeasure(layerTitle: string): void{
    /**
     * Open a dialog for the user to choose the type of mitigation measure to be added. Since the behavior is the same for both sketch and add mitigation measure
     * functionalities, the function has one parameter
     * @param layerTitle is the name of the layer in which the new mitigation measure will be added
     */

    const addMeasureDialog = this.dialog.open(MitigationMeasureComponent, {
      width: '400px',
      autoFocus: false,
      data: {
        layerTitle: layerTitle
      }
    });

    addMeasureDialog.afterClosed().subscribe(result => {
      if (result){ 
        this.service.updateAddSketchLayer(result);
      }
    });

  }

  compareScenarios() {

    if(!this.studyArea){
      //Study area has not been defined
      this.snackBar.open('The study area has not been defined', 'Ok', {
        horizontalPosition: 'center',
        verticalPosition: 'top',
        duration: 5000,
      });
      
    } else {

      const compareScenariosDialog = this.dialog.open(CompareScenariosComponent);

      compareScenariosDialog.afterClosed().subscribe((result) => {

        if(result !== undefined) {  // The user only closed the dialog and did not change anything (result === undefined)
          switch(result.scenarioAssumption){

            case 'precipitationScenario': {
              // Notify the map component to create the second scenario based on the precipitation scenario assumption
              this.service.notifyCreateSecondScenario(result.scenarioAssumption, result.rainfallIntensity, result.rainfallDuration);
              
              // Notify the other components that the second scenario has been created
              this.service.notifySecondScenarioCreated(true);
              break;
            }

            case 'mitigationScenario': {
              // Notify the map component to create the second scenario based on the mitigation scenario assumption
              this.service.notifyCreateSecondScenario(result.scenarioAssumption);

              // Notify the other components that the second scenario has been created
              this.service.notifySecondScenarioCreated(true);
              break;
            }
            default: {
              break;
            }
          } 
        }

      });
    }
  }
  
  exportLayer(){
    
    let layers: Array<string> = [];

    const downloadLayerDialog = this.dialog.open(ExportLayerComponent, {
      width: '350px',
    });

    downloadLayerDialog.afterClosed().subscribe(result => {
      
      if (result !== undefined){
        if (result.layers.floodExtentFirst) layers.push(TypeLayers.FLOOD_EXTENT_FIRST);
        if (result.layers.floodExtentSecond) layers.push(TypeLayers.FLOOD_EXTENT_SECOND);
        if (result.layers.floodExtentThird) layers.push(TypeLayers.FLOOD_EXTENT_THIRD);
        if (result.layers.mitigationMeasures) layers.push(TypeLayers.MITIGATION_MEASURE);
        
        if(result.scenario !== undefined) this.service.notifyDownloadLayer(layers, result.scenario);
        else this.service.notifyDownloadLayer(layers);
      
      }
    });
  }

}