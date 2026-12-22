![](https://img.shields.io/badge/Foundry-v14-informational)

# Parallax Tiles - v0.2.0 (Foundry v14 update)
* **Foundry VTT Compatibility**: v14
* **Original author**: EndlesNights#9000 ([original repository](https://github.com/EndlesNights/parallax-tiles))
* **v14 update**: Nioret. See [CHANGELOG.md](CHANGELOG.md) for what changed.

## Install
Paste this manifest URL into **Add-on Modules → Install Module**:
`https://raw.githubusercontent.com/Nioret/Nioret-s-Parallax/main/module.json`

This uses the same module ID as the original (`parallax-tiles`), so it replaces it, and tiles you've already configured keep their settings.

## Usage
Open a tile's configuration and go to the **Parallax** tab to enable it and set its strength.

## Description
Creates a perceived scenes of parallax and depth of motion to tiles, based on the retaliative position of the canvas view.

### Parallax Tile Options
![image](https://github.com/EndlesNights/parallax-tiles/assets/58280840/57964f9e-a6f6-4eac-8949-1d5ace508c8f)

### Mesh Parallax Mode
The tile mesh is moved relative to the game world.
Assets used from [Forgotten Adventures ](https://www.forgotten-adventures.net/)

https://github.com/EndlesNights/parallax-tiles/assets/58280840/17f93760-be3f-4ba5-8cf4-80d5f0ec62da


### Texture Parallax Mode
Where the tile mash stays static, and the textures UV coordinates are manipulated. In this example multiple tiles are stacked atop each other with different parallax factors set to create a sense of depth, along with the y-axis being locked.
Texture used in this example where made by Vicente Nitti (@vnitti), and can be found [here](https://vnitti.itch.io/glacial-mountains-parallax-background).

https://github.com/EndlesNights/parallax-tiles/assets/58280840/2a71f95c-f60c-4023-aa97-3eb3d934cf20


## Licenses
* The software component of this module is distributed under the [GNU AGPL-3.0 license](LICENSE.txt).

