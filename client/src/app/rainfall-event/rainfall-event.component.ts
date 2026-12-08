import { Component, OnInit } from '@angular/core';
import { MatDialogRef } from '@angular/material/dialog';
import { Subscription } from 'rxjs';
import { OpenLayersService } from '../services/open-layers.service';

@Component({
  selector: 'app-rainfall-event',
  templateUrl: './rainfall-event.component.html',
  styleUrl: './rainfall-event.component.scss',
  standalone: false
})
export class RainfallEventComponent implements OnInit {

  compareScenarios: boolean = false; // Flag to determine if the scenario comparison is active
  scenario: string = 'baseScenario'; // the active scenario chosen by the user if the scenario comparison is active
  rainfallDuration: number = 1;
  rainfallIntensity: number = 0;
  secondScenarioActiveSubs: Subscription = new Subscription();
  rainfallEventSubs: Subscription = new Subscription();

  constructor(public dialogRef: MatDialogRef<RainfallEventComponent>, private service: OpenLayersService){ }

  ngOnInit(){
    
    // Subscribe to observables to get updates on the second scenario
    this.secondScenarioActiveSubs = this.service.secondScenarioCreated.subscribe({
      next: (isActive) => {
        this.compareScenarios = isActive;
      },
      error: (error) => {console.log('Error when compareScenario is active in the rainfall event component.', error)}
    });

    // Subscribe to observables to get updates on the rainfall event
    this.rainfallEventSubs = this.service.rainfallEvent.subscribe({
      next: (data) => {
        this.rainfallDuration = data.duration;
        this.rainfallIntensity = data.intensity;
      },
      error: (error) => console.error('Error defining the rainfall event (Rainfall component).', error)
    });

  }

  // Define the rainfall event based on user input and the active scenario
  defineRainfallEvent(){
    
    // Only the base scenario is active
    if(!this.compareScenarios){
      this.rainfallDuration = (document.getElementById('rainfallDuration') as HTMLInputElement).valueAsNumber;
      this.rainfallIntensity = (document.getElementById('rainfallIntensity') as HTMLInputElement).valueAsNumber;
      this.dialogRef.close({'duration': this.rainfallDuration, 'intensity': this.rainfallIntensity});
    
    } else {
      // The scenario comparison is active
      this.scenario = (document.getElementById('scenario') as HTMLSelectElement).textContent;
      this.rainfallDuration = (document.getElementById('rainfallDuration') as HTMLInputElement).valueAsNumber;
      this.rainfallIntensity = (document.getElementById('rainfallIntensity') as HTMLInputElement).valueAsNumber;
      this.dialogRef.close({'duration': this.rainfallDuration, 'intensity': this.rainfallIntensity, 'scenario': this.scenario});
    }
    
  }

  closeDialog(){
    this.dialogRef.close();
  }

}
