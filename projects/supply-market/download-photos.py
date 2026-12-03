"""Restore reviewed Wikimedia photos and verify the current Phase 4 manifest.

Run with Python 3 and Pillow. New sources are reviewed in the manifest first.
"""
import io
import json
import tempfile
from pathlib import Path
from urllib.request import Request, urlopen

from PIL import Image

ROOT = Path(__file__).resolve().parent
MANIFEST = ROOT / 'js/photo-assets.js'
IMAGE_ROOT = (ROOT / 'assets/images').resolve()
PREFIX = 'window.SupplyDeskPhotos = '

DOWNLOADS = {
    ("./assets/images/factories/f02-commons-2.jpg", "https://commons.wikimedia.org/wiki/File:Linia_do_produkcji_kosmetyk%C3%B3w_-_tubiarka.jpg"):
        "https://upload.wikimedia.org/wikipedia/commons/a/a9/Linia_do_produkcji_kosmetyk%C3%B3w_-_tubiarka.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=original",
    ("./assets/images/factories/f02-commons-1.jpg", "https://commons.wikimedia.org/wiki/File:Cosmetics_production_machine.jpg"):
        "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/57/Cosmetics_production_machine.jpg/1280px-Cosmetics_production_machine.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    ("./assets/images/factories/f04-commons-1.jpg", "https://commons.wikimedia.org/wiki/File:Puerto_Rican_man_working_at_a_packaging_and_labeling_factory_in_Newark,_New_Jersey.jpg"):
        "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6a/Puerto_Rican_man_working_at_a_packaging_and_labeling_factory_in_Newark%2C_New_Jersey.jpg/1280px-Puerto_Rican_man_working_at_a_packaging_and_labeling_factory_in_Newark%2C_New_Jersey.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    ("./assets/images/factories/f01-commons-1.jpg", "https://commons.wikimedia.org/wiki/File:A_close_up_scene_of_traditional_grinding_of_scissors.JPG"):
        "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/07/A_close_up_scene_of_traditional_grinding_of_scissors.JPG/1280px-A_close_up_scene_of_traditional_grinding_of_scissors.JPG?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    ("./assets/images/factories/f07-commons-1.jpg", "https://commons.wikimedia.org/wiki/File:India_-_Varanasi_electric_fan_factory_-_1464.jpg"):
        "https://upload.wikimedia.org/wikipedia/commons/c/ca/India_-_Varanasi_electric_fan_factory_-_1464.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=original",
    ("./assets/images/factories/f06-commons-1.jpg", "https://commons.wikimedia.org/wiki/File:Garment_factory_in_Bangladesh_Women_working.jpg"):
        "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a5/Garment_factory_in_Bangladesh_Women_working.jpg/1280px-Garment_factory_in_Bangladesh_Women_working.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    ("./assets/images/factories/f06-commons-2.jpg", "https://commons.wikimedia.org/wiki/File:Automatic_Cutting_Machine.JPG"):
        "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/7c/Automatic_Cutting_Machine.JPG/1280px-Automatic_Cutting_Machine.JPG?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    ("./assets/images/factories/f05-commons-1.jpg", "https://commons.wikimedia.org/wiki/File:Inside_the_factory.jpg"):
        "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/7b/Inside_the_factory.jpg/1280px-Inside_the_factory.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    ("./assets/images/factories/f09-commons-1.jpg", "https://commons.wikimedia.org/wiki/File:Worker_uses_machinery_to_assemble_parts_in_a_factory_setting.jpg"):
        "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b9/Worker_uses_machinery_to_assemble_parts_in_a_factory_setting.jpg/1280px-Worker_uses_machinery_to_assemble_parts_in_a_factory_setting.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    ("./assets/images/factories/f08-commons-1.jpg", "https://commons.wikimedia.org/wiki/File:QSMM_Northrop_Terry_Towelling_Loom_2695.JPG"):
        "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f3/QSMM_Northrop_Terry_Towelling_Loom_2695.JPG/1280px-QSMM_Northrop_Terry_Towelling_Loom_2695.JPG?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    ("./assets/images/factories/f10-commons-1.jpg", "https://commons.wikimedia.org/wiki/File:Machine_places_components_on_a_circuit_board_during_manufacturing_in_a_factory_environment.jpg"):
        "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/7b/Machine_places_components_on_a_circuit_board_during_manufacturing_in_a_factory_environment.jpg/1280px-Machine_places_components_on_a_circuit_board_during_manufacturing_in_a_factory_environment.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    ("./assets/images/factories/f11-commons-1.jpg", "https://commons.wikimedia.org/wiki/File:Apple_packing_facility_interior.jpg"):
        "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/ce/Apple_packing_facility_interior.jpg/1280px-Apple_packing_facility_interior.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    ("./assets/images/factories/f11-commons-2.jpg", "https://commons.wikimedia.org/wiki/File:Coffee_coming_out_from_the_roasting_machine.jpg"):
        "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/7e/Coffee_coming_out_from_the_roasting_machine.jpg/1280px-Coffee_coming_out_from_the_roasting_machine.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    ("./assets/images/banners/b02-commons-1.jpg", "https://commons.wikimedia.org/wiki/File:Industrial_production_line_operating_in_a_large_modern_factory.jpg"):
        "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/20/Industrial_production_line_operating_in_a_large_modern_factory.jpg/1280px-Industrial_production_line_operating_in_a_large_modern_factory.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    ("./assets/images/factories/f12-commons-2.jpg", "https://commons.wikimedia.org/wiki/File:Production_line.jpg"):
        "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/aa/Production_line.jpg/1280px-Production_line.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    ("./assets/images/products/g007-commons-1.jpg", "https://commons.wikimedia.org/wiki/File:Cardbord_box_001.jpg"):
        "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/36/Cardbord_box_001.jpg/1280px-Cardbord_box_001.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    ("./assets/images/products/g001-commons-1.jpg", "https://commons.wikimedia.org/wiki/File:Detatchable_kitchen.jpg"):
        "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2b/Detatchable_kitchen.jpg/1280px-Detatchable_kitchen.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    ("./assets/images/factories/f09-commons-3.jpg", "https://commons.wikimedia.org/wiki/File:Worker_assembles_metal_parts_in_factory.jpg"):
        "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/59/Worker_assembles_metal_parts_in_factory.jpg/1280px-Worker_assembles_metal_parts_in_factory.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    ("./assets/images/factories/f04-commons-3.jpg", "https://commons.wikimedia.org/wiki/File:Printing_machine_in_press.jpg"):
        "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/06/Printing_machine_in_press.jpg/1280px-Printing_machine_in_press.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    ("./assets/images/products/g018-commons-3.jpg", "https://commons.wikimedia.org/wiki/File:VIA_Labs_VL810_4-Port_USB_3.0_Hub_(5691463197).jpg"):
        "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/44/VIA_Labs_VL810_4-Port_USB_3.0_Hub_%285691463197%29.jpg/1280px-VIA_Labs_VL810_4-Port_USB_3.0_Hub_%285691463197%29.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    ("./assets/images/products/g030-commons-3.jpg", "https://commons.wikimedia.org/wiki/File:Kiwi_fruit_cutopen.jpg"):
        "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/82/Kiwi_fruit_cutopen.jpg/1280px-Kiwi_fruit_cutopen.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
}


