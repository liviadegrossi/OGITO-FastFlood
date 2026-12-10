import { Component } from '@angular/core';
import { MatDialogRef } from '@angular/material/dialog';
import { OpenLayersService } from '../services/open-layers.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-compare-scenarios',
  templateUrl: './compare-scenarios.component.html',
  styleUrl: './compare-scenarios.component.scss',
  standalone: false
})
export class CompareScenariosComponent {

  scenarioAssumption: string = 'mitigationScenario'; // the assumption used to compare scenarios 
  rainfallDurationBaseScenario: number = 0;
  rainfallIntensityBaseScenario: number = 0;
  rainfallDurationSecondScenario: number = 0;
  rainfallIntensitySecondScenario: number = 0;
  rainfallEventSubs: Subscription = new Subscription();

  constructor(public dialogRef: MatDialogRef<CompareScenariosComponent>, private service: OpenLayersService){ }

  ngOnInit(){
    
    // Subscription to keep the rainfall event data up-to-date
    this.rainfallEventSubs = this.service.rainfallEvent.subscribe({
      next: (data) => {
        this.rainfallDurationBaseScenario = data.duration;
        this.rainfallIntensityBaseScenario = data.intensity;
      },
      error: (error) => console.error('Error on the rainfall event subscription of the compare scenarios component.', error)
    });

  }

  compareScenarios(){

    switch(this.scenarioAssumption) {

      case 'precipitationScenario': {
        // Set the new rainfall intensity and duration for the second scenario
        this.rainfallIntensitySecondScenario = (document.getElementById('rainfallIntensity') as HTMLInputElement).valueAsNumber;
        this.rainfallDurationSecondScenario = (document.getElementById('rainfallDuration') as HTMLInputElement).valueAsNumber;

        // close the dialog and send the new rainfall event data to the map component
        this.dialogRef.close({
          'scenarioAssumption': this.scenarioAssumption,
          'rainfallIntensity': this.rainfallIntensitySecondScenario,
          'rainfallDuration': this.rainfallDurationSecondScenario
        });
        break;
      }

      case 'mitigationScenario': {
        // Notify the map component that the mitigation scenario is selected and new mitigation measures will be defined
        this.dialogRef.close({'scenarioAssumption': this.scenarioAssumption})
        break;
      }

    }
  }

  closeDialog(){
    this.dialogRef.close();

  }
}
