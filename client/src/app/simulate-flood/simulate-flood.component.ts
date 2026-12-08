import { Component, OnInit, Type } from '@angular/core';
import { MatDialogRef } from '@angular/material/dialog';
import { OpenLayersService } from '../services/open-layers.service';
import { Subscription } from 'rxjs/internal/Subscription';
import { TypeLayers } from '../models/TypeLayers';

@Component({
  selector: 'app-simulate-flood',
  templateUrl: './simulate-flood.component.html',
  styleUrl: './simulate-flood.component.scss',
  standalone: false
})
export class SimulateFloodComponent implements OnInit {

  layersClicked: NodeListOf<HTMLButtonElement> = document.querySelectorAll('.layer');
  selectedLayers: string[] = ['Study area'];
  activeScenario: string = 'baseScenario';
  compareScenarios: boolean = false;
  rainfallDuration: number = 0;
  rainfallIntensity: number = 0;
  elevationDataset: string = '';
  elevationResolution: string = '';
  mitigationMeasureDefinition: string = 'No mitigation measure has been defined'; // All mitigation measures will be included in the flood simulation
  secondScenarioActive: Subscription = new Subscription();
  rainfallEventSubs: Subscription = new Subscription();
  elevationDatasetSubs: Subscription = new Subscription();
  elevationInformation: boolean = false;
  precipitationInformation: boolean = false;
  mitigationMeasuresInformation: boolean = false;

  constructor(private dialogRef: MatDialogRef<SimulateFloodComponent>, private services: OpenLayersService) {} 

  ngOnInit(): void {

    // Subscribe to the secondScenarioCreated observable to update the compareScenarios property when users create a second flood scenario. 
    this.secondScenarioActive = this.services.secondScenarioCreated.subscribe({
      next: (isActive) => { this.compareScenarios = isActive; },
      error: (error) => { console.error('Error in secondScenarioActive subscription.', error); }
    });

    // Subscribe to the rainfallEvent observable to update the rainfallDuration and rainfallIntensity properties when users define a new rainfall event.
    this.rainfallEventSubs = this.services.rainfallEvent.subscribe({
      next: (data) => {
        this.rainfallDuration = data.duration;
        this.rainfallIntensity = data.intensity;
      },
      error: (err) => { console.error('Error in the rainfallEventSubs of the simulate flood component.', err) }
    });

    // Subscribe to the elevationDataset observable to update the elevationDataset and elevationResolution properties when users change the elevation dataset or resolution.
    this.elevationDatasetSubs = this.services.elevationDataset.subscribe({
      next: (data) => {
        this.elevationDataset = data.dataset;
        this.elevationResolution = data.resolution;
      },
      error: (err) => {console.log('Error in the elevationDatasetSubs of the simulate flood component.', err)}
    })

    // Add click event listeners to the layer buttons to toggle their selection state when clicked
    this.layersClicked = document.querySelectorAll('.layer');
    this.layersClicked.forEach(layerClicked => {
      layerClicked.addEventListener('click', () => {
        layerClicked.classList.toggle('layer');
        layerClicked.classList.toggle('layerClicked');
      })
    });

  }

  // This method is called when a user selects or deselects a layer for the flood simulation. 
  // It updates the selectedLayers array based on the user's selection, keeping track of the layers to be included in the simulation of the flood extent.
  onLayerSelected(value: string): void {

    // User had already selected the layer and wishes to removed it from the simulation
    if(this.selectedLayers.find(layer => layer === value)) {
      const index = this.selectedLayers.findIndex(layer => layer === value);
      this.selectedLayers.splice(index);
    
    } else { 
      // User is selecting the layer for the first time and wishes to include it in the simulation
      this.selectedLayers.push(value);
    }
  }
  
  // This method is called when a user clicks the "Simulate flood extent" button in the dialog. 
  // It notifies the OpenLayersService to simulate the flood extent based on the selected layers and the active scenario (if comparing scenarios). 
  simulateFloodExtent(): void {

    if(this.compareScenarios){ 
      this.services.notifySimulationFloodExtent(
        this.selectedLayers,
        this.activeScenario
      );
    } else {
      this.services.notifySimulationFloodExtent(this.selectedLayers);
    }
    
    this.dialogRef.close();
  }

  // Toggles the information panel for the selected layer.
  showLayerInformation(layerTitle: string){

    switch(layerTitle){
      case TypeLayers.PRECIPITATION: {
        this.precipitationInformation = !this.precipitationInformation;
        break;
      }
      case TypeLayers.MITIGATION_MEASURE: {
        this.mitigationMeasuresInformation = !this.mitigationMeasuresInformation;
        break;
      }
      case TypeLayers.STUDY_AREA: {
        this.elevationInformation = !this.elevationInformation;
        break;
      }
    }
  }

  closeDialog(): void {
    this.dialogRef.close();
  }
}