def verify_image(data, suffix):
    expected = {'.jpg': 'JPEG', '.jpeg': 'JPEG', '.webp': 'WEBP'}[suffix]
    if len(data) <= 10 * 1024:
        raise ValueError('image must exceed 10 KiB')
    with Image.open(io.BytesIO(data)) as image:
        if image.format != expected:
            raise ValueError(f'expected {expected}, found {image.format}')
        image.load()


def check_or_restore(photo):
    relative_path = photo['path']
    path = (ROOT / relative_path).resolve()
    if not path.is_relative_to(IMAGE_ROOT):
        raise ValueError(f'outside the image directory: {relative_path}')
    if path.exists():
        verify_image(path.read_bytes(), path.suffix.lower())
        return
    url = photo.get('download') or DOWNLOADS.get((relative_path, photo['source']))
    if not url:
        raise FileNotFoundError(f'no pinned download for {relative_path}')
    request = Request(url, headers={'User-Agent': 'SupplyDeskAssetDemo/1.1 (curated Commons photographs)'})
    with urlopen(request, timeout=20) as response:
        data = response.read()
    verify_image(data, path.suffix.lower())
    path.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.NamedTemporaryFile(dir=path.parent, suffix='.part', delete=False) as stage:
        stage_path = Path(stage.name)
        try:
            stage.write(data)
            stage.close()
            stage_path.rename(path)
        finally:
            stage_path.unlink(missing_ok=True)
    print('Restored', relative_path)


def main():
    text = MANIFEST.read_text(encoding='utf-8-sig').strip()
    if not text.startswith(PREFIX) or not text.endswith(';'):
        raise ValueError('unexpected photo-assets.js format')
    manifest = json.loads(text[len(PREFIX):-1])
    checked = 0
    failures = []
    for key, photos in manifest.items():
        for photo in photos:
            try:
                check_or_restore(photo)
                checked += 1
            except (OSError, ValueError, KeyError) as error:
                failures.append(f"{key} {photo.get('path')}: {error}")
    files = sorted(path for path in IMAGE_ROOT.rglob('*') if path.is_file())
    for path in files:
        try:
            verify_image(path.read_bytes(), path.suffix.lower())
        except (OSError, ValueError, KeyError) as error:
            failures.append(f'{path.relative_to(ROOT)}: {error}')
    print(f'{checked} manifest images and {len(files)} local files checked.')
    if failures:
        raise SystemExit('\n'.join(failures))


if __name__ == '__main__':
    main()
