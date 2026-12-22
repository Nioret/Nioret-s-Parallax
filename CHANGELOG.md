# Changelog

## 0.2.0 (Foundry v14 update by Nioret)
- Updated for Foundry VTT v14. Requires v14.
- Fixed "isEmpty is not defined" errors thrown on every tile redraw (the old global helper was removed from Foundry).
- Fixed tile positioning for v14, where a tile's x/y is its center rather than its top-left corner.
- Fixed the Default Parallax Factor setting being registered with an invalid scope; it is now a world setting.
- Parallax is now applied when a scene loads, not only after the first pan.
- Only parallax-enabled tiles are processed when tiles redraw, instead of rescanning every tile.
- Turning parallax off on a tile now puts it straight back in place.
- An invalid Parallax Factor formula now logs a warning and falls back to the default instead of erroring.

## 0.1.5
- Minor performance improvment with precomputeding

## 0.1.4
- Added backwards support for v11

## 0.1.2
- Modified the hint text to explain to better inform users of the equation asspect.

## 0.1.1
- Changed the Parallax Factor input field to a text field. Users can now write basic math equation when setting the Parallax Factor value.
	- The equations field is treated as a deterministic Roll. 
	- `@elevation` will be substituted out for the tiles absolute elevation value.
	- Allows for the use of any Javascript Math functions to be used within the equation.
- Added a Default Parallax Factor option in the settings.

## 0.1.0
 - Initial public test release build