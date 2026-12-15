import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_BASE_URL } from '../config/api-config.token';
import { OGITO_FASTFLOOD_ENDPOINTS } from '../api/ogito-fastflood-api-endpoints';

@Injectable({providedIn: 'root'})
export class GeotiffProcessingService {

  private http = inject(HttpClient);
  private readonly apiBaseUrl = inject(API_BASE_URL);

  constructor() { }

  convertFloodCategories(file: string, floodCategories: number[]): Observable<any> {
    /**
     * Request the API to convert the file
     * @param file is the file to be converted to the new flood categories
     * @param floodCategories is the array of new flood categories to apply to the file
    */

    const requestBody = {
      fileName: file,
      categories: floodCategories
    }

    // Send a request to the OGITO-FastFlood-API to convert the flood depth using the new flood categories
    return this.http.post(
      `${this.apiBaseUrl}${OGITO_FASTFLOOD_ENDPOINTS.convertFloodCategories}`, 
      requestBody,
      { headers: { 'Content-Type': 'application/json' } }
    );
  }
}
