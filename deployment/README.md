# Deployment (Production)

The OGITO-FastFlood has been deployed to the server of the [Faculty of Geo-Information Science and Earth Observation (ITC)](https://www.itc.nl/). To deploy a new version of the application, the following steps should be followed

1. Update the `appsettings.json` file on the `/src/assets/configuration` with the new URLs for the hostname and services.
2. Run `ng build --prod` to build the application. The production files will be stored in `/dist/ogitoFastFlood/browser/`
3. Transfer the production files and the `server` directory to the server. Different tools, such as [FileZilla](https://filezilla-project.org/), could be used for this purpose.
4. Create a directory called `ogito_fastflood` and move the files and the `server` directory to `/var/www/ogito_fastflood/`. Make sure the Python command executed in the `server.js` file is the same Python command of the server.
5. Access the `/etc/apache2/sites-available/` and create an `ogito_fastflood.conf` file.
6. Run `a2ensite ogito_fastflood.conf` to create the corresponding symlink.
7. Configure the[ Virtual Host for Apache](https://httpd.apache.org/docs/2.4/vhosts/examples.html).
8. Run `systemctl reload apache2` to reload the server.
9. Verify the location of the Node.JS installation and copy its path. Run `readlink -f "$(command -v node)"` to return the absolute path.
10. Run `touch ogito-fastflood.service` to create a service at `/etc/systemd/system` and to start the `server.js` automatically.
11. Edit the [file](https://github.com/liviadegrossi/OGITO-FastFlood/blob/ogito-fastflood-compareScenarios/deployment/ogito-fastflood.service) according to the specifications of the deployment.
12. Start the ogito-fastflood.service by running the following commands:
    - `systemctl daemon-reload`
    - `systemctl start ogito-fastflood.service`
    - `systemctl enable --now ogito-fastflood.service`
