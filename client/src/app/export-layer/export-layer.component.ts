import { Component, inject, OnInit } from '@angular/core';
import { TypeLayers } from '../models/TypeLayers';
import { FormBuilder } from '@angular/forms';
import { MatDialogRef } from '@angular/material/dialog';
import { Subscription } from 'rxjs';
import { OpenLayersService } from '../services/open-layers.service';

@Component({
  selector: 'app-export-layer',
  templateUrl: './export-layer.component.html',
  styleUrl: './export-layer.component.scss',
  standalone: false
})
export class ExportLayerComponent implements OnInit {

 typesLayers: TypeLayers = TypeLayers.FLOOD_EXTENT_FIRST; // Default type layer
 compareScenarios: boolean = false; // Flag to determine if the scenario comparison is active
 secondScenarioActiveSubs: Subscription = new Subscription();
 private readonly _formBuilder = inject(FormBuilder);
 private dialogRef = inject(MatDialogRef<ExportLayerComponent>);

 readonly layers = this._formBuilder.group({
  floodExtentFirst: false,
  floodExtentSecond: false,
  floodExtentThird: false,
  mitigationMeasures: false

 })

 constructor(private service: OpenLayersService){}

 ngOnInit(){
    // Subscription to know when the scenario comparison is active
    this.secondScenarioActiveSubs = this.service.secondScenarioCreated.subscribe({
      next: (isActive) => { this.compareScenarios = isActive; },
      error: (error) => {console.log('Error when compareScenario is active in the rainfall event component.', error)}
    });
 }

 onSave(){
  // Retrieve the selected scenario and the chosen layers for download
  const selectedScenario = document.getElementById('scenario') as HTMLSelectElement;

  if(this.compareScenarios){
    this.dialogRef.close({layers: this.layers.value, scenario: selectedScenario.innerText});
  
  } else { this.dialogRef.close({layers: this.layers.value}) };
 }

 closeDialog(){
  this.dialogRef.close();
 }

}
