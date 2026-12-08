import { Component, HostListener } from '@angular/core';

@Component({
    selector: 'app-root',
    templateUrl: './app.component.html',
    styleUrls: ['./app.component.scss'],
    standalone: false
})
export class AppComponent {
  title = 'myOgito';

  @HostListener('window:keyup', ['$event'])
  keyEvent(event: KeyboardEvent) {
    // F11 = full screen mode
    if(event.key === 'F11'){
      event.preventDefault();

      const fullscreenContainer = document.getElementById("app-content-container");

      if(document.fullscreenElement){
        void document.exitFullscreen().catch((error: unknown) => {
          console.error('Failed to exit fullscreen mode:', error);
        });

      } else if(fullscreenContainer) {
        fullscreenContainer.focus();
        void fullscreenContainer.requestFullscreen().catch((error: unknown) => {
          console.error('Failed to enter fullscreen mode:', error);
        });
      }
    }
  }

}
