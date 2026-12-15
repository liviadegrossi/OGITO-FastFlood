// This file can be replaced during build by using the `fileReplacements` array.
// `ng build --prod` replaces `environment.ts` with `environment.prod.ts`.
// The list of file replacements can be found in `angular.json`.

import { ApplicationSettings } from "../app/models/ApplicationSettings";

export const environment = {
  production: false,
  apiBaseUrl: 'http://localhost:3000'
};

export let settings: ApplicationSettings;

export const settingsPromise = new Promise<ApplicationSettings>((resolve, reject) => {
  const xhr = new XMLHttpRequest();
  xhr.open('GET', './assets/configuration/appsettings.json');
  xhr.onload = () => {
    if (xhr.status === 200) {
      settings = JSON.parse(xhr.responseText);
      resolve(settings);
    } else {
      reject('Cannot load configuration...');
    }
  };
  xhr.send();
});
