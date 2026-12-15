import { Component, inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { ElevationDatasets } from '../models/ElevationDatasets';

@Component({
  selector: 'app-elevation',
  templateUrl: './elevation.component.html',
  styleUrl: './elevation.component.scss',
  standalone: false
})
export class ElevationComponent {

  data = inject(MAT_DIALOG_DATA);
  userFlowStart: string = this.data.userFlowStart;
  datasets: string[] = ElevationDatasets.dataset;
  selectedDataset: string = 'Copernicus';
  availableResolutions: string[] = ElevationDatasets.resolutions['Copernicus'];
  
  constructor(public dialogRef: MatDialogRef<ElevationComponent>){}

  updateDataset(){
    console.log('Selected dataset:', this.selectedDataset);
    // Update the available resolutions based on the selected dataset
    switch(this.selectedDataset) {
      case this.datasets[0]: { // Copernicus
        this.availableResolutions = ElevationDatasets.resolutions['Copernicus'];
        break;
      }
      case this.datasets[1]: { // Current Dutch Elevation (AHN)
        this.availableResolutions = ElevationDatasets.resolutions['AHN'];
        break;
      }
      case this.datasets[2]: { // US National Elevation
        this.availableResolutions = ElevationDatasets.resolutions['USNED'];
        break;
      }
      default: {
        this.availableResolutions = ElevationDatasets.resolutions['Copernicus'];
        break;
      }
    }
  }

  setElevationDataset(){
    // Update the elevation dataset and resolution and notify the map component
    const elevationDataset = (document.getElementById('dataset') as HTMLSelectElement).innerText;
    const datasetResolution = (document.getElementById('resolution') as HTMLSelectElement).innerText;
    this.dialogRef.close({'dataset': elevationDataset, 'resolution': datasetResolution});
  }

  closeDialog(){
    this.dialogRef.close('Dialog was closed');
  }
}
