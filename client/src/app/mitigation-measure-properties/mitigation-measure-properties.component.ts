import { Component, inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MitigationMeasures } from '../models/MitigationMeasures';
import { MitigationMeasureProperties } from '../models/MitigationMeasureProperties';
import { FormControl, Validators } from '@angular/forms';


@Component({
    selector: 'app-mitigation-measure-properties',
    templateUrl: './mitigation-measure-properties.component.html',
    styleUrl: './mitigation-measure-properties.component.scss',
    standalone: false
})
export class MitigationMeasurePropertiesComponent {

  typesMitigationMeasure = MitigationMeasures;
  data = inject(MAT_DIALOG_DATA);
  mitigationMeasure = this.data.mitigationMeasure as MitigationMeasureProperties;

  // Form controls for height and depth input fields
  heightControl = new FormControl<number|null>(null, [
    Validators.min(0),
    Validators.required
  ]);

  depthControl = new FormControl<number|null>(null, [
    Validators.max(0),
    Validators.required
  ]);

  constructor(private dialogRef: MatDialogRef<MitigationMeasurePropertiesComponent>){ }

  // Save the mitigation measure properties based on user input
  onSave(): void {

    this.mitigationMeasure.description = (document.getElementById('description') as HTMLTextAreaElement).value;

    switch(this.mitigationMeasure.typeMeasure){
      case this.typesMitigationMeasure.DAM: {
        const height = (document.getElementById('height') as HTMLInputElement).valueAsNumber;
        this.mitigationMeasure.height = height;
        break;
      }
      case this.typesMitigationMeasure.DIKE: {
        const height = (document.getElementById('height') as HTMLInputElement).valueAsNumber;
        this.mitigationMeasure.height = height;
        break;
      }
      case this.typesMitigationMeasure.CHANNEL: {
        const depth = (document.getElementById('depth') as HTMLInputElement).valueAsNumber;
        this.mitigationMeasure.depth = depth;
        break;
      }
      case this.typesMitigationMeasure.RESERVOIR: {
        const depth = (document.getElementById('depth') as HTMLInputElement).valueAsNumber;
        this.mitigationMeasure.depth = depth;
        break;
      }
    }
    this.dialogRef.close(this.mitigationMeasure);
  }

  closeDialog(): void {
    this.dialogRef.close('No additional data was provided');
  }
}
