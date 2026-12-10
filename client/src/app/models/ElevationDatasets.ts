export class ElevationDatasets { 
    static dataset = ["Copernicus", "Current Elevation Model of the Netherlands (available in the Netherlands)", "US National Elevation"]
    static resolutions = {
        "Copernicus": ['20m', '40m', '80m', '150m', '300m', '600m', '1200m'],
        "SRTM": ['20m', '40m', '150m', '300m', '600m'],
        'AHN': ['5m'],
        'USNED': ['10m']
    }
}
