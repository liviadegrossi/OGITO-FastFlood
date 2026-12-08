import { Component, inject} from '@angular/core';
import {OpenLayersService} from '../services/open-layers.service';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MitigationMeasures } from '../models/MitigationMeasures';
// import { MatIconRegistry } from '@angular/material/icon';
// import { DomSanitizer } from '@angular/platform-browser';
import { Subscription } from 'rxjs';
// import { Scenarios } from '../models/Scenarios';


@Component({
    selector: 'app-mitigation-measure',
    templateUrl: './mitigation-measure.component.html',
    styleUrls: ['./mitigation-measure.component.scss'],
    standalone: false
})
export class MitigationMeasureComponent {

  readonly data = inject(MAT_DIALOG_DATA);
  layerTitle = this.data.layerTitle;
  MitigationMeasure = MitigationMeasures; // Reference to the MitigationMeasures enum
  private snackBar = inject(MatSnackBar);
  compareScenarios: boolean = false;
  secondScenarioActive: Subscription = new Subscription();
  activeScenario: string = 'baseScenario'; // the active scenario chosen by the user if the scenario comparison is active
  typeMeasure: string = ''; // variable used to capture the shape type (HTML)


  constructor(public dialogRef: MatDialogRef<MitigationMeasureComponent>, private openLayersService: OpenLayersService) {  }

  ngOnInit(){

    // Subscription to know when the scenario comparison is active
    this.secondScenarioActive = this.openLayersService.secondScenarioCreated.subscribe({
      next: (isActive) => {
        this.compareScenarios = isActive;
      },
      error: (error) => { console.error('Error in secondScenarioActive subscription in the mitigation meas:', error); }
    });

  }

  drawingMeasure(typeMeasure: string): void {
    /**
     * It updates the observable (shapeEditTypeSource) in the OpenLayers Service with the geometry type
     * @param geometry: a string value indicating the type of geometry (poing, string or polygon)
     */
    
    if (typeMeasure === this.MitigationMeasure.DAM || typeMeasure === this.MitigationMeasure.DIKE || typeMeasure === this.MitigationMeasure.CHANNEL || typeMeasure === this.MitigationMeasure.RESERVOIR) {

      if(this.compareScenarios){
        this.activeScenario = (document.getElementById('scenario') as HTMLSelectElement).textContent;
        this.openLayersService.updateShapeEditType(typeMeasure, this.layerTitle, this.activeScenario);
      
      } else { this.openLayersService.updateShapeEditType(typeMeasure, this.layerTitle); }
      
      this.dialogRef.close();
    
    } else { // If no type of mitigation measure is selected
      this.snackBar.open('Please, select a type of mitigation measure', 'Ok', { 
        horizontalPosition: 'center',
        verticalPosition: 'bottom',
        duration: 3000,
      });
    }
  }

  closeDialog(): void { 
    this.dialogRef.close(); 
  }

}
