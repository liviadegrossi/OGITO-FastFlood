import { execFile } from 'child_process';
import { promisify } from 'util';
import { fileURLToPath } from 'node:url';
import path from 'node:path';


// Execute the conversion of the water depth of a GeoTIFF file to RGB values
export async function convertFloodCategories(fileName: string, categories: number[], geotiffDirectory: string) {
    
    const serviceDirectory = path.dirname(fileURLToPath(import.meta.url));
    const serverDirectory = path.resolve(serviceDirectory, '../..');
    const scriptPath = path.resolve(serviceDirectory, '../utils/convert-geotiff.py');
    const pythonPath = path.join(serverDirectory, '.venv', 'bin', 'python');
    const file = `whout${fileName}.tif`;
    console.log(`Converting flood categories for file: ${file}`);
    console.log(`GEOTIFF Directory: ${geotiffDirectory}`);

    const execFileAsync = promisify(execFile);
    const result = await execFileAsync(
        pythonPath, 
        [scriptPath, file, categories.join(',')],
        { cwd: geotiffDirectory }
    );

    return result;
}