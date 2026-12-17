import express, {type Express, type Request, type Response} from 'express';
import cors from 'cors';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadEnvFile } from 'node:process';
import { 
    validateBBOX, 
    validateFloodCategories, 
    validateGeoTIFFFileName, 
    validateGeoTIFFFileExistsAndIsReadable, 
    validateGeoTIFFUrl,
    validateFloodLayer
} from './src/middleware/validateData.ts'; 
import { simulateFloodHandler } from './src/controllers/simulateFloodController.ts';
import { convertFloodCategoriesHandler, retrieveAndConvertGeotiffHandler } from './src/controllers/processGeotiffController.ts';

const PORT = Number(process.env.PORT) || 3000;

const app = express();
app.use(express.json());
app.use(cors());

const envFilePath = fileURLToPath(new URL('.env', import.meta.url));
loadEnvFile(envFilePath);

const filePath = fileURLToPath(import.meta.url); // get the resolved path to the file
const directoryPath = path.dirname(filePath); //get the name of the directory
const geotiffDirectoryPath = path.join(directoryPath, 'geotiff');

app.get('/healthycheck', async (request: Request, response: Response) => {
    response.status(200).json({ "message": 'Server is healthy' });
});

// Simulate the flood extent for a given area (bounding box) using the FastFlood API
app.post('/simulateFloodExtent', 
    validateBBOX,
    simulateFloodHandler
);

// Convert the flood categories of an existing GeoTIFF file 
app.post('/convertFloodCategories', 
    validateFloodCategories, // Check if the provided flood categories are valid and in ascending order
    validateGeoTIFFFileName, // Check if the provided file name is valid and matches the expected pattern
    validateGeoTIFFFileExistsAndIsReadable, // Check if the provided GeoTIFF file exists in the directory and is readable
    convertFloodCategoriesHandler // Convert the flood categories of the existing GeoTIFF file   
);

// Retrieve the geoTIFF file with the water depth from a external source 
app.post('/retrieveGeotiffFile', 
    validateGeoTIFFUrl, // Check if the provided URL is not undefined or empty
    validateFloodLayer, // Check if the provided layer is valid and matches the expected pattern
    retrieveAndConvertGeotiffHandler // Retrieve the GeoTIFF file from the provided URL and convert the water depth to RGB values based on the provided flood categories
);

// Serve the flood extent file 
app.use('/floodExtent', express.static(geotiffDirectoryPath));

//Listen for connections on the specified port
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});