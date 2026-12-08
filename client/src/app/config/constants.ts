export class Constants {
    static threshold = 1000; // distance in meter to close a polygon being drawn as a line
    
    static layers = [
        'Study area',
        'Flood extent',
        'Mitigation measure',
        'Sketch measure',
        // 'Elevation',
        // 'Land cover',
        // 'Precipitation',
        // 'Infiltration'
    ];

    static layersCollection = {
        'mitigationMeasure': 'Mitigation measure',
        'sketchMeasure': 'Sketch measure',
        'floodExtent': 'Flood extent',
        'elevation': 'Elevation',
        'landCover': 'Land cover',
        'precipitation': 'Precipitation',
        'infiltration' : 'Infiltration'
    }
    static mitigationMeasures = [
        'dike',
        'reservoir',
        'dam',
        'wall'
    ]
}

