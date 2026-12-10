import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { AppconfigService } from '../config/appconfig.service';
import { Observable } from 'rxjs';

@Injectable({providedIn: 'root'})
export class GeotiffProcessingService {

  private http = inject(HttpClient);
  private appSettings = inject(AppconfigService);

  constructor() { }

  convertFloodCategories(file: string, floodCategories: number[]): Observable<any> {
    /**
     * Request the API to convert the file
     * @param file is the file to be converted to the new flood categories
     * @param floodCategories is the array of new flood categories to apply to the file
     */

    const floodCategoriesUrl = this.appSettings.getAppConfig().convertFloodCategories;
    const requestBody = {
      fileName: file,
      categories: floodCategories
    }

    // Send a request to the OGITO-FastFlood-API to convert the flood depth using the new flood categories
    return this.http.post(floodCategoriesUrl, requestBody);
  }
}
