import sys
from pathlib import Path
from typing import Sequence

import numpy as np
import rasterio
from rasterio.enums import ColorInterp


FLOOD_COLORS = np.array(
    [
        [239, 243, 255],
        [189, 215, 231],
        [107, 174, 214],
        [49, 130, 189],
        [8, 81, 156],
    ],
    dtype=np.uint8,
)


def convert_flood_categories(input_path: Path, output_path: Path, categories: Sequence[float]) -> Path:

    with rasterio.open(input_path) as source:
        flood_extent_depth = source.read(1, masked=True) # read the water-depth values
        values = np.asarray(flood_extent_depth.data) # extract the water-depth values as an array
        flood_extent_rgb = np.full((*values.shape, 3), 255, dtype=np.uint8) # create the output array

        # assign each pixel the matching RGB color depending on the water-depth
        for index in range(4):
            in_category = ((values >= categories[index]) & (values < categories[index + 1]))
            flood_extent_rgb[in_category] = FLOOD_COLORS[index]

        # set a color to all values above the last category
        at_or_above_last_category = (values >= categories[4])
        flood_extent_rgb[at_or_above_last_category] = FLOOD_COLORS[4]

        profile = source.profile.copy()

    # update the profile and keep the spatial metadata
    profile.update(
        count=3,
        dtype="uint8",
        nodata=None,
        photometric="RGB",
    )

    with rasterio.open(output_path, "w", **profile) as destination:
        # rearranges the file to channels x height x width
        destination.write(np.moveaxis(flood_extent_rgb, -1, 0))
        destination.colorinterp = (
            ColorInterp.red,
            ColorInterp.green,
            ColorInterp.blue,
        )

    return output_path


if __name__ == "__main__":

    file_name = sys.argv[1]
    categories = [float(value) for value in sys.argv[2].split(",")]

    geotiff_directory = Path.cwd() / "geotiff"
    input_path = geotiff_directory / file_name
    output_path = geotiff_directory / file_name.removeprefix("whout")

    result_output_path = convert_flood_categories(input_path, output_path, categories)
    print(result_output_path)