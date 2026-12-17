import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs'; 
import { OGITO_FASTFLOOD_ENDPOINTS } from '../api/ogito-fastflood-api-endpoints';
import { API_BASE_URL } from '../config/api-config.token';

@Injectable({providedIn: 'root'})
export class FastFloodService {

  private http = inject(HttpClient);
  private readonly apiBaseUrl = inject(API_BASE_URL);

  constructor() { }

  simulateFloodExtent(requestBody: any): Observable<any> {

    return this.http.post(
      `${this.apiBaseUrl}${OGITO_FASTFLOOD_ENDPOINTS.simulateFloodExtent}`, 
      requestBody, 
      { headers: { 'Content-Type': 'application/json' } }
    );
  }

  retrieveGeotiffFile(geotiffUrl: string, layer: string): Observable<any> {
    /**
     * Request the API to retrieve the specified GeoTIFF file
     * @param geotiffUrl is the URL of the GeoTIFF file to retrieve
     * @param layer is the layer to which the GeoTIFF file belongs
    */

    const requestBody = {
      "geotiffURL": geotiffUrl,
      "layerName": layer
    };

    return this.http.post(
      `${this.apiBaseUrl}${OGITO_FASTFLOOD_ENDPOINTS.retrieveGeotiffFile}`, 
      requestBody,
      { headers: { 'Content-Type': 'application/json' } }
    );
  }
  
}
