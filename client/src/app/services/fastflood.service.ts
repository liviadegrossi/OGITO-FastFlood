import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs'; 
import { AppconfigService } from '../config/appconfig.service';

@Injectable({providedIn: 'root'})
export class FastFloodService {

  private http = inject(HttpClient);
  private appSettings = inject(AppconfigService);

  constructor() { }

  simulateFloodExtent(requestBody: any): Observable<any> {

    console.log('Request body for flood simulation:', requestBody);
    const simulateFloodUrl = this.appSettings.getAppConfig().simulateFloodExtent;

    return this.http.post(simulateFloodUrl, requestBody);
  }

  retrieveGeotiffFile(geotiffUrl: string, layer: string): Observable<any> {

    const retrieveGeotiffUrl = this.appSettings.getAppConfig().retrieveGeotiffFile;
    const requestBody = {
      geotiffUrl: geotiffUrl,
      layer: layer
    }
    return this.http.post(retrieveGeotiffUrl, requestBody);
  }
  
}
