import { Component } from '@angular/core';
import { MatDialogRef } from '@angular/material/dialog';
import { MatIconRegistry } from '@angular/material/icon';
import { DomSanitizer } from '@angular/platform-browser';
import { OpenLayersService } from 'src/app/services/open-layers.service';

@Component({
  selector: 'app-elevation-dialog',
  templateUrl: './elevation-dialog.component.html',
  styleUrl: './elevation-dialog.component.scss',
  standalone: false
})
export class ElevationDialogComponent {

  constructor(private services: OpenLayersService, private iconRegistry: MatIconRegistry, private sanitizer: DomSanitizer, private dialogRef: MatDialogRef<ElevationDialogComponent>) { 
    iconRegistry.addSvgIcon('area_chart', sanitizer.bypassSecurityTrustResourceUrl('assets/img/area_chart_24dp_dark_blue.svg'));
  }

  defineStudyArea(){
    this.dialogRef.close(); // Close the elevation dialog
    // Notify the map component to start the definition of the study area
    this.services.notifyDefinitionStudyArea('Simulation');
  }

  closeDialog(){
    // Close the elevation dialog
    this.dialogRef.close();
  }

}
