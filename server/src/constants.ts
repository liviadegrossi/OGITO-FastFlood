// readonly array of flood layers
const FLOOD_LAYERS = [
    'floodExtentFirst',
    'floodExtentSecond',
    'floodExtentThird',
    'floodExtentFirstSecond',
    'floodExtentSecondSecond',
    'floodExtentThirdSecond',
] as const;
    
// Regular expression to validate the GeoTIFF file name pattern (whout<flood_layer><timestamp>.tif)
export const GEOTIFF_FILE_NAME_REGEX = new RegExp(`^whout(${FLOOD_LAYERS.join('|')})_(\\d{13})\\.tif$`);

// Regular expression to validate the flood layer name pattern (floodExtentFirstSecond, floodExtentSecondSecond, floodExtentThirdSecond)
export const FLOOD_LAYER_NAME_REGEX = new RegExp(`^(${FLOOD_LAYERS.join('|')})_\\d{13}$`);
