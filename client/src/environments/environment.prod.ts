import { ApplicationSettings } from "../app/models/ApplicationSettings";


export const environment = {
  production: true,
  apiBaseUrl: ''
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
