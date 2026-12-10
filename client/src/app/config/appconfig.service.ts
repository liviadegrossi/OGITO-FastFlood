import { Injectable } from '@angular/core';
import { settings, settingsPromise} from '../../environments/environment';
import { ApplicationSettings } from '../models/ApplicationSettings';

@Injectable({
  providedIn: 'root'
})
export class AppconfigService {

  constructor() {}

  public getAppConfig() : ApplicationSettings {
    return settings;
  }

  public getAppConfigPromise() : Promise<ApplicationSettings>{
    return settingsPromise;
  }
}
