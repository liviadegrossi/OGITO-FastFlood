import { Component } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { MatDialogRef } from '@angular/material/dialog';
import {MatFormFieldModule} from '@angular/material/form-field';

@Component({
  selector: 'app-calibrate-model',
  templateUrl: './calibrate-model.component.html',
  styleUrl: './calibrate-model.component.scss',
  standalone: false
})
export class CalibrateModelComponent {

  surfaceRoughnessCoefficient = {
    sand: 210,
    loamySand: 61.1,
    samdyLoam: 25.9,
    loam: 13.2,
    siltLoam: 6.8,
    sandyClayLoam: 4.3,
    clayLoam: 2.3,
    siltyClayLoam: 1.5,
    silyClay: 0.9,
    Clay: 0.6
  }

  infiltration: FormGroup = new FormGroup({});
  landUse: FormGroup = new FormGroup({});

  constructor(public dialogRef: MatDialogRef<CalibrateModelComponent>){
  }

  // TO-DO: Implement the logic to calibrate the flood model based on the input forms
  calibrateFloodModel(){
    console.log('Calibrate button clicked');
    this.dialogRef.close();
  }

  closeDialog(){
    console.log('Dialog closed');
    this.dialogRef.close();
  }

}
