import { Component } from '@angular/core';
import { MatIconRegistry } from '@angular/material/icon';
import { DomSanitizer } from '@angular/platform-browser';
import { OpenLayersService } from '../services/open-layers.service';

@Component({
    selector: 'app-home',
    templateUrl: './home.component.html',
    styleUrls: ['./home.component.scss'],
    standalone: false
})
export class HomeComponent {

  constructor(iconRegistry: MatIconRegistry, sanitizer: DomSanitizer, private service: OpenLayersService) { 
    iconRegistry.addSvgIcon('home', sanitizer.bypassSecurityTrustResourceUrl('assets/img/home_24dp_dark_blue.svg'));
    iconRegistry.addSvgIcon('fullscreen', sanitizer.bypassSecurityTrustResourceUrl('assets/img/fullscreen_24dp_dark_blue.svg'));
  }

  updateUserCurrentLocation(){
    // Zoom to the user's current location on the map
    this.service.updateUserCurrentLocation();
  }

  toggleFullScreen(){
    // Toggle the application to full screen mode
    const applicationContainer = document.getElementById("application-container");

    if(document.fullscreenElement){
      void document.exitFullscreen().catch((error: unknown) => {
        console.error('Failed to exit fullscreen mode:', error);
      });
    } else if(applicationContainer){
      void applicationContainer.requestFullscreen().catch((error: unknown) => {
        console.error('Failed to enter fullscreen mode:', error);
      });
    }
  }

}
