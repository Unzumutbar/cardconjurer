/**
 * ============================================================================
 * AUTO FRAME MODULE
 * ============================================================================
 * This module provides automatic frame generation for the Card Conjurer card creator.
 * It handles frame detection, building, and layering for various MTG frame styles.
 * 
 * Key Components:
 * - Frame Type Configuration: Defines which frame builder to use and what features are supported
 * - Frame Letter Configuration: Defines paths, bounds, and transformations for each frame variant
 * - Unified Frame Builder: Creates frame objects with proper paths, masks, and bounds
 * - Auto Frame Logic: Orchestrates frame building and handles special cases
 * - UI Handler: Detects colors from card properties and triggers frame building
 * 
 * Dependencies (from global scope):
 * - card: The main card object containing all card data
 * - cardFrameProperties(): Function that determines frame properties based on card type
 * - addFrame(): Function that adds a frame to the canvas
 * - loadScript(): Function that loads pack scripts
 * - autoFramePack: Global variable tracking which frame pack is loaded
 * ============================================================================
 */


// ============================================================================
// SECTION 1: FRAME TYPE CONFIGURATION
// ============================================================================
// Defines the high-level configuration for each frame type, including which
// builder function to use, what features are supported (crowns, PT boxes, stamps),
// and which existing frames to preserve when auto-building.

/**
 * Gets the configuration for a specific frame type
 * @param {string} frameType - The frame type identifier (e.g., 'M15Regular-1', 'UB', 'Borderless')
 * @returns {Object} Configuration object with makeFrameFunction, support flags, and filters
 */
function getFrameTypeConfig(frameType) {
	const configs = {
		// Standard M15 frame
		'M15Regular-1': {
			group: 'Standard-3',
			makeFrameFunction: makeM15FrameByLetter,
			supportsCrown: true,      // Legendary crowns
			supportsPT: true,         // Power/Toughness boxes
			supportsStamp: false,     // Holo stamps
			filterFrames: (frame) => frame.name.includes('Extension')
		},
		
		// Accurate M15 frame
		'M15RegularNew': {
			group: 'Accurate',
			makeFrameFunction: makeM15NewFrameByLetter,
			supportsCrown: true,
			supportsPT: true,
			supportsStamp: false,
			filterFrames: (frame) => frame.name.includes('Extension')
		},
		
		// M15 with 8th Edition style elements
		'M15Eighth': {
			group: 'Custom',
			makeFrameFunction: makeM15EighthFrameByLetter,
			supportsCrown: true,
			supportsPT: true,
			supportsStamp: false,
			filterFrames: (frame) => frame.name.includes('Extension')
		},
		
		// Universes Beyond frame
		'UB': {
			group: 'Showcase-5',
			makeFrameFunction: makeUBFrameByLetter,
			supportsCrown: true,
			supportsPT: true,
			supportsStamp: true,
			filterFrames: (frame) => frame.name.includes('Extension') || frame.name.includes('Gray Holo Stamp') || frame.name.includes('Gold Holo Stamp')
		},
		
		// Universes Beyond (accurate version)
		'UBNew': {
			group: 'Accurate',
			makeFrameFunction: (letter, mask, maskToRightHalf, style) => {
				return makeM15NewFrameByLetter(letter, mask, maskToRightHalf, 'ub');
			},
			supportsCrown: true,
			supportsPT: true,
			supportsStamp: true,
			filterFrames: (frame) => frame.name.includes('Extension') || frame.name.includes('Gray Holo Stamp') || frame.name.includes('Gold Holo Stamp')
		},
		
		// Circuit frame
		'Circuit': {
			group: 'Custom',
			makeFrameFunction: makeCircuitFrameByLetter,
			supportsCrown: true,
			supportsPT: true,
			supportsStamp: false,
			filterFrames: (frame) => frame.name.includes('Extension')
		},
		
		// Etched foil frame
		'Etched': {
			group: 'Showcase-5',
			makeFrameFunction: makeEtchedFrameByLetter,
			supportsCrown: true,
			supportsPT: true,
			supportsStamp: true,
			filterFrames: (frame) => frame.name.includes('Extension')
		},
		
		// Phyrexian/Praetors frame
		'Praetors': {
			group: 'Showcase-5',
			makeFrameFunction: makePhyrexianFrameByLetter,
			supportsCrown: true,
			supportsPT: true,
			supportsStamp: false,
			filterFrames: (frame) => frame.name.includes('Extension')
		},
		
		// 7th Edition frame
		'Seventh': {
			group: 'Misc-2',
			makeFrameFunction: makeSeventhEditionFrameByLetter,
			supportsCrown: false,
			supportsPT: false,
			supportsStamp: false,
			filterFrames: (frame) => frame.name.includes('Extension') || frame.name.includes('DCI Star')
		},
		
		// M15 Box Topper / Extended Art
		'M15BoxTopper': {
			group: 'Showcase-5',
			makeFrameFunction: (letter, mask, maskToRightHalf, style) => {
				return makeExtendedArtFrameByLetter(letter, mask, maskToRightHalf, style, false);
			},
			supportsCrown: true,
			supportsPT: true,
			supportsStamp: false,
			filterFrames: (frame) => frame.name.includes('Extension')
		},
		
		// M15 Extended Art (shorter variant)
		'M15ExtendedArtShort': {
			group: 'Showcase-5',
			makeFrameFunction: (letter, mask, maskToRightHalf, style) => {
				return makeExtendedArtFrameByLetter(letter, mask, maskToRightHalf, style, true);
			},
			supportsCrown: true,
			supportsPT: true,
			supportsStamp: false,
			filterFrames: (frame) => frame.name.includes('Extension')
		},
		
		// 8th Edition frame
		'8th': {
			group: 'Misc-2',
			makeFrameFunction: make8thEditionFrameByLetter,
			supportsCrown: false,
			supportsPT: true,
			supportsStamp: false,
			filterFrames: (frame) => frame.name.includes('Extension')
		},
		
		// Borderless (Alt) frame
		'Borderless': {
			group: 'Showcase-5',
			makeFrameFunction: makeBorderlessFrameByLetter,
			supportsCrown: true,
			supportsPT: true,
			supportsStamp: false,
			filterFrames: (frame) => frame.name.includes('Extension')
		},
		
		// Borderless (Alt) Universes Beyond Frame
		'BorderlessUB': {
			group: 'Showcase-5',
			makeFrameFunction: (letter, mask, maskToRightHalf, style) => {
				return makeBorderlessFrameByLetter(letter, mask, maskToRightHalf, style, true);
			},
			supportsCrown: true,
			supportsPT: true,
			supportsStamp: false,
			filterFrames: (frame) => frame.name.includes('Extension') || frame.name.includes('Gray Holo Stamp') || frame.name.includes('Gold Holo Stamp')
		},
		
		// M15 Eighth Edition Universes Beyond (custom hybrid)
		'M15EighthUB': {
			group: 'Custom',
			makeFrameFunction: makeM15EighthUBFrameByLetter,
			supportsCrown: true,
			supportsPT: true,
			supportsStamp: true,  // Uses special multicolor stamp handling
			filterFrames: (frame) => frame.name.includes('Extension') || frame.name.includes('Gray Holo Stamp') || frame.name.includes('Gold Holo Stamp')
		},
		
		// Full Art (accurate version)
		'FullArtNew': {
			group: 'Accurate',
			makeFrameFunction: (letter, mask, maskToRightHalf, style) => {
				return makeM15NewFrameByLetter(letter, mask, maskToRightHalf, 'fullart');
			},
			supportsCrown: true,
			supportsPT: true,
			supportsStamp: false,
			filterFrames: (frame) => frame.name.includes('Extension')
		},
		
		// Japan Showcase frame
		'JapanShowcase': {
			group: 'Showcase-5',
			makeFrameFunction: makeJapanShowcaseFrameByLetter,
			supportsCrown: false,
			supportsPT: true,
			supportsStamp: true,
			filterFrames: (frame) => frame.name.includes('Extension')
		},
		
		// Vault (BIG) frame
		'Vault': {
			group: 'Showcase-5',
			makeFrameFunction: makeVaultFrameByLetter,
			supportsCrown: true,
			supportsPT: true,
			supportsStamp: true,
			filterFrames: (frame) => frame.name.includes('Extension')
		},
		
		// Adventure frame
		'Adventure': {
			group: 'Showcase-5',
			makeFrameFunction: makeAdventureFrameByLetter,
			supportsCrown: true,
			supportsPT: true,
			supportsStamp: false,
			filterFrames: (frame) => frame.name.includes('Extension')
		},
		
		// Omen frame
		'Omen': {
			group: 'Showcase-5',
			makeFrameFunction: makeOmenFrameByLetter,
			supportsCrown: true,
			supportsPT: true,
			supportsStamp: false,
			filterFrames: (frame) => frame.name.includes('Extension')
		},

		// Prepare frame
		'Prepare': {
			group: 'Standard-3',
			makeFrameFunction: makePrepareFrameByLetter,
			supportsCrown: true,
			supportsPT: true,
			supportsStamp: false,
			filterFrames: (frame) => frame.name.includes('Extension')
		}
	};
	
	return configs[frameType];
}


// ============================================================================
// SECTION 2: FRAME LETTER CONFIGURATION
// ============================================================================
// Defines the detailed configuration for each frame type's color variants.
// This includes:
// - frameNames: Human-readable names for each color (W=White, U=Blue, etc.)
// - basePath: Root directory for frame assets
// - bounds: Position and size of frame elements (crowns, PT boxes, stamps)
// - pathBuilder: Function to construct the file path for a given color/mask
// - maskPath: Function to construct mask file paths
// - letterTransform: Function to transform letters before processing (e.g., strip land indicators)

/**
 * Gets the letter-based configuration for a specific frame type
 * @param {string} frameType - The frame type identifier
 * @returns {Object} Configuration with frameNames, paths, bounds, and transformation functions
 */
function getFrameLetterConfig(frameType) {
	// Color letter mappings used by most frame types
	const standardFrameNames = {
		'W': 'White',
		'U': 'Blue',
		'B': 'Black',
		'R': 'Red',
		'G': 'Green',
		'M': 'Multicolored',
		'A': 'Artifact',
		'L': 'Land',
		'C': 'Colorless',
		'V': 'Vehicle',
		'WL': 'White Land',
		'UL': 'Blue Land',
		'BL': 'Black Land',
		'RL': 'Red Land',
		'GL': 'Green Land',
		'ML': 'Multicolored Land'
	};

	// Extended color mappings for Universes Beyond and Nyx enchantment variants
	const extendedFrameNames = {
		...standardFrameNames,
		'WE': 'White Enchantment',
		'UE': 'Blue Enchantment',
		'BE': 'Black Enchantment',
		'RE': 'Red Enchantment',
		'GE': 'Green Enchantment',
		'ME': 'Multicolored Enchantment',
		'AE': 'Artifact Enchantment'
	};

	const configs = {
		'M15': {
			frameNames: standardFrameNames,
			basePath: '/img/frames/m15/',
			bounds: {
				crownBorderCover: {height: 0.0177, width: 0.9214, x: 0.0394, y: 0.0277},
				crown: {height: 0.1667, width: 0.9454, x: 0.0274, y: 0.0191},
				innerCrown: {height: 0.0239, width: 0.672, x: 0.164, y: 0.0239},
				pt: {height: 0.0733, width: 0.188, x: 0.7573, y: 0.8848}
			},
			pathBuilder: (letter, mask, style) => {
				if (mask === 'Crown') return `crowns/m15Crown${letter}.png`;
				if (mask === 'Inner Crown') return `innerCrowns/m15InnerCrown${letter}${style}.png`;
				if (mask === 'PT') return `regular/m15PT${letter}.png`;

				// Main frame
				let path = `${style.toLowerCase()}/m15Frame${letter}.png`;
				if (style === 'snow') {
					path = path.replace(`m15Frame${letter}`, letter.toLowerCase());
				} else if (letter.includes('L') && letter.length > 1) {
					path = path.replace(`m15Frame${letter}`, `l${letter[0].toLowerCase()}`);
				}
				if (style === 'Nyx') {
					path = path.replace('.png', 'Nyx.png');
				}
				return path;
			},
			maskPath: (mask) => `regular/m15Mask${mask}.png`,
			letterTransform: (letter, mask, style) => {
				// Crown and Inner Crown have no land-colored variants — strip the 'L' indicator.
				// For all other layers (Rules, Frame, Type, Title, Pinline, Border) the pathBuilder
				// already maps 'WL' → 'lw.png' etc., so preserve the full letter.
				if ((mask === 'Crown' || mask === 'Inner Crown') && letter.includes('L') && letter.length > 1) {
					return letter[0];
				}
				if (letter === 'L' && style === 'Nyx') {
					return {letter, style: 'regular'};
				}
				return letter;
			}
		},
		'M15New': {
			frameNames: extendedFrameNames,
			basePath: '/img/frames/m15/',
			bounds: {
				crownBorderCover: {x:0, y:0, width:1, height:137/2814},
				crown: {x:44/2010, y:53/2814, width:1922/2010, height:493/2814},
				innerCrown: {x:329/2010, y:70/2814, width:1353/2010, height:64/2814},
				pt: {height: 0.0733, width: 0.188, x: 0.7573, y: 0.8848},
				stamp: {x:857/2015, y:2534/2814, width:299/2015, height:137/2814}
			},
			pathBuilder: (letter, mask, style) => {
				if (mask === 'Crown') {
					let framePath = style === 'ub' ? 'ub/' : '';
					return `${framePath}crowns/new/${letter.toLowerCase()}.png`;
				}
				if (mask === 'Inner Crown') return `innerCrowns/new/${style.toLowerCase()}/${letter.toLowerCase()}.png`;
				if (mask === 'Stamp' && style === 'ub') return `new/ub/stamp/${letter.toLowerCase()}.png`;
				if (mask === 'PT') {
					if (style === 'ub') return `ub/pt/${letter.toLowerCase()}.png`;
					return `regular/m15PT${letter}.png`;
				}
				
				// Main frame
				let stylePath = style !== 'regular' ? `${style.toLowerCase()}/` : '';
				return `new/${stylePath}${letter.toLowerCase()}.png`;
			},
			maskPath: (mask) => `new/${mask.toLowerCase()}.png`,
			letterTransform: (letter, mask, style) => {
				if (style === 'ubnyx') {
					letter += 'E';
					if (mask === 'Inner Crown') style = 'nyx';
					else style = 'ub';
				}
				
				if (letter.length === 2) {
					letter = letter.split("").reverse().join("");
				}
				
				if ((mask === 'Crown' || mask === 'PT' || mask?.includes('Stamp')) && (letter.includes('L') || letter.includes('E')) && letter.length > 1) {
					letter = letter[1];
				}
				
				return {letter, style, frameName: letter.split("").reverse().join("")};
			}
		},
		'M15Eighth': {
			frameNames: standardFrameNames,
			basePath: '/img/frames/',
			bounds: {
				crownBorderCover: {height: 0.0177, width: 0.9214, x: 0.0394, y: 0.0277},
				crown: {height: 0.1667, width: 0.9454, x: 0.0274, y: 0.0191},
				innerCrown: {height: 0.0239, width: 0.672, x: 0.164, y: 0.0239},
				pt: {x:0.7573, y:1901/2100, width:0.188, height:0.0733}
			},
			pathBuilder: (letter, mask, style) => {
				if (mask === 'Crown') return `m15/crowns/m15Crown${letter}.png`;
				if (mask === 'Inner Crown') return `m15/innerCrowns/m15InnerCrown${letter}${style}.png`;
				if (mask === 'PT') return `m15/regular/m15PT${letter}.png`;
				return `custom/m15-eighth/${style.toLowerCase()}/${letter.toLowerCase()}.png`;
			},
			maskPath: (mask) => {
				if (mask.toLowerCase() === 'border' || mask.toLowerCase() === 'frame') {
					return `custom/m15-eighth/regular/${mask}.png`;
				}
				return `m15/regular/m15Mask${mask}.png`;
			},
			letterTransform: (letter, mask, style) => {
				// Crown and Inner Crown have no land-colored variants — strip the 'L' indicator.
				// The pathBuilder handles 'WL' → 'wl.png' etc. for all other layers.
				if ((mask === 'Crown' || mask === 'Inner Crown') && letter.includes('L') && letter.length > 1) {
					return letter[0];
				}
				if (letter === 'L' && style === 'Nyx') {
					return {letter, style: 'regular'};
				}
				return letter;
			}
		},
		'M15EighthUB': {
			frameNames: extendedFrameNames,
			basePath: '/img/frames/',
			bounds: {
				crownBorderCover: {height: 0.0177, width: 0.9214, x: 0.0394, y: 0.0277},
				crown: {height: 0.1667, width: 0.9454, x: 0.0274, y: 0.0191},
				innerCrown: {height: 0.0239, width: 0.672, x: 0.164, y: 0.0239},
				pt: {height: 0.0733, width: 0.188, x: 0.7573, y: 1901/2100},
				stamp: {x: 0.4254, y: 0.9005, width: 0.1494, height: 0.0486}
			},
			pathBuilder: (letter, mask, style) => {
				if (mask === 'Crown') return `m15/ub/crowns/m15Crown${letter}.png`;
				if (mask === 'Inner Crown') return `m15/innerCrowns/m15InnerCrown${letter}${style}UB.png`;
				if (mask === 'PT') return `m15/ub/pt/${letter}.png`;
				if (mask === 'Stamp') {
					// For multicolor stamps, always use 'm' as base
					if (letter.length > 1) {
						return `custom/m15-eighth/ub/stamp/m.png`;
					}
					return `custom/m15-eighth/ub/stamp/${letter.toLowerCase()}.png`;
				}
				return `custom/m15-eighth/ub/${letter.toLowerCase()}.png`;
			},
			maskPath: (mask, frameMask, letter) => {
				if (mask.toLowerCase() === 'border' || mask.toLowerCase() === 'frame') {
					return `custom/m15-eighth/regular/${mask}.png`;
				}
				return `m15/regular/m15Mask${mask}.png`;
			},
			letterTransform: (letter, mask, style) => {
				if (style === 'Nyx') letter += 'E';
				// Strip land indicator 'L' or enchantment indicator 'E' for all masks and main frame
				if ((letter.includes('L') || letter.includes('E')) && letter.length > 1) {
					return letter[0];
				}
				return letter;
			}
		},
		'Borderless': {
			frameNames: standardFrameNames,
			basePath: '/img/frames/',
			bounds: {
				crownBorderCover: {height: 0.0177, width: 0.9214, x: 0.0394, y: 0.0277},
				crown: {height: 0.1024, width: 0.9387, x: 0.0307, y: 0.0191},
				pt: { height: 140/2100, width: 274/1500, x: 1146/1500, y: 1861/2100},
				stamp: {height: 0.0486, width: 0.1494, x: 0.4254, y: 0.9005}
			},
			pathBuilder: (letter, mask, style, universesBeyond) => {
				if (mask === 'Crown') {
					if (universesBeyond) {
						return `m15/ub/crowns/floating/${letter.toLowerCase()}.png`;
					}
					return `m15/crowns/m15Crown${letter}Floating.png`;
				}
				if (mask === 'PT') return `m15/borderless/pt/${letter.toLowerCase()}.png`;
				if (mask === 'Stamp' && universesBeyond) return `m15/ub/regular/stamp/${letter.toLowerCase()}.png`;
				return `m15/borderless/m15GenericShowcaseFrame${letter}.png`;
			},
			maskPath: (mask) => `m15/regular/m15Mask${mask}.png`,
			letterTransform: (letter, mask) => {
				// Strip land indicator 'L' from all masks and main frame for Borderless
				if (letter.includes('L') && letter.length > 1) {
					return letter[0];
				}
				// There is no vehicle frame, only a vehicle P/T box
				if (letter === 'V' && mask !== 'PT') return 'A';
				return letter;
			}
		},
		'8thEdition': {
			frameNames: standardFrameNames,
			basePath: '/img/frames/8th/',
			bounds: {
				pt: {x: 1461/2010, y: 2481/2814, width: 414/2010, height: 218/2814}
			},
			pathBuilder: (letter, mask, style) => {
				if (mask === 'PT') return `pt/${letter.toLowerCase()}.png`;
				// Handle Nyx style
				if (style === 'Nyx') return `nyx/${letter.toLowerCase()}.png`;
				// Handle land frames (keep WL, UL, etc. format)
				if (letter.length > 1 && letter.includes('L')) {
					return `${letter.toLowerCase()}.png`;
				}
				return `${letter.toLowerCase()}.png`;
			},
			maskPath: (mask) => {
				// 8th Edition masks are .png files, not .svg
				return `${mask.toLowerCase()}.png`;
			},
			letterTransform: (letter, mask, style) => {
				if (mask === 'PT' && letter.includes('L') && letter.length > 1) {
					return letter[0];
				}
				// For Nyx frames, strip the 'L' for land frames
				if (style === 'Nyx' && letter.includes('L') && letter.length > 1) {
					return letter[0];
				}
				return letter;
			}
		},
		'ExtendedArt': {
			frameNames: standardFrameNames,
			basePath: '/img/frames/',
			bounds: {
				crownBorderCover: {height: 0.0177, width: 0.9214, x: 0.0394, y: 0.0277},
				crown: {height: 0.1024, width: 0.9387, x: 0.0307, y: 0.0191},
				crownOutline: {height: 0.1062, width: 0.944, x: 0.028, y: 0.0172},
				innerCrown: {height: 0.0239, width: 0.672, x: 0.164, y: 0.0239},
				pt: {height: 0.0733, width: 0.188, x: 0.7573, y: 0.8848}
			},
			pathBuilder: (letter, mask, style, short) => {
				if (mask === 'Crown') return `m15/crowns/m15Crown${letter}Floating.png`;
				if (mask === 'Crown Outline' || mask === 'Legend Crown Outline') return `m15/crowns/m15CrownFloatingOutline.png`;
				if (mask === 'Inner Crown') return `m15/innerCrowns/m15InnerCrown${letter}${style}.png`;
				if (mask === 'PT') return `m15/regular/m15PT${letter}.png`;
				
				// Main frame
				if (style !== 'regular') {
					let path = `extended/regular/${style.toLowerCase()}/${letter.toLowerCase()}.png`;
					if (short) path = path.replace('/regular/', '/shorter/');
					return path;
				} else if (short) {
					return `m15/boxTopper/short/${letter.toLowerCase()}.png`;
				}
				return `m15/boxTopper/m15BoxTopperFrame${letter}.png`;
			},
			maskPath: (mask, short) => {
				if (mask === 'Title Cutout') {
					return short ? `extended/shorter/titleCutout.png` : `m15/boxTopper/m15BoxTopperTitleCutout.png`;
				}
				if (short && ['Frame', 'Rules', 'Type', 'Pinline'].includes(mask)) {
					let extension = mask === 'Type' ? '.png' : '.svg';
					return `m15/boxTopper/short/${mask.toLowerCase().replace('rules', 'text')}${extension}`;
				}
				return `m15/regular/m15Mask${mask}.png`;
			},
			letterTransform: (letter, mask) => {
				// Strip land indicator 'L' for all masks and main frame
				if (letter.includes('L') && letter.length > 1) {
					return letter[0];
				}
				return letter;
			}
		},
		'UB': {
			frameNames: extendedFrameNames,
			basePath: '/img/frames/m15/',
			bounds: {
				crownBorderCover: {height: 0.0177, width: 0.9214, x: 0.0394, y: 0.0277},
				crown: {height: 0.1667, width: 0.9454, x: 0.0274, y: 0.0191},
				innerCrown: {height: 0.0239, width: 0.672, x: 0.164, y: 0.0239},
				pt: {height: 0.0733, width: 0.188, x: 0.7573, y: 0.8848},
				stamp: {height: 0.0486, width: 0.1494, x: 0.4254, y: 0.9005}
			},
			pathBuilder: (letter, mask, style) => {
				if (mask === 'Crown') return `ub/crowns/m15Crown${letter}.png`;
				if (mask === 'Inner Crown') return `innerCrowns/m15InnerCrown${letter}${style}UB.png`;
				if (mask === 'Stamp') return `ub/regular/stamp/${letter.toLowerCase()}.png`;
				if (mask === 'PT') {
					let ptLetter = letter === 'L' ? 'C' : letter;
					return `ub/pt/${ptLetter.toLowerCase()}.png`;
				}
				return `ub/regular/${letter.toLowerCase()}.png`;
			},
			maskPath: (mask) => `regular/m15Mask${mask}.png`,
			letterTransform: (letter, mask, style) => {
				if (letter === 'C') letter = 'L';
				if (style === 'Nyx') letter += 'E';
				// Strip land indicator 'L' or enchantment indicator 'E' for all masks and main frame
				if ((letter.includes('L') || letter.includes('E')) && letter.length > 1) {
					return letter[0];
				}
				return letter;
			}
		},
		'Circuit': {
			frameNames: standardFrameNames,
			basePath: '/img/frames/',
			bounds: {
				crownBorderCover: {height: 0.0177, width: 0.9214, x: 0.0394, y: 0.0277},
				crown: {height: 0.1667, width: 0.9454, x: 0.0274, y: 0.0191},
				pt: {height: 0.0733, width: 0.188, x: 0.7573, y: 0.8848}
			},
			pathBuilder: (letter, mask) => {
				if (mask === 'Crown') return `m15/ub/crowns/m15Crown${letter}.png`;
				if (mask === 'PT') return `m15/ub/pt/${letter.toLowerCase()}.png`;
				// Handle land frames (keep WL, UL, etc. format)
				if (letter.length > 1 && letter.includes('L')) {
					return `custom/circuit/${letter.toLowerCase()}.png`;
				}
				return `custom/circuit/${letter.toLowerCase()}.png`;
			},
			maskPath: (mask) => {
				// Circuit uses M15 regular masks
				return `m15/regular/m15Mask${mask}.png`;
			},
			letterTransform: (letter, mask) => {
				// Strip land indicator 'L' for all masks and main frame
				if (letter.includes('L') && letter.length > 1) {
					return letter[0];
				}
				return letter;
			}
		},
		'Etched': {
			frameNames: standardFrameNames,
			basePath: '/img/frames/etched/',
			bounds: {
				crownBorderCover: {height: 0.0177, width: 0.9214, x: 0.0394, y: 0.0277},
				crown: {x:0.0307, y:0.0191, width:0.9387, height:0.092},
				pt: {height: 0.0733, width: 0.188, x: 0.7573, y: 0.8848},
				stamp: {x:0.42, y:0.9062, width:0.16, height:0.0453}
			},
			pathBuilder: (letter, mask) => {
				if (mask === 'Crown') return `regular/crowns/${letter}.png`;
				if (mask === 'PT') return `regular/pt/${letter}.png`;
				if (mask === 'Stamp') return `regular/holo/${letter}.png`;
				return `regular/${letter.toLowerCase()}.png`;
			},
			maskPath: (mask) => {
				// Etched frames don't have separate Pinline masks - it's baked into the frame
				if (mask === 'Pinline') return null;
				return `regular/${mask.toLowerCase()}.svg`;
			},
			letterTransform: (letter, mask) => {
				// Strip land indicator 'L' for all masks and main frame
				if (letter.includes('L') && letter.length > 1) {
					return letter[0];
				}
				return letter;
			}
		},
		'Phyrexian': {
			frameNames: standardFrameNames,
			basePath: '/img/frames/m15/praetors/',
			bounds: {
				crownBorderCover: {height: 0.0177, width: 0.9214, x: 0.0394, y: 0.0277},
				crown: {x: 0, y: 0, width: 1, height: 0.0476},
				pt: {x: 0.746, y: 0.8858, width: 0.212, height: 0.0772}
			},
			pathBuilder: (letter, mask) => {
				if (mask === 'Crown') return `${letter.toLowerCase()}Crown.png`;
				if (mask === 'PT') return `${letter.toLowerCase()}pt.png`;
				return `${letter.toLowerCase()}.png`;
			},
			maskPath: (mask) => {
				// Praetors have a special pinline.png instead of pinline.svg
				if (mask === 'Pinline') return `pinline.png`;
				// Rules Text mask is text.svg instead of rules.svg
				if (mask === 'Rules') return `text.svg`;
				// Frame and Border are in praetors folder
				if (mask === 'Frame' || mask === 'Border') return `${mask.toLowerCase()}.${mask === 'Border' ? 'png' : 'svg'}`;
				// Title and Type use M15 regular masks
				if (mask === 'Title' || mask === 'Type') return `../regular/m15Mask${mask}.png`;
				return `${mask.toLowerCase()}.svg`;
			},
			letterTransform: (letter, mask) => {
				// Strip land indicator 'L' for all masks and main frame
				if (letter.includes('L') && letter.length > 1) {
					return letter[0];
				}
				return letter;
			}
		},
		'SeventhEdition': {
			frameNames: {
				...standardFrameNames,
				'ML': 'Multicolored Land' // Override
			},
			basePath: '/img/frames/seventh/',
			bounds: {},
			pathBuilder: (letter, mask) => {
				return `regular/${letter.toLowerCase()}.png`;
			},
			maskPath: (mask) => {
				if (mask === 'Textbox Pinline') return `regular/trim.svg`;
				return `regular/${mask.toLowerCase()}.svg`;
			},
			letterTransform: (letter) => {
				if (letter === 'V') return 'A';
				if (letter === 'ML') return 'L';
				return letter;
			}
		},
		'JapanShowcase': {
			frameNames: {
				...standardFrameNames,
				'bAlt': 'Black (Alt)'  // Special alternate black variant
			},
			basePath: '/img/frames/m15/japanShowcase/',
			bounds: {
				crownBorderCover: {height: 0.0177, width: 0.9214, x: 0.0394, y: 0.0277},
				crown: {height: 0.1667, width: 0.9454, x: 0.0274, y: 0.0191},
				pt: {x: 0.7771, y: 0.8876, width: 0.1720, height: 0.0593},
				stamp: {x: 877/2010, y: 2537/2814, width: 0.1264, height: 0.0452}
			},
			pathBuilder: (letter, mask) => {
				const colorLetter = letter === 'bAlt' ? 'bAlt' : letter.toLowerCase();
				if (mask === 'PT') return `pt/${colorLetter}.png`;
				if (mask === 'Stamp') return `stamp/${colorLetter}.png`;
				// Main frame - handle special case for land
				if (letter === 'L') return 'Land.png';
				return `${colorLetter}.png`;
			},
			maskPath: (mask) => {
				// Map mask names to Japan Showcase mask files
				const maskMap = {
					'Pinline': 'mask/MaskPinline.png',
					'Title': 'mask/MaskTitle.png',
					'Type': 'mask/MaskType.png',
					'Rules': 'mask/MaskBottom.png',  // Rules uses the bottom mask
					'Border Pinline': 'mask/MaskBottomPinline.png',
					'Border': 'mask/MaskBottom.png',
					'Frame': 'border.png',  // Frame uses the border.png
					'PT Box Pinline': 'mask/MaskPtBoxPinline.png'
				};
				return maskMap[mask] || `mask/Mask${mask}.png`;
			},
			letterTransform: (letter, mask) => {
				// Strip land indicator 'L' for all masks except main frame
				if (letter.includes('L') && letter.length > 1 && mask) {
					return letter[0];
				}
				// For vehicles, use artifact
				if (letter === 'V') return 'A';
				return letter;
			}
		},
		'Vault': {
			frameNames: standardFrameNames,
			basePath: '/img/frames/vault/',
			bounds: {
				crown: {x: -88/2010, y: -80/2814, width: 2187/2010, height: 2975/2814},
				crownBorderCover: {height: 0.0177, width: 0.9214, x: 0.0394, y: 0.0277},
				pt: {x: 0, y: 0, width: 1, height: 1},
				stamp: {x: 835/2010, y: 2507/2814, width: 341/2010, height: 151/2814},
				plainStamp: {x: 917/2010, y: 2563/2814, width: 0.0894, height: 0.0320}
			},
			pathBuilder: (letter, mask) => {
				const colorLetter = letter.toLowerCase();
				if (mask === 'Crown') return `crown/${colorLetter}.png`;
				if (mask === 'PT') return `pt/${colorLetter}.png`;
				if (mask === 'Stamp') return `stamp/${colorLetter}.png`;
				if (mask === 'Plain Stamp') return '../m15/holoStamps/stamp.png';
				return `${colorLetter}.png`;
			},
			maskPath: (mask) => {
				// Map mask names to Vault mask files
				const maskMap = {
					'Pinline': 'masks/maskPinlines.png',
					'Title': 'masks/maskTitle.png',
					'Type': 'masks/maskType.png',
					'Rules': 'masks/maskRules.png',
					'Text Boxes': 'masks/maskTextBoxes.png',
					'Frame': 'masks/maskFrame.png',
					'Borderless': 'masks/maskBorderless.png',
					'Bottom Frame': 'masks/maskBottomFrame.png',
					'Bottom Frame No Border': 'masks/maskBottomFrameNoBorder.png',
					'No Border': 'masks/maskNoBorder.png',
					'Border': 'masks/maskBorder.png'
				};
				return maskMap[mask] || `masks/mask${mask}.png`;
			},
			letterTransform: (letter, mask) => {
				// Strip land indicator 'L' for all masks except main frame
				if (letter.includes('L') && letter.length > 1 && mask) {
					return letter[0];
				}
				// For vehicles, use artifact
				if (letter === 'V') return 'A';
				return letter;
			}
		},
		'Adventure': {
			frameNames: standardFrameNames,
			basePath: '/img/frames/adventure/',
			bounds: {
				crownBorderCover: {height: 0.0177, width: 0.9214, x: 0.0394, y: 0.0277},
				crown: {height: 0.1667, width: 0.9454, x: 0.0274, y: 0.0191},
				innerCrown: {height: 0.0239, width: 0.672, x: 0.164, y: 0.0239},
				pt: {x: 0.7573, y: 0.8848, width: 0.188, height: 0.0733}
			},
			pathBuilder: (letter, mask, style) => {
				const colorLetter = letter.toLowerCase();
				if (mask === 'Crown') return `../m15/crowns/m15Crown${letter}.png`;  // Use M15 crowns
				if (mask === 'Inner Crown') return `../m15/innerCrowns/m15InnerCrown${letter}${style}.png`;  // Use M15 inner crowns
				if (mask === 'PT') return `../m15/regular/m15PT${letter}.png`;  // Use M15 PT boxes
				// Handle Nyx style - Land has no Nyx variant, fall back to regular
				if (style === 'Nyx' && letter !== 'L') return `nyx/${colorLetter}.png`;
				// Main frame
				return `regular/${colorLetter}.png`;
			},
			maskPath: (mask) => {
				// Map mask names to Adventure mask files
				const maskMap = {
					'Pinline': 'regular/pinline.svg',
					'Title': '../m15/regular/m15MaskTitle.png',
					'Type': '../m15/regular/m15MaskType.png',
					'Rules': 'regular/book.svg',
					'Rules (Left)': 'regular/bookLeft.png',
					'Rules (Left, Multicolor)': 'regular/bookLeftMulticolor.png',
					'Rules (Right)': 'regular/bookRight.png',
					'Rules (Right, Multicolor)': 'regular/bookRightMulticolor.png',
					'Frame': 'regular/maskFrame.png',
					'Border': '../m15/regular/m15MaskBorder.png'
				};
				return maskMap[mask] || null;
			},
			letterTransform: (letter, mask) => {
				// Strip land indicator 'L' for all masks except main frame
				if (letter.includes('L') && letter.length > 1 && mask) {
					return letter[0];
				}
				// For vehicles, use artifact
				if (letter === 'V') return 'A';
				return letter;
			}
		},
		'Omen': {
			frameNames: standardFrameNames,
			basePath: '/img/frames/omen/',
			supportsCrown: true,
			supportsPT: true,
			supportsStamp: false,
			bounds: {
				crownBorderCover: {height: 0.0177, width: 0.9214, x: 0.0394, y: 0.0277},
				crown: {height: 0.1667, width: 0.9454, x: 0.0274, y: 0.0191},
				pt: {x: 0.7573, y: 0.8848, width: 0.188, height: 0.0733}
			},
			pathBuilder: (letter, mask, style) => {
				const colorLetter = letter.toLowerCase();
				if (mask === 'Crown') return `../m15/crowns/m15Crown${letter}.png`;  // Use M15 crowns
				if (mask === 'PT') return `../m15/regular/m15PT${letter}.png`;  // Use M15 PT boxes
				// Handle special Omen masks - these are separate colored overlays
				if (mask === 'Omen' || mask === 'Omen (Right Half)') {
					// Return null to use maskPath instead
					return null;
				}
				// Handle Nyx (enchantment) style
				if (style === 'nyx') return `nyx/${colorLetter}.png`;
				// Main frame
				return `regular/${colorLetter}.png`;
			},
			maskPath: (mask) => {
				// Map mask names to Omen mask files
				const maskMap = {
					'Pinline': 'regular/pinline.png',
					'Title': '../m15/regular/m15MaskTitle.png',
					'Type': '../m15/regular/m15MaskType.png',
					'Rules': 'regular/rules.png',
					'Frame': 'regular/maskFrame.png',
					'Rules (Right Half)': 'regular/rulesRight.png',
					'Omen': 'regular/omen.png',
					'Omen (Right Half)': 'regular/omenRight.png',
					'Omen Type/Title': 'regular/omenTypeTitle.png',
					'Border': '../m15/regular/m15MaskBorder.png'
				};
				return maskMap[mask] || null;
			},
			letterTransform: (letter, mask) => {
				// Strip land indicator 'L' for all masks except main frame
				if (letter.includes('L') && letter.length > 1 && mask) {
					return letter[0];
				}
				// For vehicles, use artifact
				if (letter === 'V') return 'A';
				return letter;
			}
		},
		'Prepare': {
			frameNames: standardFrameNames,
			basePath: '/img/frames/prepare/',
			supportsCrown: true,
			supportsPT: true,
			supportsStamp: false,
			bounds: {
				crownBorderCover: {height: 0.0177, width: 0.9214, x: 0.0394, y: 0.0277},
				crown: {height: 0.1667, width: 0.9454, x: 0.0274, y: 0.0191},
				pt: {x: 0.7573, y: 0.8848, width: 0.188, height: 0.0733}
			},
			pathBuilder: (letter, mask, style) => {
				const colorLetter = letter.toLowerCase();
				if (mask === 'Crown') return `../m15/crowns/m15Crown${letter}.png`;  // Use M15 crowns
				if (mask === 'PT') return `../m15/regular/m15PT${letter}.png`;  // Use M15 PT boxes
				if (style === 'nyx') return `nyx/${colorLetter}.png`;
				return `regular/${colorLetter}.png`;
			},
			maskPath: (mask) => {
				const maskMap = {
					'Pinline': 'regular/pinline.png',
					'Title': '../m15/regular/m15MaskTitle.png',
					'Type': '../m15/regular/m15MaskType.png',
					'Rules': 'regular/rules.png',
					'Frame': 'regular/frame.png',
					'Rules (Right Half)': 'regular/rulesRight.png',
					'Prepare Spell': 'regular/prepare.png',
					'Prepare Spell (Right Half)': 'regular/prepareRight.png',
					'Prepare Spell Pinline': 'regular/preparePinline.png',
					'Prepare Spell Type/Title': 'regular/prepareTypeTitle.png',
					'Border': '../m15/regular/m15MaskBorder.png'
				};
				return maskMap[mask] || null;
			},
			letterTransform: (letter, mask) => {
				if (letter.includes('L') && letter.length > 1 && mask) {
					return letter[0];
				}
				if (letter === 'V') return 'A';
				return letter;
			}
		}
	};

	return configs[frameType];
}


// ============================================================================
// SECTION 3: UNIFIED FRAME BUILDER
// ============================================================================
// This is the core function that builds frame objects based on configuration.
// It handles all frame types through a unified interface, applying letter
// transformations, constructing paths, and managing masks.

/**
 * Unified frame builder that creates frame objects for any frame type
 * @param {string} frameType - The frame type identifier (e.g., 'M15', 'UB', 'Borderless')
 * @param {string} letter - Color letter(s) (W, U, B, R, G, M, A, L, C, V, or combinations)
 * @param {string|boolean} mask - The mask type to apply ('Crown', 'PT', 'Stamp', etc.) or false for none
 * @param {boolean} maskToRightHalf - Whether to mask to the right half (for multicolor cards)
 * @param {string} style - Frame style variant ('regular', 'Nyx', 'snow', 'ub', etc.)
 * @param {*} extraParam - Additional parameter (varies by frame type, e.g., universesBeyond flag, short flag)
 * @returns {Object|null} Frame object with name, src, masks, and bounds, or null if mask doesn't exist
 */
function makeFrameByLetterUnified(frameType, letter, mask = false, maskToRightHalf = false, style = 'regular', extraParam = false) {
	const config = getFrameLetterConfig(frameType);
	if (!config) {
		console.error('Unknown frame type for makeFrameByLetter:', frameType);
		return {};
	}

	letter = letter.toUpperCase();
	
	// Apply letter transformation (handles stripping land/enchantment indicators, style changes, etc.)
	let transformResult = config.letterTransform ? config.letterTransform(letter, mask, style) : letter;
	if (typeof transformResult === 'object') {
		letter = transformResult.letter || letter;
		style = transformResult.style !== undefined ? transformResult.style : style;
		var originalFrameName = transformResult.frameName; // Store original frame name if provided
	} else {
		letter = transformResult; // If transformResult is a string, use it as the new letter
	}
	
	// Get human-readable frame name for display
	let frameNameKey = originalFrameName || letter;
	var frameName = config.frameNames[frameNameKey];

	// ----------------------------------------------------------------
	// SPECIAL FRAME ELEMENT HANDLERS
	// ----------------------------------------------------------------
	
	// Crown Border Cover: Black layer that covers the border under legendary crowns
	if (mask === "Crown Border Cover") {
		return {
			'name': 'Legend Crown Border Cover',
			'src': '/img/black.png',
			'masks': [],
			'bounds': config.bounds.crownBorderCover || {height: 0.0177, width: 0.9214, x: 0.0394, y: 0.0277}
		};
	}

	// Crown Outline: Special case for ExtendedArt frames
	if (frameType === 'ExtendedArt') {
		if (mask === "Legend Crown Outline" || mask === "Crown Outline") {
			let frame = {
				'name': 'Legend Crown Outline',
				'src': '/img/frames/m15/crowns/m15CrownFloatingOutline.png',
				'masks': [],
				'bounds': config.bounds.crownOutline
			};
			if (maskToRightHalf) {
				frame.masks.push({'src': '/img/frames/maskRightHalf.png', 'name': 'Right Half'});
			}
			return frame;
		}
	}

	// Legendary Crown
	if (mask === "Crown") {
		let frame = {
			'name': frameName + ' Legend Crown',
			'src': config.basePath + config.pathBuilder(letter, mask, style, extraParam),
			'masks': [],
			'bounds': config.bounds.crown
		};
		if (maskToRightHalf) {
			frame.masks.push({'src': '/img/frames/maskRightHalf.png', 'name': 'Right Half'});
		}
		return frame;
	}

	// Inner Crown: The inner Nyx starfield pattern inside legendary crowns
	if (mask === "Inner Crown") {
		let frame = {
			'name': frameName + ' ' + mask + ' (' + style + ')',
			'src': config.basePath + config.pathBuilder(letter, mask, style, extraParam),
			'masks': [],
			'bounds': config.bounds.innerCrown
		};
		if (maskToRightHalf) {
			frame.masks.push({'src': '/img/frames/maskRightHalf.png', 'name': 'Right Half'});
		}
		return frame;
	}

	// Holo Stamp
	if (mask === "Stamp") {
		// Special handling for M15EighthUB multicolor stamps
		// Multicolor stamps use 'm' as base and add color pinlines separately
		let stampLetter = letter;
		
		if (frameType === 'M15EighthUB') {
			// Check if this is a multicolor stamp (letter length > 1)
			// extraParam contains the full pinline for right-half stamps
			const fullPinline = extraParam || letter;
			if (fullPinline && fullPinline.length > 1) {
				stampLetter = 'm'; // Force lowercase 'm' for multicolor base stamp
			}
		}
		
		let frame = {
			'name': frameName + ' Holo Stamp',
			'src': config.basePath + config.pathBuilder(stampLetter, mask, style, extraParam),
			'masks': [],
			'bounds': config.bounds.stamp
		};
		
		if (maskToRightHalf) {
			frame.masks.push({'src': '/img/frames/maskRightHalf.png', 'name': 'Right Half'});
		}
		return frame;
	}

	// Plain Stamp: Base holo stamp for Vault frames
	if (mask === "Plain Stamp") {
		return {
			'name': 'Plain Holo Stamp',
			'src': config.basePath + config.pathBuilder(letter, mask, style, extraParam),
			'masks': [],
			'bounds': config.bounds.plainStamp
		};
	}

	// Stamp Pinline: Color overlay mask for M15EighthUB multicolor stamps
	// This applies a color tint through a pinline mask onto the base multicolor stamp
	if (mask === "Stamp Pinline") {
		let frame = {
			'name': frameName + ' Stamp',
			'src': config.basePath + `custom/m15-eighth/ub/stamp/${letter.toLowerCase()}.png`,
			'masks': [{
				'src': config.basePath + `custom/m15-eighth/ub/stamp/pinline.png`,
				'name': 'Pinline'
			}],
			'bounds': config.bounds.stamp
		};
		if (maskToRightHalf) {
			frame.masks.push({'src': '/img/frames/maskRightHalf.png', 'name': 'Right Half'});
		}
		return frame;
	}

	// Power/Toughness Box: The P/T box for creatures
	if (mask === 'PT') {
		return {
			'name': frameName + ' Power/Toughness',
			'src': config.basePath + config.pathBuilder(letter, mask, style, extraParam),
			'masks': [],
			'bounds': config.bounds.pt
		};
	}

	// Omen Mask: Special overlay mask for Omen frame type - applies to colored base frame
	if (mask === 'Omen' || mask === 'Omen (Right Half)') {
		let maskPathResult = config.maskPath(mask);
		if (!maskPathResult) return null;
		
		return {
			'name': frameName + ' Frame',
			'src': config.basePath + config.pathBuilder(letter, false, style, extraParam),
			'masks': [{
				'src': config.basePath + maskPathResult,
				'name': mask
			}],
			'bounds': {x: 0, y: 0, width: 1, height: 1}
		};
	}

	// ----------------------------------------------------------------
	// MAIN FRAME CONSTRUCTION
	// ----------------------------------------------------------------
	// Build the main frame object (doesn't pass mask for path, only applies mask layer)
	var frame = {
		'name': frameName + ' Frame',
		'src': config.basePath + config.pathBuilder(letter, false, style, extraParam)
	};

	// Apply masks to the frame (Title, Type, Rules, Frame, Border, Pinline, etc.)
	if (mask) {
		let maskPathResult = config.maskPath(mask, extraParam);
		
		// Only add mask if maskPath returns a valid path (not null)
		// Some frame types don't have certain masks (e.g., Etched has no separate Pinline)
		if (maskPathResult) {
			frame.masks = [{
				'src': config.basePath + maskPathResult,
				'name': mask
			}];

			// Add right-half mask for multicolor cards (splits frame vertically)
			if (maskToRightHalf) {
				frame.masks.push({
					'src': '/img/frames/maskRightHalf.png',
					'name': 'Right Half'
				});
			}
		} else {
			// If mask was requested but doesn't exist, return null (don't add a frame)
			return null;
		}
	} else {
		frame.masks = [];
	}

	return frame;
}


// ============================================================================
// SECTION 4: BACKWARD COMPATIBILITY WRAPPER FUNCTIONS
// ============================================================================
// These wrapper functions maintain compatibility with existing code that calls
// frame-specific builders. They all delegate to makeFrameByLetterUnified.

/**
 * Creates an M15 frame element
 * @param {string} letter - Color letter(s)
 * @param {string|boolean} mask - Mask type or false
 * @param {boolean} maskToRightHalf - Whether to mask to right half
 * @param {string} style - Frame style ('regular', 'Nyx', 'snow')
 * @returns {Object} Frame object
 */
function makeM15FrameByLetter(letter, mask = false, maskToRightHalf = false, style = 'regular') {
	return makeFrameByLetterUnified('M15', letter, mask, maskToRightHalf, style);
}

function makeM15NewFrameByLetter(letter, mask = false, maskToRightHalf = false, style = 'regular') {
	return makeFrameByLetterUnified('M15New', letter, mask, maskToRightHalf, style);
}

function makeM15EighthFrameByLetter(letter, mask = false, maskToRightHalf = false, style = 'regular') {
	return makeFrameByLetterUnified('M15Eighth', letter, mask, maskToRightHalf, style);
}

function makeM15EighthUBFrameByLetter(letter, mask = false, maskToRightHalf = false, style = false, extraParam = false) {
	return makeFrameByLetterUnified('M15EighthUB', letter, mask, maskToRightHalf, style, extraParam);
}

function makeBorderlessFrameByLetter(letter, mask = false, maskToRightHalf = false, style, universesBeyond = false) {
	return makeFrameByLetterUnified('Borderless', letter, mask, maskToRightHalf, style, universesBeyond);
}

function make8thEditionFrameByLetter(letter, mask = false, maskToRightHalf = false, style = 'regular') {
	return makeFrameByLetterUnified('8thEdition', letter, mask, maskToRightHalf, style);
}

function makeExtendedArtFrameByLetter(letter, mask = false, maskToRightHalf = false, style = 'regular', short = false) {
	return makeFrameByLetterUnified('ExtendedArt', letter, mask, maskToRightHalf, style, short);
}

function makeUBFrameByLetter(letter, mask = false, maskToRightHalf = false, style = false) {
	return makeFrameByLetterUnified('UB', letter, mask, maskToRightHalf, style);
}

function makeCircuitFrameByLetter(letter, mask = false, maskToRightHalf = false) {
	return makeFrameByLetterUnified('Circuit', letter, mask, maskToRightHalf, 'regular');
}

function makeEtchedFrameByLetter(letter, mask = false, maskToRightHalf = false, style = 'regular') {
	return makeFrameByLetterUnified('Etched', letter, mask, maskToRightHalf, style);
}

function makePhyrexianFrameByLetter(letter, mask = false, maskToRightHalf = false) {
	return makeFrameByLetterUnified('Phyrexian', letter, mask, maskToRightHalf, 'regular');
}

function makeSeventhEditionFrameByLetter(letter, mask = false, maskToRightHalf = false) {
	return makeFrameByLetterUnified('SeventhEdition', letter, mask, maskToRightHalf, 'regular');
}

function makeJapanShowcaseFrameByLetter(letter, mask = false, maskToRightHalf = false, style = 'regular') {
	return makeFrameByLetterUnified('JapanShowcase', letter, mask, maskToRightHalf, style);
}

function makeVaultFrameByLetter(letter, mask = false, maskToRightHalf = false, style = 'regular') {
	return makeFrameByLetterUnified('Vault', letter, mask, maskToRightHalf, style);
}

function makeAdventureFrameByLetter(letter, mask = false, maskToRightHalf = false, style = 'regular') {
	return makeFrameByLetterUnified('Adventure', letter, mask, maskToRightHalf, style);
}

function makeOmenFrameByLetter(letter, mask = false, maskToRightHalf = false, style = 'regular') {
	return makeFrameByLetterUnified('Omen', letter, mask, maskToRightHalf, style);
}

function makePrepareFrameByLetter(letter, mask = false, maskToRightHalf = false, style = 'regular') {
	return makeFrameByLetterUnified('Prepare', letter, mask, maskToRightHalf, style);
}


// ============================================================================
// SECTION 5: AUTO FRAME ORCHESTRATION
// ============================================================================
// The main logic that orchestrates building complete frames by layering
// multiple frame elements (crowns, stamps, PT boxes, pinlines, etc.) in the
// correct order. Handles special cases for different frame types.

/**
 * Computes and the frame layers for a given set of card attributes.
 * @param {string} frameType - The frame type identifier
 * @param {Array} colors - Array of color letters detected from the card
 * @param {string} mana_cost - The mana cost string
 * @param {string} type_line - The card type line
 * @param {string} power - The power/toughness string
 * @param {string} mana2Text - Secondary mana cost text (adventure/omen/prepare spell)
 * @returns {Array} Array of frame objects to push onto the card
 */
function buildAutoFrames(frameType, colors, mana_cost, type_line, power, mana2Text = '') {
	const config = getFrameTypeConfig(frameType);
	if (!config) {
		console.error('Unknown frame type:', frameType);
		return [];
	}

	var frames = [];

	// Get frame properties (pinline colors, PT, etc.) based on card attributes
	var properties = cardFrameProperties(colors, mana_cost, type_line, power,
		frameType === 'Borderless' || frameType === 'BorderlessUB' ? 'Borderless' :
		frameType === 'Etched' ? 'Etched' :
		frameType === 'Seventh' ? 'Seventh' : undefined);

	// ----------------------------------------------------------------
	// VAULT SPECIAL HANDLING FOR TWO-COLOR CARDS
	// ----------------------------------------------------------------
	// Vault frames use split colors (first color base + second color right half) for 2-color cards
	if (frameType === 'Vault' && colors.length === 2) {
		// Override frame to use split colors instead of multicolor
		properties.frame = colors[0];
		properties.frameRight = colors[1];
		// Rules should also be split
		properties.rules = colors[0];
		properties.rulesRight = colors[1];
	}

	// ----------------------------------------------------------------
	// JAPAN SHOWCASE SPECIAL HANDLING FOR TWO-COLOR CARDS
	// ----------------------------------------------------------------
	// Japan Showcase PT boxes use the second color instead of multicolor for 2-color cards
	if (frameType === 'JapanShowcase' && colors.length === 2) {
		// Use second color for PT box
		if (properties.pt) {
			properties.pt = colors[1];
		}
	}

	// ----------------------------------------------------------------
	// STYLE DETERMINATION
	// ----------------------------------------------------------------
	// Determine which style variant to use (regular, Nyx, snow, etc.)
	var style = 'regular';
	const isNyxEnchantment = type_line.toLowerCase().includes('enchantment creature') ||
		type_line.toLowerCase().includes('enchantment artifact') ||
		(document.querySelector('#autoframe-always-nyx').checked && type_line.toLowerCase().includes('enchantment'));

	// Universes Beyond and UBNew have special Nyx handling
	if (frameType === 'UB' || frameType === 'UBNew') {
		style = false;
		if (isNyxEnchantment) {
			style = 'Nyx';
		}
	} else if (frameType === '8th' && isNyxEnchantment) {
		style = 'Nyx';
	} else if (frameType !== 'Seventh' && frameType !== '8th' && frameType !== 'Borderless' && frameType !== 'BorderlessUB') {
		// Standard frames can be snow or Nyx
		if (type_line.toLowerCase().includes('snow')) {
			style = 'snow';
		} else if (isNyxEnchantment) {
			style = 'Nyx';
		}
	}

	// ----------------------------------------------------------------
	// FRAME LAYER BUILDING
	// ----------------------------------------------------------------
	// Build frames in Z-order (bottom to top). Each layer is added to the frames array.

	// LEGENDARY CROWNS (if legendary creature/planeswalker)
	if (config.supportsCrown && type_line.toLowerCase().includes('legendary')) {
		// Add inner Nyx starfield crowns for enchantments
		if (style === 'Nyx') {
			if (properties.pinlineRight) {
				frames.push(config.makeFrameFunction(properties.pinlineRight, 'Inner Crown', true, style));
			}
			frames.push(config.makeFrameFunction(properties.pinline, 'Inner Crown', false, style));
		}

		// Add the main legendary crowns (multicolor gets split left/right)
		if (properties.pinlineRight) {
			frames.push(config.makeFrameFunction(properties.pinlineRight, 'Crown', true, style));
		}
		frames.push(config.makeFrameFunction(properties.pinline, "Crown", false, style));

		// Borderless and Extended Art frames need a special crown outline layer
		if (frameType === 'Borderless' || frameType === 'BorderlessUB' || frameType === 'M15BoxTopper' || frameType === 'M15ExtendedArtShort') {
			frames.push({
				'name': 'Legend Crown Outline',
				'src': '/img/frames/m15/crowns/m15CrownFloatingOutline.png',
				'masks': [],
				'bounds': {x:0.028, y:0.0172, width:0.944, height:0.1062}
			});
		}

		// Crown border cover hides the border under the crown (not used for Vault)
		if (frameType !== 'Vault') {
			let crownBorderCover = config.makeFrameFunction(properties.pinline, "Crown Border Cover", false, style);
			// Only Borderless uses erase blend mode to cut through layers below
			if (frameType === 'Borderless' || frameType === 'BorderlessUB') {
				crownBorderCover.erase = true;
			}
			frames.push(crownBorderCover);
		}
	}

	// HOLO STAMPS (security stamps at bottom center)
	if (config.supportsStamp) {
		// M15EighthUB uses special multicolor stamp handling
		// Lands and multicolor cards get colored pinlines over a base multicolor stamp
		if (frameType === 'M15EighthUB') {
			const isLand = type_line.toLowerCase().includes('land');
			const isMulticolor = properties.pinlineRight;

			if (isLand || isMulticolor) {
				// Add colored stamp pinlines (masks that tint the base stamp)
				if (isMulticolor) {
					// Right half of multicolor stamp (strip land indicator 'L')
					let rightColor = properties.pinlineRight.replace(/L/gi, '');
					frames.push(config.makeFrameFunction(rightColor, 'Stamp Pinline', true, style));
				}
				// Left half (or full stamp for monocolor lands) - strip land indicator
				let leftColor = properties.pinline.replace(/L/gi, '');
				frames.push(config.makeFrameFunction(leftColor, 'Stamp Pinline', false, style));

				// Add the base stamp (land='l', multicolor='m' calculated from pinline combo)
				let baseStampLetter = isLand ? 'l' : (properties.pinline + properties.pinlineRight);
				frames.push(config.makeFrameFunction(baseStampLetter, 'Stamp', false, style));
			} else {
				// Single color non-land: use standard colored stamp
				frames.push(config.makeFrameFunction(properties.pinline, "Stamp", false, style));
			}
		} else if (frameType === 'Vault') {
			// Vault uses plain holo stamp as base, then adds colored stamp overlay
			frames.push(config.makeFrameFunction('plain', 'Plain Stamp', false, style));
			// Add colored stamp overlays
			if (properties.pinlineRight) {
				frames.push(config.makeFrameFunction(properties.pinlineRight, 'Stamp', true, style));
			}
			frames.push(config.makeFrameFunction(properties.pinline, "Stamp", false, style));
		} else {
			// Standard stamp handling for all other frame types
			if (properties.pinlineRight) {
				frames.push(config.makeFrameFunction(properties.pinlineRight, 'Stamp', true, style));
			}
			frames.push(config.makeFrameFunction(properties.pinline, "Stamp", false, style));
		}
	}

	// POWER/TOUGHNESS BOX (for creatures)
	if (config.supportsPT && properties.pt) {
		frames.push(config.makeFrameFunction(properties.pt, 'PT', false, style));
	}

	// PINLINES (colored accent lines at top/bottom of text box)
	if (properties.pinlineRight) {
		let frame = config.makeFrameFunction(properties.pinlineRight, 'Pinline', true, style);
		if (frame) frames.push(frame);
	}
	let pinlineFrame = config.makeFrameFunction(properties.pinline, 'Pinline', false, style);
	if (pinlineFrame) frames.push(pinlineFrame);

	// MAIN FRAME LAYERS (Type, Title, Rules, Frame, Border)
	// Seventh Edition has a different layer order
	if (frameType === 'Seventh') {
		if (properties.rulesRight) {
			frames.push(config.makeFrameFunction(properties.rulesRight, 'Rules', true));
		}
		frames.push(config.makeFrameFunction(properties.rules, 'Rules', false));
		frames.push(config.makeFrameFunction(properties.frame, 'Frame', false));
		frames.push(config.makeFrameFunction(properties.pinline, 'Textbox Pinline', false));
		frames.push(config.makeFrameFunction(properties.frame, 'Border', false));
	} else {
		// Standard layer order for modern frames
		frames.push(config.makeFrameFunction(properties.typeTitle, 'Type', false, style));
		frames.push(config.makeFrameFunction(properties.typeTitle, 'Title', false, style));

		// ADVENTURE SPECIAL HANDLING - Rules (Left) for adventure side
		if (frameType === 'Adventure') {
			// Detect adventure cost colors from mana2Text (adventure mana cost)
			let adventureColors = [];
			if (mana2Text) {
				let manaText = mana2Text.toUpperCase();

				// For hybrid mana (contains /), only use the second color
				if (manaText.includes('/')) {
					// Extract all colors from hybrid symbols like {G/W}, then use the second one
					let colors = manaText.split('').filter(char => ['W', 'U', 'B', 'R', 'G'].includes(char));
					if (colors.length > 2) {
						adventureColors = ['M'];
					} else if (colors.length === 1) {
						adventureColors = [colors[0]];
					} else {
						adventureColors = ['L'];
					}
				} else {
					// For non-hybrid mana, extract all unique colors
					let colors = [...new Set(manaText.split('').filter(char => ['W', 'U', 'B', 'R', 'G'].includes(char)))];
					if (colors.length > 2) {
						adventureColors = ['M'];
					} else {
						adventureColors = colors;
					}
				}
			}

			if (adventureColors.length === 1) {
				// Single color adventure: use Rules (Left) with that color
				let rulesLeft = config.makeFrameFunction(adventureColors[0], 'Rules (Left)', false, style);
				if (rulesLeft) frames.push(rulesLeft);
			} else if (adventureColors.length >= 2) {
				// Multicolor adventure: multicolor mask first, then base color on top
				let rulesLeftMulti = config.makeFrameFunction(adventureColors[1], 'Rules (Left, Multicolor)', false, style);
				if (rulesLeftMulti) frames.push(rulesLeftMulti);
				let rulesLeft = config.makeFrameFunction(adventureColors[0], 'Rules (Left)', false, style);
				if (rulesLeft) frames.push(rulesLeft);
			}
		}

		// OMEN SPECIAL HANDLING - Omen masks for omen side
		if (frameType === 'Omen') {
			// Detect omen cost colors from mana2Text (omen mana cost)
			let omenColors = [];
			let isHybridOmen = false;
			if (mana2Text) {
				let manaText = mana2Text.toUpperCase();
				isHybridOmen = manaText.includes('/');

				// For hybrid mana (contains /), keep all detected colors from the hybrid symbols
				if (manaText.includes('/')) {
					let colors = manaText.split('').filter(char => ['W', 'U', 'B', 'R', 'G'].includes(char));
					omenColors = [...new Set(colors)];
				} else {
					// For non-hybrid mana, extract all unique colors
					omenColors = [...new Set(manaText.split('').filter(char => ['W', 'U', 'B', 'R', 'G'].includes(char)))];
				}
			}

			// If no colors detected, default to artifact
			if (omenColors.length === 0) {
				omenColors = ['A'];
			}

			// Add Omen mask(s) based on color count
			if (omenColors.length === 1) {
				// Single color omen: use Omen mask with that color
				let omen = config.makeFrameFunction(omenColors[0], 'Omen', false, style);
				if (omen) frames.push(omen);
				if (isHybridOmen) {
					let omenTypeTitle = config.makeFrameFunction('L', 'Omen Type/Title', false, style);
					if (omenTypeTitle) frames.push(omenTypeTitle);
				}
			} else if (omenColors.length >= 2) {
				// Multicolor omen: right half first, then base color on top
				let omenTypeTitleColor = (isHybridOmen && omenColors.length === 2) ? 'L' : 'M';
				let omenTypeTitle = config.makeFrameFunction(omenTypeTitleColor, 'Omen Type/Title', false, style);
				if (omenTypeTitle) frames.push(omenTypeTitle);

				let omenRight = config.makeFrameFunction(omenColors[1], 'Omen (Right Half)', false, style);
				if (omenRight) frames.push(omenRight);

				let omen = config.makeFrameFunction(omenColors[0], 'Omen', false, style);
				if (omen) frames.push(omen);
			}
		}

		// PREPARE SPECIAL HANDLING - Prepare masks for prepare side
		if (frameType === 'Prepare') {
			let prepareColors = [];
			let isHybridPrepare = false;
			if (mana2Text) {
				let manaText = mana2Text.toUpperCase();
				isHybridPrepare = manaText.includes('/');

				if (manaText.includes('/')) {
					let colors = manaText.split('').filter(char => ['W', 'U', 'B', 'R', 'G'].includes(char));
					prepareColors = [...new Set(colors)];
				} else {
					prepareColors = [...new Set(manaText.split('').filter(char => ['W', 'U', 'B', 'R', 'G'].includes(char)))];
				}
			}

			if (prepareColors.length === 0) {
				prepareColors = ['A'];
			}

			if (prepareColors.length === 1) {
				let prepare = config.makeFrameFunction(prepareColors[0], 'Prepare Spell', false, style);
				if (prepare) frames.push(prepare);
				if (isHybridPrepare) {
					let prepareTypeTitle = config.makeFrameFunction('L', 'Prepare Spell Type/Title', false, style);
					if (prepareTypeTitle) frames.push(prepareTypeTitle);
				}
			} else if (prepareColors.length >= 2) {
				let prepareTypeTitleColor = (isHybridPrepare && prepareColors.length === 2) ? 'L' : 'M';
				let prepareTypeTitle = config.makeFrameFunction(prepareTypeTitleColor, 'Prepare Spell Type/Title', false, style);
				if (prepareTypeTitle) frames.push(prepareTypeTitle);

				let prepareRight = config.makeFrameFunction(prepareColors[1], 'Prepare Spell (Right Half)', false, style);
				if (prepareRight) frames.push(prepareRight);

				let prepare = config.makeFrameFunction(prepareColors[0], 'Prepare Spell', false, style);
				if (prepare) frames.push(prepare);
			}

			let preparePinline = config.makeFrameFunction(prepareColors[0], 'Prepare Spell Pinline', false, style);
			if (preparePinline) frames.push(preparePinline);
		}

		if (properties.pinlineRight) {
			frames.push(config.makeFrameFunction(properties.rulesRight, 'Rules', true, style));
		}
		frames.push(config.makeFrameFunction(properties.rules, 'Rules', false, style));
		if (properties.frameRight) {
			frames.push(config.makeFrameFunction(properties.frameRight, 'Frame', true, style));
		}
		frames.push(config.makeFrameFunction(properties.frame, 'Frame', false, style));
		frames.push(config.makeFrameFunction(properties.frame, 'Border', false, style));
	}

	return frames;
}

/**
 * Builds a complete frame by layering multiple frame elements and applying them to the card
 * @param {string} frameType - The frame type identifier
 * @param {Array} colors - Array of color letters detected from the card
 * @param {string} mana_cost - The mana cost string
 * @param {string} type_line - The card type line
 * @param {string} power - The power/toughness string
 */
async function autoFrameUnified(frameType, colors, mana_cost, type_line, power) {
	const config = getFrameTypeConfig(frameType);
	if (!config) {
		console.error('Unknown frame type:', frameType);
		return;
	}

	// Preserve existing extension frames and stamps that shouldn't be rebuilt
	var preservedFrames = card.frames.filter(config.filterFrames);
	prideAddExtension(preservedFrames, standardMargins[frameType] || 'black', true);
	preservedFrames.unshift(...standardColorMargins(frameType, colors, mana_cost, type_line, power));

	// Compute new frame layers without touching the card
	var mana2Text = card.text.mana2 ? card.text.mana2.text : '';
	var newFrames = buildAutoFrames(frameType, colors, mana_cost, type_line, power, mana2Text);

	// Vehicle P/T text should be white
	if (card.text.pt && type_line.includes('Vehicle') && !card.text.pt.text.includes('fff')) {
		card.text.pt.text = '{fontcolor#fff}' + card.text.pt.text;
	}

	card.frames = [];
	document.querySelector('#frame-list').innerHTML = null;

	// Apply the frames to the card (reverse order so they render bottom-to-top)
	var frames = [...preservedFrames, ...newFrames];
	card.frames = frames;
	card.frames.reverse();
	await card.frames.forEach(item => addFrame([], item));
	card.frames.reverse();
}


// ============================================================================
// SECTION 6: UI HANDLER & COLOR DETECTION
// ============================================================================
// The main entry point called from the UI. Detects colors from card properties
// (mana cost for spells, rules text for lands) and triggers frame building.

/**
 * Main auto frame function triggered by UI
 * Detects card colors and builds appropriate frame
 */
// The face this run was started for by an import, or null after any other change
var autoFrameImport = null;
function autoFrame() {
	autoFrameImport = pendingImportFace;
	pendingImportFace = null;
	if (autoFrameImport) {
		// for cards without a mana cost, like tokens
		card.importedColors = autoFrameImport.colors;
	}
	var frame = document.querySelector('#autoFrame').value;
	if (frame == 'false') { autoFramePack = null; return; }
	// cancels builds that are still running, since the card may need a different kind of frame now
	planeswalkerBuildCount ++;
	borderlessMarginBuildCount ++;
	showcaseBuildCount ++;
	standardBuildCount ++;

	// The textless Pride layout has no rules text, but lands get their colors from it
	if (card.text.rules) {
		delete card.textlessRules;
	} else if (card.version == PRIDE_TEXTLESS_VERSION) {
		if (autoFrameImport || card.textlessRules == undefined) {
			card.textlessRules = savedTextContents.rules || '';
		} else {
			savedTextContents.rules = card.textlessRules; // for a layout with rules text that is loaded later
		}
	}

	var colors = [];
	
	// ----------------------------------------------------------------
	// LAND COLOR DETECTION
	// ----------------------------------------------------------------
	// For lands, we detect colors from rules text (mana abilities, basic land types)
	if (card.text.type.text.toLowerCase().includes('land')) {
		// (sagas have their rules text in chapters)
		var rules = card.text.rules ? card.text.rules.text : card.version == PRIDE_TEXTLESS_VERSION ? card.textlessRules : [0, 1, 2, 3].map(i => card.text['ability' + i] ? card.text['ability' + i].text : '').join('\n');
		
		// Strip flavor text to avoid false positives
		var flavorIndex = rules.indexOf('{flavor}');
		if (flavorIndex == -1) {
			flavorIndex = rules.indexOf('{oldflavor}');
		}
		if (flavorIndex != -1) {
			rules = rules.substring(0, flavorIndex);
		}

		var lines = rules.split('\n');

		// Look for "Add {mana}" abilities in rules text
		lines.forEach(function(line) {
			var addIndex = line.indexOf('Add');
			var length = 3;
			if (addIndex == -1) {
				addIndex = line.toLowerCase().indexOf(' add');
				length = 4;
			}
			if (addIndex != -1) {
				var upToAdd = line.substring(addIndex+length).toLowerCase();
			  	['W', 'U', 'B', 'R', 'G'].forEach(function (color) {
					if (upToAdd.includes('{' + color.toLowerCase() + '}')) {
				  		colors.push(color);
					}
				});
			}
		});

		// Check for basic land types mentioned (Plains, Island, Swamp, Mountain, Forest)
		if (!colors.includes('W') && (rules.toLowerCase().includes('plains') || card.text.type.text.toLowerCase().includes('plains'))) {
			colors.push('W');
		}
		if (!colors.includes('U') && (rules.toLowerCase().includes('island') || card.text.type.text.toLowerCase().includes('island'))) {
			colors.push('U');
		}
		if (!colors.includes('B') && (rules.toLowerCase().includes('swamp') || card.text.type.text.toLowerCase().includes('swamp'))) {
			colors.push('B');
		}
		if (!colors.includes('R') && (rules.toLowerCase().includes('mountain') || card.text.type.text.toLowerCase().includes('mountain'))) {
			colors.push('R');
		}
		if (!colors.includes('G') && (rules.toLowerCase().includes('forest') || card.text.type.text.toLowerCase().includes('forest'))) {
			colors.push('G');
		}

		// Handle fetch lands and special cases
		if (rules.toLowerCase().includes('search') && colors.length == 0) {
			// Tutor effects that put cards in hand don't add colors
			if (rules.includes('into your hand') || (rules.includes('tapped') && !(rules.toLowerCase().includes('enters the battlefield tapped')) && !(rules.toLowerCase().includes('untap')))) {
				colors = [];
			} else if (colors.length == 0) {
				// Fetch lands that search for any type are 5-color
				colors = ['W', 'U', 'B', 'R', 'G'];
			}
		}

		// Lands that produce "any color" or similar are 5-color
		// BUT: Only if we haven't already detected specific colors from mana abilities
		// (Some lands like Bog Wreckage have "any color" as a sacrifice ability, not primary)
		if (colors.length === 0 && (rules.includes('any color') || rules.includes('any one color') || rules.includes('choose a color') || rules.includes('any combination of colors'))) {
			colors = ['W', 'U', 'B', 'R', 'G'];
		}


	} else {
		// ----------------------------------------------------------------
		// NON-LAND COLOR DETECTION
		// ----------------------------------------------------------------
		// For non-lands, extract colors from mana cost (W, U, B, R, G)
		colors = [...new Set(card.text.mana.text.toUpperCase().split('').filter(char => ['W', 'U', 'B', 'R', 'G'].includes(char)))];
		// Tokens (and a few other cards) have no mana cost: use the colors from the import
		if (colors.length == 0 && card.importedColors && card.text.mana.text.trim() == '') {
			colors = [...card.importedColors];
		}
	}
	// The colors chosen under "Frame color" replace the detected ones
	if (card.frameColors) {
		colors = [...card.frameColors];
	}

	// ----------------------------------------------------------------
	// FRAME BUILDING & PACK LOADING
	// ----------------------------------------------------------------
	
	// Pride tokens: textless or with the short text box
	if (autoPrideTokenFrame(frame, colors)) {
		return;
	}
	// Pride frame without a text box
	if (autoPrideTextlessFrame(frame, colors)) {
		return;
	}
	// Pride options have their own builder (see the end of this file)
	if (autoPrideFrame(frame, colors) || autoPrideShowcaseFrame(frame, colors)) {
		return;
	}
	// Borderless / Borderless (Alt) (see the end of this file)
	if (autoBorderlessMarginFrame(frame, colors)) {
		return;
	}
	// Samurai (see the end of this file)
	if (autoNeoSamuraiFrame(frame, colors)) {
		return;
	}
	// Other showcase frames (see the end of this file)
	if (autoShowcaseMarginFrame(frame, colors)) {
		return;
	}

	if (getFrameTypeConfig(frame)) {
		autoStandardBuild(frame, colors);
	}
}

// Builds the frames that are made by autoFrameUnified: loads the frame pack (and its layout, if "Auto load frame
// version" is on) if necessary, adds or removes the margin, and then replaces the frames.
var standardBuildCount = 0;
var standardPackLoading = null;
async function autoStandardBuild(frame, colors) {
	var build = ++ standardBuildCount;
	var importedFace = autoFrameImport;
	var previousText = card.text;
	// BorderlessUB uses the Borderless pack
	var packFrame = (frame == 'BorderlessUB') ? 'Borderless' : frame;
	if (autoFramePack != packFrame) {
		standardPackLoading = loadPrideFrameVersion(packFrame, document.querySelector('#autoLoadFrameVersion').checked);
	}
	// (also for a build that starts while an earlier one is still loading the pack)
	await standardPackLoading;
	if (document.querySelector('#autoFrame').value != frame || await prideImportAgain(importedFace, previousText)) {
		return;
	}
	await applyAutoMargin();
	if (build != standardBuildCount || document.querySelector('#autoFrame').value != frame) {
		return; // a newer update has taken over
	}
	autoFrameUnified(frame, colors, card.text.mana.text, card.text.type.text, card.text.pt ? card.text.pt.text : '');
}

// The 1/8th inch margins for these frames. The others have a black border, so they get a black margin.
var standardMargins = {M15BoxTopper:'boxTopper', M15ExtendedArtShort:'boxTopperShort', BorderlessUB:'regular', JapanShowcase:'none', Vault:'none'};
// Japan Showcase and Vault have margins in the card's colors
function standardColorMargins(frame, colors, mana_cost, type_line, power) {
	var folder = {JapanShowcase:'/img/frames/m15/japanShowcase/margin/', Vault:'/img/frames/vault/margin/'}[frame];
	if (!folder || !hasAutoMargin()) {
		return [];
	}
	var properties = cardFrameProperties(colors, mana_cost, type_line, power);
	var layer = (color, masks) => {
		var letter = color.toUpperCase() == 'ML' ? 'M' : color.toUpperCase()[0];
		letter = letter == 'C' || letter == 'V' ? 'A' : letter;
		var file = frame == 'JapanShowcase' && letter == 'L' ? 'L' : letter.toLowerCase();
		return {name:showcaseColorNames[letter] + ' Extension', src:folder + file + '.png', masks:masks, bounds:{x:-88/2010, y:-80/2814, width:2187/2010, height:2975/2814}, ogBounds:{x:0, y:0, width:1, height:1}, autoMargin:true};
	};
	if (colors.length == 2 && properties.pinlineRight) {
		return [layer(properties.pinlineRight, [{src:'/img/frames/maskRightHalf.png', name:'Right Half'}]), layer(properties.pinline, [])];
	}
	return [layer(frame == 'Vault' ? properties.frame : properties.pinline, [])];
}

// ============================================================================
// PRIDE FRAMES
// ============================================================================
// The Pride options build their frames directly (they mix Pride images with the
// card's colors), so they bypass the frame-type config above.

var PRIDE_AUTO_FRAMES = ['PrideBorderlessColorTitle', 'PrideBorderlessAltColorTitle', 'PrideBorderlessAltColorTitlePrideBorder'];

// Returns true when `frame` is a Pride option and has been handled.
function autoPrideFrame(frame, colors) {
	if (!PRIDE_AUTO_FRAMES.includes(frame)) {
		return false;
	}
	var mana = card.text.mana.text;
	var type = card.text.type.text;
	var pack;
	var prideAlt = frame.includes('Alt');
	var prideColoredTitle = frame.includes('ColorTitle');
	var prideBorder = frame.endsWith('PrideBorder');
	var prideMargin = prideBorder ? 'pride' : 'regular'; // the kind of margin, if there is one
	// type line width in pixels for these options (Borderless (Alt) layout only)
	var prideTypeWidth = prideAlt ? 1425 : null;
	if (type.includes('Planeswalker')) {
		// keep the tall layout if the user chose it, otherwise use the regular borderless one
		pack = card.version == 'planeswalkerTallBorderless' ? 'PridePlaneswalkerTallBorderless' : 'PridePlaneswalkerBorderless';
		autoPridePlaneswalkerFrame(colors, mana, type, pack, prideColoredTitle, prideMargin, prideBorder);
	} else {
		pack = prideAlt ? 'PrideBorderlessAlt' : 'PrideBorderless';
		// borderless tokens and emblems (short text box) for the Alt Colored Title options
		if (prideAlt && prideColoredTitle && /\b(token|emblem)\b/i.test(card.text.type.text)) {
			pack = 'PrideTokenBorderless';
		}
		// sagas for the same options (saga creatures have a P/T box and rules text, so they keep the normal frame)
		if (prideAlt && prideColoredTitle && /\bsaga\b/i.test(type) && !/\bcreature\b/i.test(type)) {
			pack = 'PrideSagaBorderless';
		}
		// a planeswalker layout has no power/toughness box; it is read again after switching layouts
		autoPrideBorderlessFrame(colors, mana, type, card.text.pt ? card.text.pt.text : '', prideAlt, prideColoredTitle, pack, prideMargin, prideBorder, prideTypeWidth);
	}
	if (autoFramePack != pack) {
		loadScript('/js/frames/pack' + pack + '.js');
		autoFramePack = pack;
	}
	return true;
}

function isAutoFrameNyx(type_line) {
	type_line = type_line.toLowerCase();
	return type_line.includes('enchantment creature') || type_line.includes('enchantment artifact') || (document.querySelector('#autoframe-always-nyx').checked && type_line.includes('enchantment'));
}
var prideInnerCrownNyx = {name:'Pride Inner Crown (Nyx)', src:'/img/frames/m15/innerCrowns/m15InnerCrownPrideNyx.png', masks:[], bounds:{x:0.164, y:0.0239, width:0.672, height:0.0239}};
// Pride Borderless / Borderless (Alt). With coloredTitle, the title bar and legend crown
// follow the card's colors while everything else (pinline included) stays Pride.
// Loads a frame pack and runs its "Load Frame Version", so the card layout (text boxes,
// planeswalker abilities, ...) matches the frames the Pride auto frames are about to add.
var packsLoading = 0;
var packsAutoLoad = null;
function loadPrideFrameVersion(pack, runVersion = true) {
	autoFramePack = pack; // autoFrame() must not load the pack a second time
	// loadFramePack() would also start a layout reload of its own when "Auto load frame version"
	// is on; nothing could wait for that one, so it is switched off while the pack loads
	// (several packs can load at the same time; the setting is restored after the last one)
	if (packsLoading ++ == 0) {
		packsAutoLoad = localStorage.getItem('autoLoadFrameVersion');
	}
	localStorage.setItem('autoLoadFrameVersion', 'false');
	var restoreAutoLoad = () => {
		if (-- packsLoading == 0) {
			localStorage.setItem('autoLoadFrameVersion', packsAutoLoad);
		}
	};
	return new Promise(resolve => {
		var script = document.createElement('script');
		script.src = '/js/frames/pack' + pack + '.js?v=' + scriptVersion;
		script.onload = async () => {
			restoreAutoLoad();
			if (runVersion) {
				await document.querySelector('#loadFrameVersion').onclick();
			}
			resolve();
		};
		script.onerror = () => {
			restoreAutoLoad();
			resolve();
		};
		document.head.appendChild(script);
	});
}
// Pride borderless planeswalkers (Borderless or Tall Borderless layout). With coloredTitle,
// the title bar follows the card's colors and the pinline stays Pride.
// Turns on the 1/8th inch margin (what "Load Frame Version" does in the margin packs) and adds
// the regular Borderless Extension. Loading a card layout turns margins off again, so this runs
// after any layout switch.
var prideBorderlessExtension = {name:'Borderless Extension', src:'/img/frames/margins/borderlessBorderExtension.png', masks:[], bounds:{x:-0.044, y:-1/35, width:1.088, height:37/35}};
async function prideEnableMargin() {
	if (card.margins) {
		return;
	}
	// same steps as loadMarginVersion (defined by the margin frame groups, which may not be loaded), but art that
	// already covers the margin stays where it is
	await resetCardIrregularities({canvas:[getStandardWidth(), getStandardHeight(), 0.044, 1/35], resetOthers:false});
	card.margins = true;
	var changedArtBounds = false;
	if (card.artBounds.width == 1) { card.artBounds.width += 0.044; changedArtBounds = true; }
	if (card.artBounds.x == 0) { card.artBounds.x = -0.044; card.artBounds.width += 0.044; changedArtBounds = true; }
	if (card.artBounds.height == 1) { card.artBounds.height += 1/35; changedArtBounds = true; }
	if (card.artBounds.y == 0) { card.artBounds.y = -1/35; card.artBounds.height += 1/35; changedArtBounds = true; }
	if (changedArtBounds && !artCoversBounds()) { autoFitArt(); }
	redrawResizedCard();
}
// Whether the art covers its whole area. Art that is rotated was placed by hand, so it counts as well
function artCoversBounds() {
	var x = card.artX * card.width, y = card.artY * card.height, bounds = card.artBounds;
	if (card.artTurn == -90 && card.artRotate == -90) {
		// turned by the layout: the origin is the bottom left corner
		return x <= bounds.x * card.width + 1 && y >= (bounds.y + bounds.height) * card.height - 1
			&& x + art.height * card.artZoom >= (bounds.x + bounds.width) * card.width - 1 && y - art.width * card.artZoom <= bounds.y * card.height + 1;
	}
	if (card.artRotate % 360) {
		return true;
	}
	return x <= bounds.x * card.width + 1 && y <= bounds.y * card.height + 1
		&& x + art.width * card.artZoom >= (bounds.x + bounds.width) * card.width - 1 && y + art.height * card.artZoom >= (bounds.y + bounds.height) * card.height - 1;
}
// Resizing the canvases cleared them
function redrawResizedCard() {
	var version = card.version;
	if (version.includes('planeswalker') && typeof planeswalkerEdited == 'function' && card.planeswalker) {
		planeswalkerEdited();
	} else if (version.includes('saga') && typeof sagaEdited == 'function' && card.saga) {
		sagaEdited();
	} else if (version.includes('class') && !version.includes('classic') && typeof classEdited == 'function') {
		classEdited();
	} else if (version.includes('station') && typeof stationEdited == 'function' && card.station) {
		stationEdited();
	}
	drawTextBuffer();
	drawFrames();
	bottomInfoEdited();
	watermarkEdited();
	drawNewGuidelines();
}

// ---- "Add a 1/8th inch margin" ----
function hasAutoMargin() {
	return document.querySelector('#autoFrameMargin').checked || document.querySelector('#autoFrame').value == PRIDE_TOKEN_AUTO_FRAME;
}
// Adds or removes the margin of the card. What is needed to remove it is kept on the card, so that a margin that
// was added by hand (with a margin frame pack) stays while the option is off.
async function applyAutoMargin() {
	if (hasAutoMargin()) {
		if (card.margins && !card.autoMarginUndo) {
			card.autoMarginUndo = guessMarginUndo();
		} else if (!card.margins) {
			var undo = getMarginUndo();
			if (card.landscape) {
				await neoSamuraiLandscapeMargin();
			} else {
				await prideEnableMargin();
			}
			// the art may have been enlarged to fill the margin
			undo.artFitted = getArtPlacement();
			card.autoMarginUndo = undo;
		}
	} else if (card.margins && card.autoMarginUndo) {
		var undo = card.autoMarginUndo;
		var landscape = card.landscape;
		var masks = replacementMasks;
		await resetCardIrregularities({canvas:landscape ? [2814, 2010, 0, 0] : [getStandardWidth(), getStandardHeight(), 0, 0], resetOthers:false});
		replacementMasks = masks;
		['artBounds', 'bottomInfoTranslate', 'bottomInfoRotate', 'bottomInfoZoom', 'bottomInfoColor'].forEach(key => card[key] = undo[key]);
		card.landscape = landscape;
		rotatePreview();
		if (undo.art && undo.artFitted == getArtPlacement()) {
			// not moved since then: back to where it was
			var [artX, artY, artZoom] = JSON.parse(undo.art);
			document.querySelector('#art-x').value = Math.round(artX * card.width);
			document.querySelector('#art-y').value = Math.round(artY * card.height);
			document.querySelector('#art-zoom').value = artZoom * 100;
			artEdited();
		}
		redrawResizedCard();
	}
}
function getArtPlacement() {
	return JSON.stringify([card.artX, card.artY, card.artZoom, card.artRotate, card.artSource == undefined ? 0 : card.artSource.length]);
}
function getMarginUndo() {
	return {art:getArtPlacement(), artBounds:Object.assign({}, card.artBounds), bottomInfoTranslate:Object.assign({}, card.bottomInfoTranslate), bottomInfoRotate:card.bottomInfoRotate, bottomInfoZoom:card.bottomInfoZoom, bottomInfoColor:card.bottomInfoColor};
}
// For cards that got their margin before this was remembered
function guessMarginUndo() {
	var undo = getMarginUndo();
	delete undo.art;
	if (card.landscape) {
		// see neoSamuraiLandscapeMargin()
		var marginX = 2814 / 35, marginY = 2010 * 0.044, zoom = card.bottomInfoZoom || 1;
		undo.bottomInfoTranslate = {x:card.bottomInfoTranslate.x - marginY + marginX * zoom, y:card.bottomInfoTranslate.y + marginX + marginY * zoom};
		if (card.version == 'battleBorderless') {
			undo.artBounds = {x:150/2100, y:0, width:1950/2100, height:1};
		}
		return undo;
	}
	var shrink = (start, size, margin) => {
		if (Math.abs(undo.artBounds[start] + margin) < 0.0001) {
			undo.artBounds[start] = 0;
			undo.artBounds[size] = undo.artBounds[size] > 1 + margin * 1.5 ? 1 : undo.artBounds[size] - margin;
		}
	};
	shrink('x', 'width', 0.044);
	shrink('y', 'height', 1/35);
	return undo;
}
var pridePrideBorderlessExtension = {name:'Pride Borderless Extension', src:'/img/frames/margins/prideBorderlessBorderExtension.png', masks:[], bounds:{x:-0.044, y:-1/35, width:1.088, height:37/35}};
var borderlessExtensionLandscape = {name:'Borderless Extension (Landscape)', src:'/img/frames/margins/borderlessBorderExtensionLandscape.png', masks:[], bounds:{x:-1/35, y:-0.044, width:37/35, height:1.088}};
var blackExtensionLandscape = {name:'Black Extension (Landscape)', src:'/img/frames/margins/blackBorderExtensionLandscape.png', masks:[], bounds:{x:-1/35, y:-0.044, width:37/35, height:1.088}};
var blackExtension = {name:'Black Extension', src:'/img/frames/margins/blackBorderExtension.png', masks:[], bounds:{x:-0.044, y:-1/35, width:1.088, height:37/35}};
var boxTopperExtension = {name:'Box Topper Extension', src:'/img/frames/margins/boxTopperBorderExtension.png', masks:[], bounds:{x:-0.044, y:-1/35, width:1.088, height:37/35}};
var boxTopperShortExtension = {name:'Box Topper Extension (Short)', src:'/img/frames/margins/boxTopperShortBorderExtension.png', masks:[], bounds:{x:-0.044, y:-1/35, width:1.088, height:37/35}};
var borderlessBottomBarExtension = {name:'Borderless Extension (Bottom Bar)', src:'/img/frames/margins/borderlessBottomBarExtension.png', masks:[], bounds:{x:-0.044, y:-1/35, width:1.088, height:37/35}};
// margin: 'pride' adds the Pride Borderless Extension, 'black' the Black Extension, 'bottomBar' the
// Borderless Extension (Bottom Bar), 'prideBordered' the Pride Extension for frames with a full border,
// 'znrBorderless' and 'znrBorderlessStone' the ones that continue the lines of these frames,
// 'mystical' and 'mysticalPride' the Mystical Archive ones, 'none' no extension, anything else the regular Borderless Extension.
// They replace each other, so switching between options doesn't stack them.
var prideBorderedExtension = {name:'Pride Extension', src:'/img/frames/margins/prideBorderExtension.png', masks:[], bounds:{x:-0.044, y:-1/35, width:1.088, height:37/35}};
var prideZNRExtension = {name:'Pride ZNR Borderless Extension', src:'/img/frames/expedition/znr/prideBorderless/margin.png', masks:[], bounds:{x:-0.044, y:-1/35, width:1.088, height:37/35}};
var prideZNRStoneExtension = {name:'Pride ZNR Borderless Extension (More Stone)', src:'/img/frames/expedition/znr/prideBorderlessStone/margin.png', masks:[], bounds:{x:-0.044, y:-1/35, width:1.088, height:37/35}};
var prideMysticalExtension = {name:'Pride Mystical Archive Extension', src:'/img/frames/mysticalArchive/pride/margin.png', masks:[], bounds:{x:-0.044, y:-1/35, width:2186/2010, height:2974/2814}};
var prideMysticalBorderExtension = {name:'Pride Mystical Archive Extension (Pride Border)', src:'/img/frames/mysticalArchive/pride/marginPrideBorder.png', masks:[], bounds:{x:-0.044, y:-1/35, width:2186/2010, height:2974/2814}};
// If the margin is switched off, they are removed instead, unless the margin was added by hand.
// With `keepManual`, only the ones that were added automatically are removed then.
function prideAddExtension(frames, margin, keepManual = false) {
	if (!hasAutoMargin() && card.margins) {
		return;
	}
	var extensions = {boxTopper:boxTopperExtension, boxTopperShort:boxTopperShortExtension, regular:prideBorderlessExtension, pride:pridePrideBorderlessExtension, black:blackExtension, blackLandscape:blackExtensionLandscape, regularLandscape:borderlessExtensionLandscape, bottomBar:borderlessBottomBarExtension, prideBordered:prideBorderedExtension, znrBorderless:prideZNRExtension, znrBorderlessStone:prideZNRStoneExtension, mystical:prideMysticalExtension, mysticalPride:prideMysticalBorderExtension};
	var wanted = margin == 'none' || !hasAutoMargin() ? null : (extensions[margin] || prideBorderlessExtension);
	// the margins in the card's colors are added again when needed
	for (var i = frames.length - 1; i >= 0; i --) {
		if (frames[i].src.includes('/mysticalArchive/margin/') || frames[i].autoMargin && (!wanted || frames[i].name != wanted.name)) {
			frames.splice(i, 1);
		}
	}
	if (!hasAutoMargin() && keepManual) {
		return;
	}
	Object.values(extensions).filter(other => other != wanted).forEach(other => {
		var index = frames.findIndex(frame => frame.name == other.name && frame.src.includes(other.src));
		if (index != -1) {
			frames.splice(index, 1);
		}
	});
	if (wanted && !frames.some(frame => frame.name == wanted.name)) {
		frames.push(Object.assign({autoMargin:true}, wanted));
	}
}
// Borderless (Alt) layout: default type line width, and the one some Pride options use (in pixels)
var prideAltTypeWidthDefault = 0.8292;
function prideSetTypeWidth(typeWidth) {
	if (!card.text.type || !['borderless', 'prideTokenBorderless', 'prideTokenTextlessBorderlessAlt', 'prideTextlessBorderless', 'sagaPrideBorderless', 'genericShowcase', 'tokenBorderlessShort', 'tokenShowcaseShort', 'sagaBorderless', 'sagaBorderlessDFC', 'adventureBorderless', 'prepareBorderless', 'omenBorderless', 'stationBorderless', 'classBorderless', 'caseBorderless', 'sagaCreatureBorderless', 'levelerBorderless', 'prototypeBorderless', 'mutateBorderless'].includes(card.version)) {
		return;
	}
	if (typeWidth) {
		card.text.type.width = typeWidth / card.width;
	} else if (Math.abs(card.text.type.width - 1425 / card.width) < 0.0001) {
		// undo the width an earlier Pride option set
		card.text.type.width = prideAltTypeWidthDefault;
	}
	drawTextBuffer();
}
// ---- Transforming and modal double-faced cards ----
// They get a badge with the icon at the start of the title bar; modal cards also get the bar for the
// other face. These are separate frames, so they work on every Pride layout.

// Like getTransformInfo(), but cards that weren't imported keep the kind of Pride frame (Transform or
// Modal DFC) that was loaded by hand. Has to run before the layout is switched.
function getPrideFaceInfo() {
	var info = getTransformInfo();
	var manual = card.version.match(/^(?:pride|expeditionZNR|expeditionBFZ|mysticalArchive)(Transform|Modal)|^(modal)Borderless/);
	if ('modal' in info) {
		delete card.prideFace; // imported: the card data says what it is
	} else if (manual) {
		card.prideFace = (manual[1] || manual[2]).toLowerCase();
	} else if (!card.text.title.prideFace) {
		delete card.prideFace; // another layout was loaded since
	} else if (card.text.title.prideFace.mode == 'modal') {
		card.prideFace = 'modal'; // an imported card that was renamed
	}
	if (card.prideFace) {
		var side = card.frames.some(item => item.name.includes('(Back)')) ? 'back' : 'front';
		info = Object.assign({}, info, card.prideFace == 'modal' ? {side:null, modal:side} : {side:info.side == 'back' ? 'back' : side});
	}
	// the texts would get lost when the layout is switched
	info.texts = {};
	['pt2', 'flipsideType', 'flipSideReminder'].forEach(key => info.texts[key] = card.text[key] ? card.text[key].text : '');
	return info;
}

// An import can only fill in the text boxes the card has at that moment. When the auto frame then switches
// between a normal, saga or planeswalker layout (common for the two faces of a card), the import is
// repeated for the new text boxes. Returns true if it was; that has also started a new auto frame.
async function prideImportAgain(face, previousText) {
	var sameBoxes = ['rules', 'pt', 'loyalty'].every(key => key in card.text ? key in previousText : true);
	// chapters and levels are made from the rules text, which only exists when coming from a normal layout
	var missingRules = ('ability0' in card.text || 'level0c' in card.text) && !('rules' in previousText);
	// the same object: no layout was loaded, so the import has already filled in these boxes
	if (!face || card.text == previousText || sameBoxes && !missingRules) {
		return false;
	}
	// the first planeswalker or saga after opening the page: wait for the script of its layout
	var ready = () => (!card.version.includes('planeswalker') || (typeof planeswalkerEdited == 'function' && card.planeswalker)) && (!card.version.includes('saga') || (typeof sagaEdited == 'function' && card.saga)) && (!('level0c' in card.text) || typeof classEdited == 'function');
	for (var i = 0; i < 100 && !ready(); i ++) {
		await new Promise(resolve => setTimeout(resolve, 50));
	}
	if (face != scryfallCard[document.querySelector('#import-index').value]) {
		return false; // another card was chosen in the meantime
	}
	changeCardIndex();
	return true;
}

// Makes room for the badge in the title bar and adds the text boxes for the other face (or undoes both).
// The original positions are kept on the text boxes, so they are gone when another layout is loaded.
function prideFaceText(info, lightTextBox) {
	borderlessFaceText(null);
	var saga = ['sagaPrideBorderless', 'sagaNeoSamurai', 'sagaCreatureBorderless'].includes(card.version);
	var planeswalker = card.version.includes('planeswalker');
	var mode = info.modal ? 'modal' : (info.side ? 'transform' : null);
	var showcase = Object.values(prideShowcaseFrames).find(item => item.version == card.version);
	var title = card.text.title;
	var previous = title.prideFace;
	if ((previous ? previous.mode : null) != mode) {
		var editedText = Object.keys(card.text)[selectedTextIndex];
		var textOptions = Object.assign({}, card.text);
		if (previous) {
			Object.assign(title, {x:previous.x, width:previous.width});
			if (previous.rulesHeight && card.text.rules) {
				card.text.rules.height = previous.rulesHeight;
			}
			delete title.prideFace;
			['pt2', 'flipsideType', 'flipSideReminder'].forEach(key => delete textOptions[key]);
		}
		if (mode) {
			title.prideFace = {mode:mode, x:title.x, width:title.width};
			title.width = title.x + title.width - 0.16;
			title.x = 0.16;
			// sagas have their type line where these texts would be, planeswalkers have no reverse P/T
			if (mode == 'modal' && !saga) {
				// (the Expedition frames have the bar below their type line, away from the rules text)
				if (card.text.rules && !(showcase && showcase.expedition)) {
					title.prideFace.rulesHeight = card.text.rules.height;
					card.text.rules.height -= 0.0303;
				}
				textOptions.flipsideType = {name:'Flipside Type', text:'', x:0.078, y:0.892, width:0.354, height:0.0391, size:0.0234, oneLine:true, font:'belerenb', color:'white'};
				textOptions.flipSideReminder = {name:'Flipside Text', text:'', x:0.078, y:0.892, width:0.354, height:0.0391, size:0.0258, oneLine:true, align:'right', color:'white'};
			} else if (mode == 'transform' && !saga && !planeswalker) {
				textOptions.pt2 = {name:'Reverse PT', text:'', x:0.086, y:0.842, width:0.838, height:0.0362, size:0.0291, oneLine:true, color:lightTextBox ? '#ddd' : '#aaa', align:'right', font:'belerenbsc'};
				if (showcase) {
					Object.assign(textOptions.pt2, {y:showcase.reversePTY, width:0.82, color:'#444'});
				}
			}
		}
		Object.keys(info.texts).forEach(key => savedTextContents[key] = info.texts[key]);
		card.text = Object.assign({}, card.text);
		Object.keys(info.texts).forEach(key => delete card.text[key]);
		loadTextOptions(textOptions);
		// keep editing the same text box
		var editedIndex = Object.keys(card.text).indexOf(editedText);
		if (editedIndex > 0) {
			document.querySelector('#text-options').children[editedIndex].click();
		}
	}
	if (mode == 'modal' && planeswalker) {
		// the abilities have to end above the bar for the other face
		var inputs = [0, 1, 2, 3].map(i => document.querySelector('#planeswalker-height-' + i)).filter(input => input);
		var total = inputs.reduce((sum, input) => sum + (parseInt(input.value) || 0), 0);
		var available = Math.floor((1866/2100 - card.text.ability0.y) * card.height);
		if (total > available) {
			inputs.forEach(input => input.value = Math.floor((parseInt(input.value) || 0) * available / total));
			planeswalkerEdited();
		}
	}
	if (card.text.pt2) {
		if (info.side == 'back') {
			card.text.pt2.text = '';
		} else if (info.reversePT && !card.text.pt2.text) {
			card.text.pt2.text = info.reversePT;
		}
	}
	if (card.text.flipsideType && info.flipside && !card.text.flipsideType.text && !card.text.flipSideReminder.text) {
		card.text.flipsideType.text = info.flipside.type;
		card.text.flipSideReminder.text = info.flipside.reminder;
	}
}

// Moves the type text to make room for a back side's color indicator (or undoes it).
// Runs after prideSetTypeWidth(). Returns the colors to show.
function prideFacePips(info) {
	var pips = info.side == 'back' ? (info.pips || []).slice(0, 3) : [];
	var type = card.text.type;
	if (pips.length > 0) {
		if (type.pridePipX === undefined) {
			type.pridePipX = type.x;
			type.pridePipRight = type.x + type.width;
		}
		type.x = 270/2010;
		type.width = type.pridePipRight - type.x;
	} else if (type.pridePipX !== undefined) {
		type.x = type.pridePipX;
		type.width = type.pridePipRight - type.x;
		delete type.pridePipX;
		delete type.pridePipRight;
	}
	drawTextBuffer();
	return pips;
}

// The frames for double-faced cards: `top` goes above everything else, `cutout` below the legend crown
// (it removes the end of the title bar that would stick out behind the badge).
function prideFaceLayers(info, pips) {
	var layers = {top:[], cutout:[]};
	if (!info.side && !info.modal) {
		return layers;
	}
	// planeswalkers have a higher title bar, and other layouts another type line
	var titleOffset = card.version.includes('planeswalker') ? -27.3/2100 : 0;
	var pipOffset = {planeswalkerBorderless:-8, planeswalkerTallBorderless:-146, prideTokenBorderless:234, sagaPrideBorderless:593, sagaNeoSamurai:593, sagaCreatureBorderless:416, prideExpeditionZNR:532, prideExpeditionZNRBorderless:532, prideExpeditionZNRBorderlessStone:532, prideExpeditionBFZ:532, expeditionZNR:532, expeditionBFZ:532}[card.version] || 0;
	var folder = '/img/frames/m15/prideDFC/';
	var badgeBounds = {x:30/1500, y:76/2100 + titleOffset, width:200/1500, height:170/2100};
	if (info.modal) {
		var label = info.modal == 'back' ? 'Back' : 'Front';
		layers.top.push({name:'Modal Badge (' + label + ')', src:folder + 'modal' + label + '.png', masks:[], bounds:badgeBounds});
		if (card.text.flipSideReminder) {
			var color = getFlipsideColor();
			layers.top.push({name:showcaseColorNames[color] + ' Flipside Bar', src:folder + 'flipside' + color + '.png', masks:[], bounds:{x:35/1500, y:1856/2100, width:680/1500, height:110/2100}});
		}
	} else {
		layers.top.push({name:'Transform Icon (' + (info.side == 'back' ? 'Back' : 'Front') + ')', src:'/img/frames/m15/transform/icons/' + showcaseTransformIcon(info), masks:[], bounds:{x:0.0594, y:0.0505 + titleOffset, width:0.0734, height:0.0524}});
		layers.top.push({name:'Transform Badge', src:folder + 'transform.png', masks:[], bounds:badgeBounds});
	}
	// color indicator: the first color fills it, the others cover a half or a third
	var pipFolder = '/img/frames/m15/ciPips/';
	var pipMasks = [[], [null], [null, 'secondHalf'], [null, 'secondThird', 'thirdThird']][pips.length];
	for (var i = pips.length - 1; i >= 0; i --) {
		layers.top.push({name:showcaseColorNames[pips[i]] + ' Pip', src:pipFolder + pips[i].toLowerCase() + '.svg', masks:pipMasks[i] ? [{src:pipFolder + pipMasks[i] + '.svg', name:pipMasks[i]}] : [], bounds:{x:0, y:pipOffset/2100, width:1, height:1}, ogBounds:{x:0, y:0, width:1, height:1}});
	}
	if (pips.length > 0) {
		layers.top.push({name:'Color Identity Pip Base', src:pipFolder + 'base.png', masks:[], bounds:{x:0.0767, y:0.5748 + pipOffset/2100, width:0.0467, height:0.0334}});
	}
	layers.cutout.push({name:'Badge Cutout', src:'/img/black.png', masks:[], bounds:{x:60/1500, y:78/2100 + titleOffset, width:84/1500, height:167/2100}, erase:true});
	return layers;
}
// The badge of double-faced cards in the color of the pinline next to it, for frames without Pride colors
function colorFaceBadge(layers, colors, mana_cost, type_line) {
	var pinline = cardFrameProperties(colors, mana_cost, type_line, '', 'Borderless').pinline.toUpperCase();
	var letter = pinline == 'ML' ? 'M' : pinline[0];
	layers.forEach(layer => {
		var badge = layer.src.match(/\/prideDFC\/(transform|modalFront|modalBack)\.png$/);
		if (badge) {
			layer.src = '/img/frames/m15/showcaseDFC/' + badge[1] + letter + '.png';
			layer.name = showcaseColorNames[letter] + ' ' + layer.name;
		}
	});
}
// Divides the text box (or the part of it that is used now) among the abilities there are: switching the layout keeps only their texts
function fitPlaneswalkerAbilities(height = [0, 1, 2, 3].reduce((sum, i) => sum + card.text['ability' + i].height, 0)) {
	var used = [0, 1, 2, 3].map(i => Boolean(card.text['ability' + i].text.trim()));
	var count = used.filter(Boolean).length;
	if (!count || !document.querySelector('#planeswalker-height-0') || !card.planeswalker) {
		return;
	}
	used.forEach((item, i) => document.querySelector('#planeswalker-height-' + i).value = item ? Math.floor(scaleHeight(height) / count) : 0);
	card.planeswalker.centered = false;
	planeswalkerEdited();
	balancePlaneswalkerAbilities();
}
// Also used for the borderless planeswalker frames without Pride (the packs without "Pride" in their name)
var planeswalkerBuildCount = 0;
async function autoPridePlaneswalkerFrame(colors, mana_cost, type_line, pack, coloredTitle, margin, prideBorder) {
	var build = ++ planeswalkerBuildCount;
	var selectedFrameOption = document.querySelector('#autoFrame').value;
	var previousVersion = card.version;
	var version = pack.includes('Tall') ? 'planeswalkerTallBorderless' : 'planeswalkerBorderless';
	var info = getPrideFaceInfo();
	// with "Auto load frame version" on, a pack that loads later reloads the layout and turns the
	// margin off again, so for the margin options the pack is loaded (and awaited) here first
	var previousText = card.text;
	// a card imported earlier into a layout without ability boxes is imported again for the new ones
	var importedFace = autoFrameImport || ('loyalty' in previousText ? null : getBorderlessImportedFace());
	if (card.version != version || (margin && autoFramePack != pack)) {
		await loadPrideFrameVersion(pack);
	}
	if (await prideImportAgain(importedFace, previousText)) {
		return;
	}
	if (card.version != previousVersion) {
		fitPlaneswalkerAbilities(version == 'planeswalkerTallBorderless' ? 0.3572 : 0.2915);
	}
	await applyAutoMargin();
	if (build != planeswalkerBuildCount || document.querySelector('#autoFrame').value != selectedFrameOption) {
		return; // a newer update has taken over
	}
	prideFaceText(info);
	if (!card.frameColors && colors.length == 0 && info.side == 'back' && info.colors) {
		colors = info.colors; // back sides have no mana cost: use the colors from the import
	}
	var faceLayers = prideFaceLayers(info, prideFacePips(info));
	if (!pack.startsWith('Pride')) {
		colorFaceBadge(faceLayers.top, colors, mana_cost, type_line);
	}
	var frames = card.frames.filter(frame => frame.name.includes('Extension'));
	prideAddExtension(frames, margin);
	frames = [...faceLayers.top, ...frames, ...faceLayers.cutout];

	//clear the draggable frames
	card.frames = [];
	document.querySelector('#frame-list').innerHTML = null;

	var tall = version == 'planeswalkerTallBorderless';
	var folder = tall ? '/img/frames/planeswalker/tallBorderless/' : '/img/frames/planeswalker/borderless/';
	var prideSrc = folder + 'pride.png';
	var prideBaseSrc = prideBorder ? folder + 'pridePrideBorder.png' : prideSrc;
	var prideBaseName = prideBorder ? 'Pride Frame (Pride Border)' : 'Pride Frame';

	var pride = pack.startsWith('Pride');
	if (coloredTitle || !pride) {
		var properties = cardFrameProperties(colors, mana_cost, type_line, '', 'Borderless');
		var titleMask = {src:'/img/frames/planeswalker/regular/planeswalkerMaskTitle.png', name:'Title'};
		var pinlineMask = tall ? {src:'/img/frames/planeswalker/tall/planeswalkerTallMaskPinline.png', name:'Pinline'} : {src:'/img/frames/planeswalker/regular/planeswalkerMaskPinline.png', name:'Pinline'};
		var letterOf = value => {
			var letter = value.toUpperCase();
			letter = (letter.length > 1) ? (letter == 'ML' ? 'M' : letter[0]) : letter;
			return !tall && letter == 'C' ? 'A' : letter; // the Borderless planeswalker pack has no colorless frame
		};
		var letter = letterOf(properties.typeTitle);
		var layer = (letter, masks) => ({name:showcaseColorNames[letter] + ' Frame', src:folder + letter.toLowerCase() + '.png', masks:masks});
	}
	if (!pride) {
		// top layer first: the pinline (in two halves for two colors) over the whole frame
		if (properties.pinlineRight) {
			frames.push(layer(letterOf(properties.pinlineRight), [pinlineMask, {src:'/img/frames/maskRightHalf.png', name:'Right Half'}]));
		}
		if (letterOf(properties.pinline) != letter) {
			frames.push(layer(letterOf(properties.pinline), [pinlineMask]));
		}
		frames.push(layer(letter, []));
	} else if (coloredTitle) {
		// top layer first: Pride pinline over the colored title, which replaces the Pride title bar
		frames.push({name:'Pride Frame', src:prideSrc, masks:[pinlineMask]});
		frames.push(layer(letter, [titleMask]));
		frames.push({name:'Title Cutout', src:'/img/black.png', masks:[titleMask], erase:true});
	}
	if (pride) {
		frames.push({name:prideBaseName, src:prideBaseSrc, masks:[]});
	}

	card.frames = frames;
	card.frames.reverse();
	await card.frames.forEach(item => addFrame([], item));
	card.frames.reverse();
}
// Splits a saga's rules text ("I, II \u2014 ...") into the saga chapters. Each rules text is only
// converted once, so switching layouts back and forth keeps edits made to the chapters
// (unless the card was just imported, which cleared them).
var prideSagaConvertedRules = '';
function prideSagaFromRules(rulesText, imported) {
	if (!rulesText || !imported && rulesText == prideSagaConvertedRules) {
		return;
	}
	var plainText = rulesText.replace(/\{\/?i\}/g, '').trim();
	var abilities = parseSagaAbilities(plainText).slice(0, 4);
	if (abilities.length == 0) {
		return;
	}
	prideSagaConvertedRules = rulesText;
	for (var i = 0; i < 4; i ++) {
		card.text['ability' + i].text = abilities[i] ? abilities[i].ability.replace('(', '{i}(').replace(')', '){/i}') : '';
	}
	var reminder = extractSagaReminderText(plainText);
	if (reminder) {
		card.text.reminder.text = '{i}' + reminder + '{/i}';
	}
	card.saga.abilities = [0, 1, 2, 3].map(i => abilities[i] ? abilities[i].steps : 0);
	card.saga.count = abilities.length;
	updateAbilityHeights();
}
async function autoPrideBorderlessFrame(colors, mana_cost, type_line, power, alt, coloredTitle, pack, margin, prideBorder, typeWidth) {
	// coming from a planeswalker: switch back to the borderless card layout first
	// with "Auto load frame version" on, a pack that loads later reloads the layout and turns the
	// margin off again, so for the margin options the pack is loaded (and awaited) here first
	// (the type width is set the same way: a later layout reload would reset it)
	var token = pack == 'PrideTokenBorderless';
	var saga = pack == 'PrideSagaBorderless';
	var info = getPrideFaceInfo();
	if (card.version.includes('planeswalker') || /^pride(Transform|Modal)/.test(card.version) || token != (card.version == 'prideTokenBorderless') || saga != (card.version == 'sagaPrideBorderless') || ((margin || typeWidth) && autoFramePack != pack)) {
		var previousText = card.text;
		var importedFace = autoFrameImport;
		var previousRules = card.text.rules ? card.text.rules.text : '';
		await loadPrideFrameVersion(pack);
		power = card.text.pt ? card.text.pt.text : '';
		if (saga) {
			prideSagaFromRules(previousRules, importedFace);
		}
		if (await prideImportAgain(importedFace, previousText)) {
			return;
		}
	}
	await applyAutoMargin();
	if (saga) {
		sagaEdited(); // the margin resized the canvas the chapters are drawn on
	}
	prideFaceText(info, !alt);
	if (!card.frameColors && colors.length == 0 && info.side == 'back' && info.colors) {
		colors = info.colors; // back sides have no mana cost: use the colors from the import
	}
	if (alt) {
		prideSetTypeWidth(typeWidth);
	}
	var faceLayers = prideFaceLayers(info, prideFacePips(info));
	var frames = card.frames.filter(frame => frame.name.includes('Extension'));
	prideAddExtension(frames, margin);

	//clear the draggable frames
	card.frames = [];
	document.querySelector('#frame-list').innerHTML = null;

	var properties = cardFrameProperties(colors, mana_cost, type_line, power, 'Borderless');
	var folder = alt ? '/img/frames/m15/borderless/' : '/img/frames/m15/genericShowcase/';
	var prideSrc = folder + 'm15GenericShowcaseFramePride.png';
	var prideBaseSrc = prideBorder ? folder + 'm15GenericShowcaseFramePridePrideBorder.png' : prideSrc;
	if (token) {
		prideSrc = '/img/frames/m15/borderless/prideToken/pride.png';
		prideBaseSrc = prideBorder ? '/img/frames/m15/borderless/prideToken/pridePrideBorder.png' : prideSrc;
	} else if (saga) {
		prideSrc = '/img/frames/saga/prideBorderless/pride.png';
		prideBaseSrc = prideBorder ? '/img/frames/saga/prideBorderless/pridePrideBorder.png' : prideSrc;
	}
	var prideBaseName = prideBorder ? 'Pride Frame (Pride Border)' : 'Pride Frame';
	var titleMask = {src:'/img/frames/m15/regular/m15MaskTitle.png', name:'Title'};
	var pinlineMask = {src:'/img/frames/m15/genericShowcase/m15GenericShowcaseMaskPinline.png', name:'Pinline'};
	if (token) {
		pinlineMask = {src:'/img/frames/m15/borderless/prideToken/maskPinline.png', name:'Pinline'};
	} else if (saga) {
		pinlineMask = {src:'/img/frames/saga/prideBorderless/maskPinline.png', name:'Pinline'};
	}

	// Set frames (top layer first)
	if (type_line.includes('Legendary')) {
		if (isAutoFrameNyx(type_line)) {
			frames.push(Object.assign({}, prideInnerCrownNyx));
		}
		frames.push({name:'Pride Legend Crown (Floating)', src:'/img/frames/m15/crowns/m15CrownPrideFloating.png', masks:[], bounds:{x:0.0307, y:0.0191, width:0.9387, height:0.1024}});
		frames.push({name:'Legend Crown Outline', src:'/img/frames/m15/crowns/m15CrownFloatingOutline.png', masks:[], bounds:{x:0.028, y:0.0172, width:0.944, height:0.1062}});
		// on borderless frames the cover erases the frame under the crown (as the app's own Borderless auto frame does);
		// drawn normally it would leave a black band behind the crown
		var crownBorderCover = makeBorderlessFrameByLetter(properties.pinline, 'Crown Border Cover', false);
		crownBorderCover.erase = true;
		frames.push(crownBorderCover);
	}
	var frameNames = {'W':'White', 'U':'Blue', 'B':'Black', 'R':'Red', 'G':'Green', 'M':'Multicolored', 'A':'Artifact', 'L':'Land', 'C':'Colorless', 'V':'Vehicle'};
	if (properties.pt) {
		var altPTBounds = {x:1146/1500, y:1861/2100, width:274/1500, height:140/2100};
		var ptBounds = {x:0.7573, y:0.8848, width:0.188, height:0.0733};
		if (!coloredTitle) {
			if (alt) {
				frames.push({name:'Pride Power/Toughness', src:'/img/frames/m15/borderless/pt/pride.png', masks:[], bounds:altPTBounds});
			} else {
				frames.push({name:'Pride Power/Toughness', src:'/img/frames/m15/nickname/m15NicknamePTPride.png', masks:[], bounds:ptBounds});
			}
		} else {
			var ptLetter = properties.pt.toUpperCase();
			ptLetter = (ptLetter.length > 1) ? (ptLetter == 'ML' ? 'M' : ptLetter[0]) : ptLetter;
			if (alt) {
				// Borderless (Alt) P/T boxes exist for W U B R G M A L C V
				frames.push({name:frameNames[ptLetter] + ' Power/Toughness', src:'/img/frames/m15/borderless/pt/' + ptLetter.toLowerCase() + '.png', masks:[], bounds:altPTBounds});
			} else {
				// Borderless P/T boxes (the Nickname set) exist for W U B R G M A C
				if (ptLetter == 'L') { ptLetter = 'C'; }
				if (ptLetter == 'V') { ptLetter = 'A'; }
				frames.push({name:frameNames[ptLetter] + ' Power/Toughness', src:'/img/frames/m15/nickname/m15NicknamePT' + ptLetter + '.png', masks:[], bounds:ptBounds});
			}
		}
	}
	frames.push(...faceLayers.cutout);
	if (coloredTitle) {
		// keep the Pride pinline on top of the colored title bar
		frames.push({name:'Pride Frame', src:prideSrc, masks:[pinlineMask]});
		var letter = properties.typeTitle.toUpperCase();
		letter = (letter.length > 1) ? (letter == 'ML' ? 'M' : letter[0]) : letter;
		if (!alt && letter == 'C') {
			letter = 'A'; // the Borderless pack has no colorless frame
		}
		frames.push({name:frameNames[letter] + ' Frame', src:folder + 'm15GenericShowcaseFrame' + letter + '.png', masks:[titleMask]});
		// clear the Pride title bar first so the translucent bars don't blend
		frames.push({name:'Title Cutout', src:'/img/black.png', masks:[titleMask], erase:true});
	}
	frames.push({name:prideBaseName, src:prideBaseSrc, masks:[]});
	frames = [...faceLayers.top, ...frames];

	card.frames = frames;
	card.frames.reverse();
	await card.frames.forEach(item => addFrame([], item));
	card.frames.reverse();
}


// ---- Pride tokens ----
// Cards without rules text get the textless Pride token, the others the one with the short text box. The title bar and
// the P/T box follow the card's colors. The art covers the whole card: there is no black border, so the 1/8th inch
// margin (always on for this option) consists of art only.
var PRIDE_TOKEN_AUTO_FRAME = 'PrideTokens';
var prideTokenBuildCount = 0;

// Returns true when `frame` is this option and has been handled.
function autoPrideTokenFrame(frame, colors) {
	prideTokenBuildCount ++; // cancels a build that is still running
	if (frame != PRIDE_TOKEN_AUTO_FRAME) {
		return false;
	}
	var type = card.text.type.text;
	if (/planeswalker|battle/i.test(type) || /\bsaga\b/i.test(type) && !/\bcreature\b/i.test(type)) {
		// there are no such token layouts: use the normal Pride frames
		return autoPrideFrame('PrideBorderlessAltColorTitle', colors);
	}
	autoPrideTokenBuild(colors);
	return true;
}

function prideTokenHasText(imported) {
	// (a layout without rules text: the import has remembered it)
	var text = card.text.rules ? card.text.rules.text : card.version == PRIDE_TEXTLESS_VERSION ? card.textlessRules : (imported && savedTextContents.rules || '');
	return text.replace(/\{[^}]*\}/g, match => /^\{(flavor|oldflavor|divider|bar|lns|\/?i|\/?bold|font\w*|left\d*|right\d*|up\d*|down\d*)\}$/i.test(match) ? '' : match).trim() != '';
}

// Loading a layout selects its first text box. This selects the one again that is being edited.
function prideTokenKeepSelection() {
	var editor = document.querySelector('#text-editor');
	var key = Object.keys(card.text)[selectedTextIndex];
	var caret = [editor.selectionStart, editor.selectionEnd];
	return () => {
		var index = Object.keys(card.text).indexOf(key);
		if (index != -1) {
			document.querySelector('#text-options').children[index].click();
			editor.setSelectionRange(caret[0], caret[1]);
		}
	};
}

async function autoPrideTokenBuild(colors) {
	var build = prideTokenBuildCount;
	var outdated = () => build != prideTokenBuildCount;
	var importedFace = autoFrameImport;
	var previousText = card.text;
	var hasText = prideTokenHasText(importedFace);
	var pack = hasText ? 'PrideTokenBorderless' : 'PrideTokenTextlessBorderlessAlt';
	var version = hasText ? 'prideTokenBorderless' : 'prideTokenTextlessBorderlessAlt';
	var keepSelection = prideTokenKeepSelection();
	if (card.version != version) {
		await loadPrideFrameVersion(pack);
		if (outdated()) {
			return;
		}
	} else if (autoFramePack != pack) {
		await loadPrideFrameVersion(pack, false);
		if (outdated()) {
			return;
		}
	}
	if (!card.text.rules) {
		// an empty box: as soon as it gets a text, the card changes to the other layout
		savedTextContents.rules = '';
		loadTextOptions({rules:{name:'Rules Text', text:'', x:0.086, y:0.6303 + 234/2100, width:0.828, height:0.2875 - 234/2100, size:0.0362, color:'white'}}, false);
	}
	if (card.text != previousText || !previousText.rules) {
		keepSelection();
	}
	if (await prideImportAgain(importedFace, previousText) || outdated()) {
		return;
	}
	await applyAutoMargin();
	if (outdated()) {
		return;
	}
	prideTokenArtBounds();
	prideFaceText({side:null, modal:null, texts:{}});
	prideSetTypeWidth(1425);

	var frames = card.frames.filter(frame => frame.name.includes('Extension'));
	prideAddExtension(frames, 'none');
	card.frames = [];
	document.querySelector('#frame-list').innerHTML = null;

	var type = card.text.type.text;
	var properties = cardFrameProperties([...colors], card.text.mana.text, type, card.text.pt.text, 'Borderless');
	var folder = '/img/frames/token/textless-borderless/prideAlt/';
	prideTokenTopFrames(frames, type, properties, 1861/2100);
	if (hasText) {
		// without the black border, and the title bar on its own
		var parts = '/img/frames/m15/borderless/prideToken/';
		['Pinline', 'Type', 'Rules', 'Title'].forEach(name => frames.push({name:'Pride Frame', src:parts + 'pride.png', masks:[{src:name == 'Title' ? '/img/frames/m15/regular/m15MaskTitle.png' : parts + 'mask' + name + '.png', name:name}]}));
	} else {
		frames.push({name:'Pride Frame', src:folder + 'pride.png', masks:[]});
	}

	card.frames = frames;
	card.frames.reverse();
	await card.frames.forEach(item => addFrame([], item));
	card.frames.reverse();
}

// Adds the legend crown, the P/T box and the title bar in the card's colors (two colors: the first one on the left)
function prideTokenTopFrames(frames, type, properties, ptY) {
	var letterOf = color => color.toUpperCase() == 'ML' ? 'M' : color[0].toUpperCase();
	var folder = '/img/frames/token/textless-borderless/prideAlt/';
	if (type.includes('Legendary')) {
		if (isAutoFrameNyx(type)) {
			frames.push(Object.assign({}, prideInnerCrownNyx));
		}
		frames.push({name:'Pride Legend Crown (Floating)', src:'/img/frames/m15/crowns/m15CrownPrideFloating.png', masks:[], bounds:{x:0.0307, y:0.0191, width:0.9387, height:0.1024}});
		frames.push({name:'Legend Crown Outline', src:'/img/frames/m15/crowns/m15CrownFloatingOutline.png', masks:[], bounds:{x:0.028, y:0.0172, width:0.944, height:0.1062}});
		var crownBorderCover = makeBorderlessFrameByLetter(properties.pinline, 'Crown Border Cover', false);
		crownBorderCover.erase = true;
		frames.push(crownBorderCover);
	}
	if (properties.pt) {
		var ptLetter = properties.pt == 'V' ? 'V' : letterOf(properties.pt);
		frames.push({name:(showcaseColorNames[ptLetter] || 'Vehicle') + ' Power/Toughness', src:'/img/frames/m15/borderless/pt/' + ptLetter.toLowerCase() + '.png', masks:[], bounds:{x:1146/1500, y:ptY, width:274/1500, height:140/2100}});
	}
	// the title bars are translucent, so each one clears what is below it first
	var addTitle = (letter, masks) => {
		frames.push({name:showcaseColorNames[letter] + ' Frame, Title', src:folder + 'title' + letter + '.png', masks:masks});
		frames.push({name:'Title Cutout', src:folder + 'titleCutout.png', masks:masks.map(mask => Object.assign({}, mask)), erase:true});
	};
	if (properties.pinlineRight) {
		addTitle(letterOf(properties.pinlineRight), [{src:'/img/frames/maskRightHalf.png', name:'Right Half'}]);
		addTitle(letterOf(properties.pinline), []);
	} else {
		addTitle(letterOf(properties.typeTitle), []);
	}
}

// ---- Pride frame without a text box ----
// The type line is at the bottom, right above the Pride border, and the title bar follows the card's colors.
var PRIDE_TEXTLESS_VERSION = 'prideTextlessBorderless';

// Returns true when `frame` is this option and has been handled.
function autoPrideTextlessFrame(frame, colors) {
	if (frame != 'PrideTextless') {
		return false;
	}
	var type = card.text.type.text;
	if (/planeswalker|battle/i.test(type) || /\bsaga\b/i.test(type) && !/\bcreature\b/i.test(type)) {
		// these need their abilities: use the normal Pride frames
		return autoPrideFrame('PrideBorderlessAltColorTitlePrideBorder', colors);
	}
	autoPrideTextlessBuild(colors);
	return true;
}

async function autoPrideTextlessBuild(colors) {
	var build = ++ prideTokenBuildCount;
	var pack = 'PrideTextlessBorderless';
	var importedFace = autoFrameImport;
	var previousText = card.text;
	if (card.version != PRIDE_TEXTLESS_VERSION || autoFramePack != pack) {
		var changed = card.version != PRIDE_TEXTLESS_VERSION;
		if (changed) {
			card.textlessRules = card.text.rules ? card.text.rules.text : (importedFace && savedTextContents.rules || '');
		}
		await loadPrideFrameVersion(pack, changed);
		if (build != prideTokenBuildCount || await prideImportAgain(importedFace, previousText)) {
			return;
		}
	}
	await applyAutoMargin();
	if (build != prideTokenBuildCount) {
		return;
	}
	prideFaceText({side:null, modal:null, texts:{}});
	prideSetTypeWidth(1425);

	var frames = card.frames.filter(frame => frame.name.includes('Extension'));
	prideAddExtension(frames, 'pride');
	card.frames = [];
	document.querySelector('#frame-list').innerHTML = null;

	var type = card.text.type.text;
	var properties = cardFrameProperties([...colors], card.text.mana.text, type, card.text.pt.text, 'Borderless');
	prideTokenTopFrames(frames, type, properties, 1675/2100);
	frames.push({name:'Pride Frame (Pride Border)', src:'/img/frames/m15/borderless/prideTextless/pridePrideBorder.png', masks:[]});

	card.frames = frames;
	card.frames.reverse();
	await card.frames.forEach(item => addFrame([], item));
	card.frames.reverse();
}

// The art covers the whole card, and the margin if there is one
function prideTokenArtBounds() {
	var full = {x:0, y:0, width:1, height:1};
	var bounds = card.margins ? {x:-0.044, y:-1/35, width:1.088, height:1 + 2/35} : full;
	if (card.autoMarginUndo) {
		card.autoMarginUndo.artBounds = full;
	}
	if (['x', 'y', 'width', 'height'].some(key => Math.abs(card.artBounds[key] - bounds[key]) > 0.0001)) {
		card.artBounds = bounds;
		if (!artCoversBounds()) {
			autoFitArt();
		}
		drawNewGuidelines();
	}
}


// ---- Pride and normal showcase frames: ZNR and BFZ Expeditions, Mystical Archive ----
// The title bar (and P/T box) follow the card's colors, everything else is Pride. Each frame has an
// option with a black border and one with the Pride border.
// The entries with `plain` are the normal frames; those follow the card's colors everywhere.
var prideExpeditionTitle = {x:0, y:90/2100, width:1, height:146/2100};
var prideShowcaseFrames = {
	PrideExpeditionZNR: {version:'prideExpeditionZNR', folder:'/img/frames/expedition/znr/pride/', expedition:true, titleBounds:prideExpeditionTitle, reversePTY:0.777, margin:'black', prideMargin:'prideBordered'},
	PrideExpeditionZNRBorderless: {version:'prideExpeditionZNRBorderless', folder:'/img/frames/expedition/znr/pride/', frame:'/img/frames/expedition/znr/prideBorderless/pride.png', borderless:true, expedition:true, titleBounds:prideExpeditionTitle, reversePTY:0.777, margin:'znrBorderless'},
	PrideExpeditionZNRBorderlessStone: {version:'prideExpeditionZNRBorderlessStone', folder:'/img/frames/expedition/znr/pride/', frame:'/img/frames/expedition/znr/prideBorderlessStone/pride.png', borderless:true, expedition:true, titleBounds:prideExpeditionTitle, reversePTY:0.777, margin:'znrBorderlessStone'},
	PrideExpeditionBFZ: {version:'prideExpeditionBFZ', folder:'/img/frames/expedition/bfz/pride/', expedition:true, titleBounds:prideExpeditionTitle, reversePTY:0.769, margin:'black', prideMargin:'prideBordered'},
	PrideMysticalArchive: {version:'prideMysticalArchive', folder:'/img/frames/mysticalArchive/pride/', titleBounds:{x:0, y:126/2814, width:1, height:180/2814}, reversePTY:0.842, margin:'mystical', prideMargin:'mysticalPride'},
	ExpeditionZNR: {plain:'znr', pack:'ExpeditionZNR-1', version:'expeditionZNR', expedition:true, reversePTY:0.777, margin:'black'},
	ExpeditionBFZ: {plain:'bfz', pack:'ExpeditionBFZ-1', version:'expeditionBFZ', expedition:true, reversePTY:0.769, margin:'black'},
	MysticalArchive: {plain:'sta', version:'mysticalArchive', reversePTY:0.842, margin:'none'}
};

// Returns true when `frame` is one of these options and has been handled.
function autoPrideShowcaseFrame(frame, colors) {
	var match = frame.match(/^(\w+?)(PrideBorder)?$/);
	if (!match || !(match[1] in prideShowcaseFrames)) {
		return false;
	}
	var type = card.text.type.text;
	if (prideShowcaseFrames[match[1]].plain) {
		if (!autoShowcaseBorderlessFrame(colors)) {
			autoPrideShowcaseBuild(frame, match[1], false, colors);
		}
		return true;
	}
	if (/planeswalker|battle/i.test(type) || /\bsaga\b/i.test(type) && !/\bcreature\b/i.test(type)) {
		// these frames have no such layouts: use the Pride borderless ones
		return autoPrideFrame('PrideBorderlessAltColorTitle' + (match[2] || ''), colors);
	}
	autoPrideShowcaseBuild(frame, match[1], Boolean(match[2]), colors);
	return true;
}

async function autoPrideShowcaseBuild(frame, pack, prideBorder, colors) {
	var config = prideShowcaseFrames[pack];
	pack = config.pack || pack;
	var info = getPrideFaceInfo();
	var previousText = card.text;
	var importedFace = autoFrameImport;
	if (card.version != config.version) {
		await loadPrideFrameVersion(pack);
	} else if (autoFramePack != pack) {
		await loadPrideFrameVersion(pack, false);
	}
	if (await prideImportAgain(importedFace, previousText)) {
		return;
	}
	await applyAutoMargin();
	if (card.version != config.version || document.querySelector('#autoFrame').value != frame) {
		return; // another option was chosen in the meantime
	}
	prideFaceText(info);
	if (!card.frameColors && colors.length == 0 && info.side == 'back' && info.colors) {
		colors = info.colors; // back sides have no mana cost: use the colors from the import
	}
	// the badge covers the end of the title bar completely, so no cutout is needed
	var layers = prideFaceLayers(info, prideFacePips(info)).top;
	var add = (name, src, bounds) => layers.push(Object.assign({name:name, src:src, masks:[]}, bounds ? {bounds:Object.assign({}, bounds)} : {}));

	var frames = card.frames.filter(item => item.name.includes('Extension'));
	prideAddExtension(frames, prideBorder ? config.prideMargin : config.margin);
	if (config.plain) {
		layers.push(...frames);
		showcasePlainLayers(config.plain, colors, layers);
		await showcaseApplyLayers(layers);
		return;
	}
	layers.push(...frames);

	var type = card.text.type.text;
	var power = card.text.pt ? card.text.pt.text : '';
	var properties = cardFrameProperties(colors, card.text.mana.text, type, power, 'Borderless');
	var letter = properties.typeTitle.toUpperCase();
	letter = letter == 'ML' ? 'M' : letter[0];
	if (power) {
		var ptLetter = letter == 'C' || letter == 'L' ? (config.expedition ? 'C' : 'L') : letter;
		if (config.expedition) {
			add(showcaseColorNames[ptLetter] + ' Power/Toughness', '/img/frames/m15/regular/m15PT' + ptLetter + '.png', {x:0.7573, y:0.8848, width:0.188, height:0.0733});
		} else {
			add(showcaseColorNames[ptLetter] + ' Power/Toughness', '/img/frames/mysticalArchive/pt/' + (ptLetter == 'L' ? 'c' : ptLetter.toLowerCase()) + '.png', {x:1135/1500, y:1848/2100, width:317/1500, height:159/2100});
		}
	}
	if (type.includes('Legendary')) {
		if (config.borderless) {
			add('Pride Legend Crown (Floating)', '/img/frames/m15/crowns/m15CrownPrideFloating.png', {x:0.0307, y:0.0191, width:0.9387, height:0.1024});
			add('Legend Crown Outline', '/img/frames/m15/crowns/m15CrownFloatingOutline.png', {x:0.028, y:0.0172, width:0.944, height:0.1062});
		} else if (config.expedition) {
			add('Pride Legend Crown', '/img/frames/m15/crowns/m15CrownPride.png', {x:0.0274, y:0.0191, width:0.9454, height:0.1667});
			add(prideBorder ? 'Pride Legend Crown Border Cover' : 'Legend Crown Border Cover', prideBorder ? '/img/frames/m15/crowns/pridered.png' : '/img/black.png', {x:0.0394, y:0.0277, width:0.9214, height:0.0177});
		} else {
			add('Pride Crown', config.folder + 'crown.png', {x:0, y:0, width:1, height:97/2100});
		}
	}
	var titleLetter = config.expedition && letter == 'A' ? 'C' : letter; // the Expeditions have no artifact version
	add(showcaseColorNames[titleLetter] + ' Title', config.folder + 'title' + titleLetter + '.png', config.titleBounds);
	add(prideBorder ? 'Pride Frame (Pride Border)' : 'Pride Frame', config.frame || config.folder + (prideBorder ? 'pridePrideBorder' : 'pride') + '.png');
	await showcaseApplyLayers(layers);
}

// Replaces the card's frames (top layer first)
async function showcaseApplyLayers(layers) {
	card.frames = [];
	document.querySelector('#frame-list').innerHTML = null;
	card.frames = layers;
	card.frames.reverse();
	await card.frames.forEach(item => addFrame([], item));
	card.frames.reverse();
	drawTextBuffer();
	drawFrames();
}

// Adds the layers of the normal (not Pride) frame below the ones that are already in `layers`.
function showcasePlainLayers(style, colors, layers) {
	var type = card.text.type.text;
	var land = type.includes('Land');
	var artifact = type.includes('Artifact') || type.includes('Vehicle');
	var power = card.text.pt ? card.text.pt.text : '';
	var properties = cardFrameProperties(colors, card.text.mana.text, type, power, 'Borderless');
	var normalize = value => value ? (value.toUpperCase() == 'ML' ? 'M' : value.toUpperCase()[0]) : null;
	var left = normalize(properties.pinline);
	var right = colors.length == 2 ? normalize(properties.pinlineRight) : null;
	var title = normalize(properties.typeTitle);
	var rightHalf = {src:'/img/frames/maskRightHalf.png', name:'Right Half'};
	var add = (letter, part, src, masks, bounds) => {
		var layer = {name:(letter ? showcaseColorNames[letter] + ' ' : '') + part, src:src, masks:masks || []};
		if (bounds) {
			layer.bounds = Object.assign({}, bounds);
		}
		layers.push(layer);
		return layer;
	};
	// the badge of double-faced cards sits on the left and follows the color there
	layers.forEach(layer => {
		var badge = layer.src.match(/\/prideDFC\/(transform|modalFront|modalBack)\.png$/);
		if (badge) {
			layer.src = '/img/frames/m15/showcaseDFC/' + badge[1] + left + '.png';
			layer.name = showcaseColorNames[left] + ' ' + layer.name;
		}
	});

	if (style == 'sta') {
		var folder = '/img/frames/mysticalArchive/';
		var file = letter => letter == 'L' || letter == 'C' ? 'c' : letter.toLowerCase();
		var addExtension = (letter, masks) => {
			if (!hasAutoMargin()) {
				return;
			}
			add(letter, 'Extension', folder + 'margin/' + file(letter).replace('c', 'l') + '.png', masks, {x:-0.044, y:-1/35, width:2186/2010, height:2974/2814}).ogBounds = {x:0, y:0, width:1, height:1};
		};
		if (right) {
			addExtension(right, [{src:folder + 'margin/maskPinlineRight.png', name:'Pinline (Right)'}]);
		}
		addExtension(left);
		if (power) {
			var ptLetter = title == 'C' ? 'L' : title;
			add(ptLetter, 'Power/Toughness', folder + 'pt/' + file(ptLetter) + '.png', [], {x:1135/1500, y:1848/2100, width:317/1500, height:159/2100});
		}
		if (type.includes('Legendary')) {
			var crownBounds = {x:0, y:0, width:1, height:97/2100};
			if (right) {
				add(right, 'Crown', folder + 'crowns/' + file(right) + '.png', [rightHalf], crownBounds);
			}
			add(left, 'Crown', folder + 'crowns/' + file(left) + '.png', [], crownBounds);
		}
		if (right) {
			add(right, 'Frame', folder + file(right) + '.png', [{src:folder + 'pinlineRight.svg', name:'Pinline (Right)'}]);
		}
		add(left, 'Frame', folder + file(left) + '.png');
		return;
	}

	// the Expeditions have one colorless frame for artifacts and other colorless cards
	var expedition = letter => letter == 'A' ? 'C' : letter;
	var znr = style == 'znr';
	var frameSrc = letter => znr ? '/img/frames/expedition/znr/expeditionNewFrame' + letter + '.png' : '/img/frames/expedition/bfz/expeditionFrame' + (letter == 'C' ? 'A' : letter) + '.png';
	var maskFolder = znr ? '/img/frames/expedition/znr/expeditionNewMask' : '/img/frames/expedition/bfz/expeditionMask';
	if (power) {
		add(title == 'L' ? 'C' : title, 'Power/Toughness', '/img/frames/m15/regular/m15PT' + (title == 'L' ? 'C' : title) + '.png', [], {x:0.7573, y:0.8848, width:0.188, height:0.0733});
	}
	if (type.includes('Legendary')) {
		var legendBounds = {x:0.0274, y:0.0191, width:0.9454, height:0.1667};
		if (right) {
			add(right, 'Legend Crown', '/img/frames/m15/crowns/m15Crown' + right + '.png', [rightHalf], legendBounds);
		}
		add(left, 'Legend Crown', '/img/frames/m15/crowns/m15Crown' + left + '.png', [], legendBounds);
		add('', 'Legend Crown Border Cover', '/img/black.png', [], {x:0.0394, y:0.0277, width:0.9214, height:0.0177});
	}
	left = expedition(left);
	title = expedition(title);
	right = right ? expedition(right) : null;
	// ZNR's stone is the same in every color, BFZ's is colored like the frame of a regular card
	var base = znr ? left : (land ? 'L' : (artifact ? 'C' : (right ? 'M' : left)));
	var pinline = () => ({src:maskFolder + 'Pinline.png', name:'Pinline'});
	if (right) {
		add(right, 'Frame', frameSrc(right), [pinline(), rightHalf]);
	}
	if (left != base || right) {
		add(left, 'Frame', frameSrc(left), [pinline()]);
	}
	if (title != base) {
		add(title, 'Frame', frameSrc(title), [{src:maskFolder + 'Type.png', name:'Type'}]);
		add(title, 'Frame', frameSrc(title), [{src:'/img/frames/m15/regular/m15MaskTitle.png', name:'Title'}]);
	}
	if (znr && right) {
		// small colored parts outside of the pinline mask (the see-through text box must not be drawn twice)
		add(right, 'Frame', frameSrc(right), [{src:maskFolder + 'Frame.png', name:'Frame'}, rightHalf]);
	}
	add(base, 'Frame', frameSrc(base));
}


// ============================================================================
// BORDERLESS
// ============================================================================
// Borderless (Alt) and Borderless.
// Tokens and emblems get the borderless token frame with the short text box.
// Battles get a borderless battle frame, and planeswalkers the borderless planeswalker frame (the tall one if they have four abilities).
// With Borderless (Alt), Sagas, Adventures, Omens and creatures with a prepare spell get their own borderless layouts,
// transforming cards get the frames with the transform icon, and Spree cards the one with the plus.
// Modal double-faced cards get the modal badge and the bar for the other face.
// Cards with station abilities get the borderless station layout.
// Split cards (also with fuse), Rooms, aftermath and flip cards show both halves, and Classes, Cases, Sagas that are
// also creatures, level up, prototype and mutate cards have their own layouts as well.
var BORDERLESS_AUTO_FRAMES = ['Borderless', 'GenericShowcase'];
var borderlessMarginVersions = {Borderless:'borderless', GenericShowcase:'genericShowcase', TokenBorderlessShort:'tokenBorderlessShort', TokenShowcaseShort:'tokenShowcaseShort', SagaBorderless:'sagaBorderless', SagaBorderlessDFC:'sagaBorderlessDFC', AdventureBorderless:'adventureBorderless', PrepareBorderless:'prepareBorderless', OmenBorderless:'omenBorderless', StationBorderless:'stationBorderless', SplitBorderless:'splitBorderless', FuseBorderless:'fuseBorderless', RoomBorderless:'roomBorderless', AftermathBorderless:'aftermathBorderless', FlipBorderless:'flipBorderless', ClassBorderless:'classBorderless', CaseBorderless:'caseBorderless', SagaCreatureBorderless:'sagaCreatureBorderless', LevelerBorderless:'levelerBorderless', PrototypeBorderless:'prototypeBorderless', MutateBorderless:'mutateBorderless'};
var borderlessSpecialPacks = {saga:'SagaBorderless', sagaDFC:'SagaBorderlessDFC', adventure:'AdventureBorderless', prepare:'PrepareBorderless', omen:'OmenBorderless', station:'StationBorderless', split:'SplitBorderless', fuse:'FuseBorderless', room:'RoomBorderless', aftermath:'AftermathBorderless', flip:'FlipBorderless', class:'ClassBorderless', case:'CaseBorderless', sagaCreature:'SagaCreatureBorderless', leveler:'LevelerBorderless', prototype:'PrototypeBorderless', mutate:'MutateBorderless'};
// The folders of the layouts whose name isn't the one of the layout
var borderlessSpecialFolders = {split:'m15/split/borderless/', fuse:'m15/split/fuse/borderless/', room:'m15/room/borderless/', aftermath:'m15/aftermath/borderless/', flip:'m15/flip/borderless/', case:'class/borderless/', sagaCreature:'saga/creature/borderless/', leveler:'levelers/borderless/'};
// Two cards in one: each half has its own colors
var borderlessTwoPartLayouts = ['split', 'fuse', 'room', 'aftermath', 'flip'];
// The normal frame with an additional box in the rules text box
var borderlessBoxLayouts = ['prototype', 'mutate'];
var borderlessMarginBuildCount = 0;
var stationConvertedRules = '';

// Returns true when `frame` is one of these options and has been handled.
function autoBorderlessMarginFrame(frame, colors) {
	if (frame != 'Borderless') {
		borderlessFaceText(null); // other options can use the same layout
	}
	if (!BORDERLESS_AUTO_FRAMES.includes(frame)) {
		return false;
	}
	var alt = frame == 'Borderless';
	var type = card.text.type.text;
	if (/\bbattle\b/i.test(autoFrameImport ? autoFrameImport.type_line : type)) {
		planeswalkerBuildCount ++; // cancels a build that is still running
		autoBorderlessBattleBuild(colors);
		return true;
	}
	if (/\bplaneswalker\b/i.test(type)) {
		borderlessMarginBuildCount ++; // cancels a build that is still running
		var abilities = autoFrameImport ? (autoFrameImport.oracle_text || '').split('\n').length : 0;
		// without a new import: four abilities, or the tall layout was loaded by hand
		var tall = autoFrameImport ? abilities > 3 : card.version.includes('planeswalkerTall') || Boolean(card.text.ability3 && card.text.ability3.text.trim());
		autoPridePlaneswalkerFrame(colors, card.text.mana.text, type, tall ? 'PlaneswalkerTallBorderless' : 'PlaneswalkerBorderless', false, 'regular', false);
		return true;
	}
	planeswalkerBuildCount ++;
	var token = /\b(token|emblem)\b/i.test(type);
	var pack = token ? (alt ? 'TokenBorderlessShort' : 'TokenShowcaseShort') : (alt ? 'Borderless' : 'GenericShowcase');
	var special = alt && !token ? getBorderlessSpecial(type) : null;
	var faceInfo = alt && !token ? getBorderlessFaceInfo(type, special) : {side:null};
	if (special) {
		pack = borderlessSpecialPacks[special == 'saga' && faceInfo.side ? 'sagaDFC' : special];
	}
	if (special == 'sagaCreature' && getTransformInfo().side) {
		faceInfo = {side:null, badge:getTransformInfo()};
	}
	var backInfo = special == 'saga' ? getTransformInfo() : (faceInfo.badge || faceInfo); // a saga can be the back side itself
	var spree = alt && !token && !special && !faceInfo.side && isBorderlessSpree();
	if (!card.frameColors && colors.length == 0 && backInfo.side == 'back' && backInfo.colors) {
		colors = backInfo.colors; // back sides have no mana cost: use the colors from the import
	}
	autoBorderlessMarginBuild(colors, card.text.mana.text, type, alt, token, pack, special, faceInfo, spree);
	return true;
}

// The white frame of Borderless is too bright for the white text of the others. A text box that is only half white
// keeps the white text, with a dark outline. Colors chosen by hand are kept.
function borderlessTextColors(frames) {
	['title', 'type', 'rules'].forEach(key => {
		var textObject = card.text[key];
		if (!textObject || ![undefined, 'white', textObject.autoColor].includes(textObject.color)) {
			return;
		}
		var letters = frames.filter(item => (item.masks || []).some(mask => mask.name.toLowerCase() == key)).map(item => (item.src.match(/(?:FrameW|\/w)\.png$/) ? 'W' : ''));
		var white = letters.filter(letter => letter == 'W').length;
		textObject.color = textObject.autoColor = white && white == letters.length ? 'black' : 'white';
		var outline = white && white < letters.length;
		if (outline || textObject.autoOutline) {
			textObject.outlineWidth = outline ? 0.0025 : 0;
			textObject.autoOutline = Boolean(outline);
		}
	});
	drawTextBuffer();
}

// Battles: the landscape layout with the art up to the edges
async function autoBorderlessBattleBuild(colors) {
	var build = ++ borderlessMarginBuildCount;
	var frame = document.querySelector('#autoFrame').value;
	var importedFace = autoFrameImport;
	var previousText = card.text;
	if (card.version != 'battleBorderless') {
		await loadPrideFrameVersion('BattleBorderless');
		// an import only fills in the text boxes there are, so it is repeated for the new ones
		var face = getBorderlessImportedFace();
		if (importedFace || !('defense' in previousText) && face) {
			if (!importedFace || importedFace == scryfallCard[document.querySelector('#import-index').value]) {
				changeCardIndex();
			}
			return; // it also starts a new auto frame
		}
	} else if (autoFramePack != 'BattleBorderless') {
		await loadPrideFrameVersion('BattleBorderless', false);
	}
	await applyAutoMargin();
	if (build != borderlessMarginBuildCount || document.querySelector('#autoFrame').value != frame) {
		return; // a newer update has taken over
	}
	var info = getTransformInfo();
	if (info.reversePT && !card.text.pt2.text) {
		card.text.pt2.text = info.reversePT;
	}

	var properties = cardFrameProperties(colors, card.text.mana.text, card.text.type.text, '', 'Borderless');
	var letterOf = value => value.toUpperCase() == 'ML' ? 'M' : value.toUpperCase()[0];
	var pinline = {src:'/img/frames/m15/battle/maskPinline.png', name:'Pinline'};
	var layer = (letter, masks) => ({name:showcaseColorNames[letter] + ' Frame', src:'/img/frames/m15/borderless/battle/' + letter.toLowerCase() + '.png', masks:masks});
	var letter = letterOf(properties.typeTitle);
	var frames = card.frames.filter(item => item.name.includes('Extension'));
	prideAddExtension(frames, 'regularLandscape');
	if (properties.pinlineRight) {
		frames.push(layer(letterOf(properties.pinlineRight), [pinline, {src:'/img/frames/m15/battle/maskRightHalf.png', name:'Right Half'}]));
	}
	if (letterOf(properties.pinline) != letter) {
		frames.push(layer(letterOf(properties.pinline), [pinline]));
	}
	frames.push(layer(letter, []));
	card.frames = [];
	document.querySelector('#frame-list').innerHTML = null;
	card.frames = frames.reverse();
	await card.frames.forEach(item => addFrame([], item));
	card.frames.reverse();
	drawTextBuffer();
	drawFrames();
}

// The imported face this card was made from (both faces of a card count), or null
function getBorderlessImportedFace() {
	if (autoFrameImport) {
		return autoFrameImport;
	}
	var face = Array.isArray(scryfallCard) ? scryfallCard[parseInt(document.querySelector('#import-index').value) || 0] : null;
	var plain = text => (text || '').replace(/\{[^}]*\}/g, '').replace(/[‘’]/g, "'").trim().toLowerCase();
	var title = plain(card.text.title ? card.text.title.text : '');
	return face && title && [face, getOtherFace(face)].some(item => item && plain(item.name) == title) ? face : null;
}

// Which special layout the card needs: 'saga', 'station', 'adventure', 'prepare', 'omen' or null
function getBorderlessSpecial(type_line) {
	if (/\bsaga\b/i.test(type_line)) {
		return /\bcreature\b/i.test(type_line) ? 'sagaCreature' : 'saga';
	}
	var face = getBorderlessImportedFace();
	if (isStationText(face ? face.oracle_text : (card.text.rules ? card.text.rules.text : ''))) {
		return 'station';
	}
	if (face) {
		// Omens can have the same layout as Adventures in the card data, but their own frame
		var omen = [face, getOtherFace(face)].some(item => item && /\bomen\b/i.test(item.type_line));
		if (face.layout == 'split') {
			var texts = [face, getOtherFace(face)].map(item => item && item.oracle_text || '').join('\n');
			var keywords = face.card_keywords || [];
			if (/\broom\b/i.test(face.card_type_line || face.type_line)) {
				return 'room';
			}
			return keywords.includes('Aftermath') || /^Aftermath\b/m.test(texts) ? 'aftermath' : (keywords.includes('Fuse') || /^Fuse\b/m.test(texts) ? 'fuse' : 'split');
		}
		if (['flip', 'class', 'case', 'leveler', 'prototype', 'mutate'].includes(face.layout)) {
			return face.layout;
		}
		return ['adventure', 'prepare', 'omen'].includes(face.layout) ? (omen ? 'omen' : face.layout) : null;
	}
	// not imported: keep the kind of frame that was loaded by hand
	var manual = card.version.match(/^(adventure|prepare|omen|station|split|fuse|room|aftermath|flip|class|case|leveler|prototype|mutate)(?![a-z])/);
	var type = type_line.match(/\benchantment\b.*\b(class|case|room)\b/i);
	return manual ? manual[1] : (type ? type[1].toLowerCase() : null);
}

// Like getTransformInfo(), but without the cards that have no borderless transform frame (their `side` is
// null). It is remembered on the card, so that an imported card can be renamed.
function getBorderlessFaceInfo(type_line, special) {
	var info = getPrideFaceInfo();
	if (info.modal && !special && !/\bbattle\b/i.test(type_line)) {
		delete card.borderlessFaceInfo;
		return Object.assign({}, info, {side:null});
	}
	info = getTransformInfo();
	var saga = special == 'saga';
	if ('modal' in info || autoFrameImport) {
		delete card.borderlessFaceInfo;
		// battles have a layout of their own, and sagas only a front side
		if (info.side && (!special || saga) && !(saga && info.side == 'back') && !/\bbattle\b/i.test(type_line)) {
			card.borderlessFaceInfo = info;
			return info;
		}
		return {side:null};
	}
	// not imported or renamed: the rules text (or a frame that was loaded by hand) says what it is
	var known = card.borderlessFaceInfo;
	if (saga) {
		var rules = ['rules', 'ability0', 'ability1', 'ability2', 'ability3'].map(key => card.text[key] ? card.text[key].text : '').join(' ');
		if (known && known.side == 'front') {
			return known;
		}
		return card.version == 'sagaBorderlessDFC' || /\btransform(s|ed)?\b/i.test(rules) ? {side:'front', effects:[]} : {side:null};
	}
	if (special || /\bbattle\b/i.test(type_line)) {
		return {side:null};
	}
	if (known && (known.side == 'back' ? card.text.mana.text.trim() == '' : info.side == 'front')) {
		return known;
	}
	return info;
}

// Spree cards: from the import data, or because their rules text begins with it
function isBorderlessSpree() {
	var face = getBorderlessImportedFace();
	var rules = (card.text.rules ? card.text.rules.text : '').replace(/\{[^}]*\}/g, '');
	return Boolean(face && (face.keywords || []).includes('Spree')) || /^\s*spree\b/i.test(rules);
}

// Makes room for the transform icon in the title bar and adds the reverse P/T of a front side (or undoes
// both, with `side` null). The original position is kept on the title, so it is gone when another layout is
// loaded. Returns true if something changed.
function borderlessFaceText(side) {
	var title = card.text.title;
	var previous = title ? title.borderlessFace : null;
	if (!title || (previous ? previous.side : null) == side) {
		return false;
	}
	var editedText = Object.keys(card.text)[selectedTextIndex];
	var textOptions = Object.assign({}, card.text);
	if (previous) {
		Object.assign(title, {x:previous.x, width:previous.width});
		delete title.borderlessFace;
		if (previous.side == 'front') {
			delete textOptions.pt2;
		}
	}
	if (side) {
		title.borderlessFace = {side:side, x:title.x, width:title.width};
		title.width = 0.7547;
		if (side == 'front') {
			title.x = 0.16;
			textOptions.pt2 = {name:'Reverse PT', text:'', x:0.086, y:0.842, width:0.838, height:0.0362, size:0.0291, oneLine:true, color:'#aaa', align:'right', font:'belerenbsc'};
		}
	}
	loadTextOptions(textOptions);
	// keep editing the same text box
	var editedIndex = Object.keys(card.text).indexOf(editedText);
	if (editedIndex > 0) {
		document.querySelector('#text-options').children[editedIndex].click();
	}
	return true;
}

// Fills in the adventure or prepare spell after switching from a layout that has no text boxes for it
function borderlessSpellText(face, imported) {
	if (!face || !imported && ['title2', 'type2', 'rules2', 'mana2'].some(key => card.text[key].text)) {
		return;
	}
	var faces = parseMultiFacedCards(face);
	if (faces) {
		var spell = faces.back;
		card.text.title2.text = curlyQuotes(spell.name);
		card.text.type2.text = spell.type;
		card.text.mana2.text = spell.mana;
		card.text.rules2.text = curlyQuotes(spell.rules).replace(/\([^)]+\)/g, '{i}$&{/i}') + (spell.flavor ? '{flavor}' + curlyQuotes(spell.flavor.replace('\n', '{lns}')) : '');
	}
}

// The frame layers of the special layouts, top layer first. Everything but the title bars and
// pinlines is the same for all colors.
// `special` can be one of the special layouts, or 'sagaDFC' (the front side of a transforming saga), 'front', 'frontPlain' (without the
// notch for the reverse P/T) or 'back' for other transforming cards, or 'spree'.
function borderlessSpecialLayers(special, colors, mana_cost, type_line, mana2Text) {
	var properties = cardFrameProperties(colors, mana_cost, type_line, '', 'Borderless');
	if (special == 'frontPlain') {
		// the upper half of the front side's frame and the lower half of the back side's
		var half = (side, name) => borderlessSpecialLayers(side, colors, mana_cost, type_line, mana2Text).map(item => Object.assign(item, {masks:[...item.masks, {src:'/img/frames/m15/transform/borderlessAlt/masks/mask' + name + 'Half.png', name:name + ' Half'}]}));
		return [...half('front', 'Top'), ...half('back', 'Bottom')];
	}
	var transformFolder = '/img/frames/m15/transform/borderlessAlt/';
	var folder = {...Object.fromEntries(Object.entries(borderlessSpecialFolders).map(([name, path]) => [name, '/img/frames/' + path])), sagaDFC:'/img/frames/saga/borderlessDFC/', front:transformFolder, back:transformFolder + 'back/', spree:'/img/frames/m15/spree/borderless/'}[special] || '/img/frames/' + special + '/borderless/';
	var letterOf = color => color[0].toUpperCase(); // without the land indicator
	var layer = (color, masks) => ({name:showcaseColorNames[color] + ' Frame', src:folder + ((special == 'front' || special == 'back') && color == 'L' ? 'L' : color.toLowerCase()) + '.png', masks:masks});
	var cutout = (name, mask) => ({name:name, src:'/img/black.png', masks:[mask], erase:true});
	var pinline = {src:{saga:'/img/frames/saga/prideBorderless/maskPinline.png', front:transformFolder + 'masks/maskPinlineFront.png', back:transformFolder + 'masks/maskPinlineBack.png'}[special] || folder + 'maskPinline.png', name:'Pinline'};
	var base = letterOf(properties.typeTitle);
	var layers = [];
	if (borderlessTwoPartLayouts.includes(special)) {
		return borderlessTwoPartLayers(special, folder, pinline, colors);
	}
	if (special == 'adventure' || special == 'prepare' || special == 'omen') {
		// the title bars of the spell have the colors of its own mana cost
		var spellColors = ['W', 'U', 'B', 'R', 'G'].filter(color => mana2Text.toUpperCase().includes(color));
		var spell = spellColors.length == 1 ? spellColors[0] : (spellColors.length == 2 && mana2Text.includes('/') ? 'L' : (spellColors.length > 1 ? 'M' : (mana2Text ? 'C' : base)));
		var spellName = special == 'omen' ? 'Omen' : 'Prepare Spell';
		if (special != 'adventure') {
			var spellPinline = {src:folder + 'maskSpellPinline.png', name:spellName + ' Pinline'};
			if (spellColors.length == 2) {
				layers.push(layer(spellColors[1], [spellPinline, {src:'/img/frames/' + special + '/regular/' + special + 'Right.png', name:spellName + ' (Right Half)'}]));
			}
			layers.push(layer(spellColors.length == 2 ? spellColors[0] : spell, [spellPinline]));
		}
		if (spell != base) {
			// the bars are translucent: clear the ones of the frame below first
			var bars = special != 'adventure' ? {src:folder + 'maskSpellTitle.png', name:spellName + ' Title/Type'} : {src:folder + 'maskAdventure.png', name:'Adventure Title/Type'};
			layers.push(layer(spell, [bars]));
			layers.push(cutout('Spell Title Cutout', bars));
		}
	}
	if (properties.pinlineRight) {
		layers.push(layer(letterOf(properties.pinlineRight), [pinline, {src:'/img/frames/maskRightHalf.png', name:'Right Half'}]));
	}
	if (letterOf(properties.pinline) != base) {
		layers.push(layer(letterOf(properties.pinline), [pinline]));
	}
	layers.push(layer(base, []));
	return layers;
}

// Split cards, Rooms, aftermath and flip cards: the frame of each half in the colors of its own mana cost
function borderlessTwoPartLayers(special, folder, pinline, colors) {
	var letterOf = color => color[0].toUpperCase();
	var layer = (letter, masks) => ({name:showcaseColorNames[letter] + ' Frame', src:folder + letter.toLowerCase() + '.png', masks:masks});
	var halves = ['', '2'].map(key => {
		var mana = card.text['mana' + key].text;
		var typeObject = card.text['type' + key] || card.text.type;
		var own = ['W', 'U', 'B', 'R', 'G'].filter(color => mana.replace(/\{[^}]*\}/g, symbol => symbol.toUpperCase()).includes(color));
		// the second half of a flip card has no mana cost
		own = key == '' || card.frameColors || special == 'flip' ? colors : own;
		return cardFrameProperties([...own], mana, typeObject.text, '', 'Borderless');
	});
	var layers = [];
	if (['fuse', 'room'].includes(special) && letterOf(halves[1].pinline) != letterOf(halves[0].pinlineRight || halves[0].pinline)) {
		// the bar for both halves changes its color in the middle
		layers.push(layer(letterOf(halves[1].pinline), [pinline, {src:folder + 'maskSharedRight.png', name:'Shared Bars (Right Part)'}]));
	}
	halves.forEach((half, i) => {
		var mask = {src:folder + 'maskHalf' + (i + 1) + '.png', name:['First', 'Second'][i] + ' Half'};
		if (half.pinlineRight) {
			var right = special == 'flip' ? {src:'/img/frames/maskRightHalf.png', name:'Right Half'} : {src:folder + 'maskRightParts.png', name:'Right Parts'};
			layers.push(layer(letterOf(half.pinlineRight), [pinline, mask, right]));
		}
		if (letterOf(half.pinline) != letterOf(half.typeTitle)) {
			layers.push(layer(letterOf(half.pinline), [pinline, mask]));
		}
		layers.push(layer(letterOf(half.typeTitle), [mask]));
	});
	return layers;
}

// Whether the layout can take over the texts of the card that is open now: `saved` has the ones of earlier layouts
function borderlessSpecialTextMissing(special, previousText) {
	var key = {class:'level1c', case:'case', sagaCreature:'ability0', leveler:'levelup', prototype:'prototype', mutate:'mutate'}[special] || 'title2';
	return !(previousText[key] && previousText[key].text) && !savedTextContents[key];
}

// Whether the card still has the type of the imported one: an import must not undo a type that was typed in
function borderlessTypeUnchanged(face) {
	var plain = text => (text || '').replace(/\{[^}]*\}/g, '').trim().toLowerCase();
	return Boolean(face) && [face, getOtherFace(face)].some(item => item && plain(item.type_line) == plain(card.text.type.text));
}

// Cards that weren't imported: divides the rules text among the new text boxes
function borderlessSpecialFromRules(special, rules) {
	if (!rules) {
		return;
	}
	if (special == 'class') {
		var levels = parseClassAbilities(rules.replace(/\{\/?i\}/g, '')).slice(0, 4);
		levels.forEach((level, i) => {
			card.text['level' + i + 'c'].text = level.ability.replace('(', '{i}(').replace(')', '){/i}');
			if (i > 0) {
				card.text['level' + i + 'a'].text = level.cost;
			}
		});
		fitClassLevels(levels.map(level => level.ability));
	} else if (special == 'case') {
		card.text.case.text = rules.replace(/\n/g, '//{bar}//');
	} else if (special == 'sagaCreature') {
		var parts = splitSagaCreatureText(rules);
		prideSagaFromRules(parts.chapters, true);
		card.text.rules2.text = parts.others;
	}
}

// P/T boxes of the layouts that don't have exactly one in the usual place
function borderlessSpecialPT(special, layers, colors, mana_cost, type_line) {
	var box = layers.find(item => /Power\/Toughness/.test(item.name));
	var at = (bounds, source, name) => Object.assign({}, source || box, {name:(source || box).name + name, masks:[], bounds:bounds});
	var row = y => ({x:1146/1500, y:y/2100, width:274/1500, height:140/2100});
	if (special == 'leveler' && box) {
		return [at(row(1344), null, ' (Top)'), at(row(1548), null, ' (Middle)'), at(row(1754), null, ' (Bottom)')];
	}
	if (special == 'flip') {
		var result = box ? [at({x:1166/1500, y:485/2100, width:233/1500, height:119/2100}, null, '')] : [];
		if (card.text.pt2.text.trim()) {
			var second = cardFrameProperties([...colors], mana_cost, card.text.type2.text, card.text.pt2.text, 'Borderless');
			var letter = second.pt == 'V' ? 'V' : letterOfBorderlessPT(second.pt);
			result.push({name:'Power/Toughness (Second Half)', src:'/img/frames/m15/flip/borderless/pt/' + letter.toLowerCase() + '.png', masks:[], bounds:{x:101/1500, y:1337/2100, width:233/1500, height:119/2100}});
		}
		return result;
	}
	return box && !borderlessTwoPartLayouts.includes(special) ? [box] : [];
}
function letterOfBorderlessPT(value) {
	return value.toUpperCase() == 'ML' ? 'M' : value[0].toUpperCase();
}

// The additional box of prototype and mutate cards, on top of the normal frame
function borderlessBoxLayer(special) {
	if (special == 'mutate') {
		return [{name:'Mutate Box', src:'/img/frames/m15/mutate/borderless/box.png', masks:[]}];
	}
	var mana = card.text.mana2.text.toUpperCase();
	var colors = ['W', 'U', 'B', 'R', 'G'].filter(color => mana.includes(color));
	var letter = colors.length > 1 ? 'M' : (colors[0] || 'A');
	var layers = [{name:showcaseColorNames[letter] + ' Prototype Box', src:'/img/frames/m15/prototype/borderless/' + letter.toLowerCase() + '.png', masks:[]}];
	if (card.text.pt2.text.trim()) {
		layers.unshift({name:showcaseColorNames[letter] + ' Power/Toughness (Prototype)', src:'/img/frames/m15/borderless/pt/' + letter.toLowerCase() + '.png', masks:[], bounds:{x:1146/1500, y:1423/2100, width:274/1500, height:140/2100}});
	}
	return layers;
}

async function autoBorderlessMarginBuild(colors, mana_cost, type_line, alt, token, pack, special, faceInfo, spree) {
	var build = ++ borderlessMarginBuildCount;
	var selectedFrameOption = document.querySelector('#autoFrame').value;
	var importedFace = autoFrameImport;
	var spellFace = ['adventure', 'prepare', 'omen'].includes(special) ? getBorderlessImportedFace() : null;
	var previousText = card.text;
	var previousVersion = card.version;
	var previousRules = card.text.rules ? card.text.rules.text : '';
	var ownTexts = borderlessTwoPartLayouts.includes(special) || ['class', 'case', 'sagaCreature', 'leveler', 'prototype', 'mutate'].includes(special);
	var textMissing = ownTexts && borderlessSpecialTextMissing(special, previousText);
	if (ownTexts && card.version == borderlessMarginVersions[pack] && autoFramePack != pack) {
		await loadPrideFrameVersion(pack, false); // only the list of frames: the texts and levels are there
	} else if (card.version != borderlessMarginVersions[pack] || autoFramePack != pack) {
		await loadPrideFrameVersion(pack);
	}
	if (ownTexts && card.version != previousVersion) {
		// an import only fills in the text boxes there are, so it is repeated for the new ones
		var currentFace = scryfallCard && scryfallCard[document.querySelector('#import-index').value];
		// (an import of the second half starts with the first one, too)
		var sameCard = currentFace && importedFace && (importedFace == currentFace || importedFace.card_id && importedFace.card_id == currentFace.card_id);
		if (importedFace ? sameCard : textMissing && borderlessTypeUnchanged(getBorderlessImportedFace())) {
			changeCardIndex();
			return; // it also starts a new auto frame
		}
		if (textMissing) {
			borderlessSpecialFromRules(special, previousRules);
		}
	}
	if (card.version != previousVersion) {
		if (special == 'saga') {
			prideSagaFromRules(previousRules, importedFace);
		} else if (spellFace) {
			if (importedFace && scryfallCard.indexOf(getOtherFace(importedFace)) < scryfallCard.indexOf(importedFace)) {
				// the spell was chosen: now that there are text boxes for both, import it again
				changeCardIndex();
				return;
			}
			borderlessSpellText(spellFace, importedFace);
		}
		// to or from a saga or planeswalker, the text boxes are different ones
		if ((special == 'saga' || special == 'station' || /saga|station|planeswalker|^(split|fuse|room|aftermath|flip|class|case|leveler|prototype|mutate)(?![a-z])/.test(previousVersion)) && await prideImportAgain(importedFace, previousText)) {
			return;
		}
		if (special == 'station') {
			// each rules text is only converted once, so that switching back and forth keeps edited abilities
			var stationRules = importedFace ? importedFace.oracle_text : previousRules;
			if ((importedFace || stationRules != stationConvertedRules) && fillStationText(stationRules)) {
				stationConvertedRules = savedTextContents.rules;
			}
		}
	}
	await applyAutoMargin();
	if (build != borderlessMarginBuildCount || document.querySelector('#autoFrame').value != selectedFrameOption) {
		return; // a newer update has taken over
	}
	if (special == 'saga' || special == 'sagaCreature') {
		sagaEdited(); // the margin resized the canvas the chapters are drawn on
	} else if (special == 'class') {
		classEdited();
	} else if (special == 'station') {
		updateStationAuto(colors);
	}
	// modal cards have the same text boxes as the Pride frames (this also removes them again)
	var badgeInfo = faceInfo.modal ? faceInfo : faceInfo.badge; // (saga creatures have the badge of the Pride frames too)
	if (badgeInfo || card.text.title.prideFace) {
		prideFaceText(badgeInfo ? Object.assign({texts:{}}, badgeInfo) : {side:null, modal:null, texts:{}});
	}
	// (sagas have a layout of their own for this)
	var changedFace = borderlessFaceText(special == 'saga' ? null : faceInfo.side);
	if (faceInfo.side == 'front' && card.text.pt2 && (importedFace || changedFace || card.version != previousVersion)) {
		card.text.pt2.text = faceInfo.reversePT || (importedFace ? '' : card.text.pt2.text);
	}
	prideSetTypeWidth(1425); // type line width in pixels
	var pips = prideFacePips(faceInfo.badge || faceInfo);

	// (the station layout draws its P/T box itself)
	var power = card.text.pt && special != 'station' ? card.text.pt.text : '';
	var mana2Text = card.text.mana2 ? card.text.mana2.text : '';
	var newFrames = buildAutoFrames('Borderless', colors, mana_cost, type_line, power, mana2Text);
	if (borderlessBoxLayouts.includes(special)) {
		var onTop = newFrames.filter(item => /Crown|Power\/Toughness/.test(item.name));
		newFrames = [...onTop, ...borderlessBoxLayer(special), ...newFrames.filter(item => !onTop.includes(item))];
	} else if (special && special != 'station') {
		// the crown and the P/T box stay the same
		var crown = borderlessTwoPartLayouts.includes(special) ? [] : newFrames.filter(item => /Crown/.test(item.name));
		newFrames = [...borderlessSpecialPT(special, newFrames, colors, mana_cost, type_line), ...crown].concat(borderlessSpecialLayers(special == 'saga' && faceInfo.side ? 'sagaDFC' : special, colors, mana_cost, type_line, mana2Text));
	} else if (faceInfo.side || spree) {
		var face = spree ? 'spree' : (faceInfo.side == 'front' && !card.text.pt2.text.trim() ? 'frontPlain' : faceInfo.side);
		newFrames = newFrames.filter(item => /Crown|Power\/Toughness/.test(item.name)).concat(borderlessSpecialLayers(face, colors, mana_cost, type_line, ''));
	}
	if (faceInfo.side) {
		var isBack = faceInfo.side == 'back';
		// the crowns leave room for the icon
		newFrames.forEach(item => {
			var crownMatch = item.src.match(/\/m15\/crowns\/m15Crown(\w)Floating\.png$/);
			if (crownMatch && isBack) {
				item.src = '/img/frames/m15/transform/crowns/floating/backRight/' + (crownMatch[1] == 'L' ? 'L' : crownMatch[1].toLowerCase()) + '.png';
				item.bounds = {x:0, y:0, width:1, height:1};
			} else if (crownMatch) {
				item.src = '/img/frames/m15/transform/crowns/floating/' + crownMatch[1].toLowerCase().replace('c', 'a') + '.png';
			}
		});
		newFrames = [
			{name:'Transform Icon (' + (isBack ? 'Back' : 'Front') + ')', src:'/img/frames/m15/transform/icons/' + showcaseTransformIcon(faceInfo), masks:[], bounds:{x:isBack ? 1737/2010 : 0.0594, y:0.0505, width:0.0734, height:0.0524}},
			...prideFaceLayers(faceInfo, pips).top.filter(item => / Pip/.test(item.name)),
			...newFrames
		];
	}
	if (badgeInfo) {
		var modalLayers = prideFaceLayers(badgeInfo, pips);
		colorFaceBadge(modalLayers.top, colors, mana_cost, type_line);
		newFrames = [...modalLayers.top, ...modalLayers.cutout, ...newFrames];
	}
	var tokenMasks = '/img/frames/m15/borderless/token/';
	newFrames.forEach(item => {
		var frameMatch = item.src.match(/\/m15\/borderless\/m15GenericShowcaseFrame(\w+)\.png$/);
		if (frameMatch) {
			var letter = frameMatch[1];
			if (!alt && letter == 'C') {
				letter = 'A'; // Borderless has no colorless frame
			}
			if (token) {
				item.src = '/img/frames/m15/' + (alt ? 'borderless' : 'genericShowcase') + '/token/' + letter.toLowerCase() + '.png';
			} else if (!alt) {
				item.src = '/img/frames/m15/genericShowcase/m15GenericShowcaseFrame' + letter + '.png';
			}
			(item.masks || []).forEach(mask => {
				var maskMatch = mask.src.match(/\/m15\/regular\/m15Mask(Pinline|Type|Rules|Frame|Border)\.png$/);
				if (!maskMatch) {
					return;
				}
				if (maskMatch[1] == 'Pinline' && !alt) {
					mask.src = token ? '/img/frames/m15/genericShowcase/token/maskPinline.png' : '/img/frames/m15/genericShowcase/m15GenericShowcaseMaskPinline.png';
				} else if (token) {
					mask.src = tokenMasks + 'mask' + maskMatch[1] + '.png';
				}
			});
		}
		// Borderless uses the nickname power/toughness boxes
		var ptMatch = item.src.match(/\/m15\/borderless\/pt\/(\w)\.png$/);
		if (ptMatch && !alt) {
			var ptLetter = {l:'C', v:'A'}[ptMatch[1]] || ptMatch[1].toUpperCase();
			item.src = '/img/frames/m15/nickname/m15NicknamePT' + ptLetter + '.png';
			item.bounds = {x:0.7573, y:0.8848, width:0.188, height:0.0733};
		}
	});

	// Vehicle P/T text should be white
	if (card.text.pt && type_line.includes('Vehicle') && !card.text.pt.text.includes('fff')) {
		card.text.pt.text = '{fontcolor#fff}' + card.text.pt.text;
	}
	if (!alt) {
		borderlessTextColors(newFrames);
	}

	var frames = card.frames.filter(frame => frame.name.includes('Extension'));
	prideAddExtension(frames, 'regular');
	card.frames = [];
	document.querySelector('#frame-list').innerHTML = null;
	frames = [...frames, ...newFrames];
	card.frames = frames;
	card.frames.reverse();
	await card.frames.forEach(item => addFrame([], item));
	card.frames.reverse();
}


// ============================================================================
// SHOWCASE FRAMES
// ============================================================================
// Eternal Night (MID), Oil Slick (ONE), Double Feature (DBL) and Fang (VOW). Holo stamps are never added (Fang uses copies of its frames without the built-in stamp).
// Transforming cards get the transform circle and icon; Double Feature has its own transform frames.
// Oil Slick has its own frames for modal double-faced cards, Sagas and Classes.
var showcaseMarginFrames = {
	EternalNight: {pack:'EternalNight', version:'m15MID', margin:'black'},
	OilSlick: {pack:'OilSlick', version:'oilSlick', modalPack:'OilSlickModal', modalVersion:'oilSlickModal', sagaPack:'OilSlickSaga', sagaVersion:'sagaOilSlick', classPack:'OilSlickClass', classVersion:'classOilSlick', margin:'bottomBar'},
	DoubleFeature: {pack:'DoubleFeature', version:'m15DBL', transformPack:'DoubleFeatureTransform', transformVersion:'m15DoubleFeatureTransformFront', margin:'black'},
	Fang: {pack:'Fang', version:'m15Fang', margin:'black'}
};
var showcaseColorNames = {W:'White', U:'Blue', B:'Black', R:'Red', G:'Green', M:'Multicolored', A:'Artifact', L:'Land', C:'Colorless'};
var showcaseBuildCount = 0;

// The showcase frames have no planeswalker or battle layout, so such cards get the Borderless (Alt) frames.
// Returns true if the card is one of them.
function autoShowcaseBorderlessFrame(colors) {
	return /\b(planeswalker|battle)\b/i.test(autoFrameImport ? autoFrameImport.type_line : card.text.type.text) && autoBorderlessMarginFrame('Borderless', colors);
}

// Returns true when `frame` is one of these options and has been handled.
function autoShowcaseMarginFrame(frame, colors) {
	if (!(frame in showcaseMarginFrames)) {
		return false;
	}
	if (!autoShowcaseBorderlessFrame(colors)) {
		autoShowcaseMarginBuild(frame, colors);
	}
	return true;
}

// Finds out whether the card transforms, and which side it is. Imported cards are looked up in the
// import data (and remembered on the card, so it still works after saving and loading); other cards
// are recognized by their rules text.
function getTransformInfo() {
	var plain = text => (text || '').replace(/\{[^}]*\}/g, '').replace(/[‘’]/g, "'").trim().toLowerCase();
	var title = plain(card.text.title ? card.text.title.text : '');
	var faces = Array.isArray(scryfallCard) ? scryfallCard : [];
	var index = parseInt(document.querySelector('#import-index').value) || 0;
	var face = faces[index];
	if (title && face && plain(face.name) == title) {
		var info = {title:title, side:null, modal:null};
		if (face.layout == 'transform' || face.layout == 'modal_dfc') {
			// both faces of a card are listed one after the other, front first
			var sameCard = other => other && other.layout == face.layout && other.set == face.set && other.collector_number == face.collector_number && other.lang == face.lang && other.name != face.name;
			var back = sameCard(faces[index - 1]);
			var otherFace = back ? faces[index - 1] : faces[index + 1];
			if (face.layout == 'modal_dfc') {
				info.modal = back ? 'back' : 'front';
				info.flipside = sameCard(otherFace) ? getFlipsideText(otherFace.type_line, otherFace.mana_cost, otherFace.oracle_text) : null;
			} else {
				info.side = back ? 'back' : 'front';
			}
			info.reversePT = !back && sameCard(otherFace) && otherFace.power ? otherFace.power + '/' + otherFace.toughness : '';
			info.colors = face.colors || [];
			info.pips = face.color_indicator || [];
			info.effects = face.frame_effects || [];
			// a saga that transforms (both sides have this)
			var frontType = (back ? otherFace : face).type_line || '';
			info.saga = /\bsaga\b/i.test(frontType) && !/\bcreature\b/i.test(frontType);
		}
		card.transformInfo = info;
	}
	if (title && card.transformInfo && card.transformInfo.title == title) {
		return card.transformInfo;
	}
	var rules = plain(card.text.rules ? card.text.rules.text : '');
	var type = card.text.type.text.toLowerCase();
	var isBack = card.text.mana.text.trim() == '' && !type.includes('land') && !type.includes('token');
	var effects = /\b(daybound|nightbound)\b/.test(rules) ? ['sunmoondfc'] : [];
	if (/\bnightbound\b/.test(rules)) {
		return {side:'back', effects:effects};
	} else if (/\b(transform(s|ed)?|daybound|disturb)\b/.test(rules) || /\bcraft with\b/.test(rules)) {
		return {side:isBack ? 'back' : 'front', effects:effects};
	}
	return {side:null};
}

// The bar for a modal card's other face has the colors of the mana cost or mana ability it shows
function getFlipsideColor() {
	var symbols = (card.text.flipSideReminder.text.match(/\{[^}]*\}/g) || []).join('').toUpperCase();
	var flipColors = ['W', 'U', 'B', 'R', 'G'].filter(color => new RegExp('[{/]' + color + '[/}]|\\{[WUBRG]?' + color + '[WUBRGP]?\\}').test(symbols));
	return flipColors.length > 1 ? 'M' : (flipColors[0] || (/land/i.test(card.text.flipsideType.text) ? 'L' : 'A'));
}

// [front icon, back icon] for the kinds of transforming cards
function showcaseTransformIcon(info) {
	var icons = {sunmoondfc:['sun.svg', 'moon.svg'], compasslanddfc:['compass.svg', 'land.svg'], originpwdfc:['spark.svg', 'planeswalker.svg'], mooneldrazidfc:['fullmoon.svg', 'emrakul.svg'], fandfc:['fanClosed.svg', 'fanOpen.svg']};
	var effect = (info.effects || []).find(item => item in icons);
	return (effect ? icons[effect] : ['default.png', 'downArrow.png'])[info.side == 'back' ? 1 : 0];
}

// Makes room for the transform circle in the title bar and adds the reverse P/T (or undoes both).
// Double Feature's transform layout already has them.
function showcaseTransformText(info, ownLayout, pack) {
	var key = ownLayout ? 'reminder' : 'pt2';
	if (info.special) {
		// no room for the reverse P/T: the type line is there
		if (info.side && card.text.title.x != 0.16) {
			card.showcaseTitle = {x:card.text.title.x, width:card.text.title.width};
			card.text.title.x = 0.16;
			card.text.title.width = 0.7547;
		} else if (!info.side && card.text.title.x == 0.16 && card.showcaseTitle) {
			Object.assign(card.text.title, card.showcaseTitle);
		}
	} else if (!ownLayout) {
		if (info.side && !card.text.pt2) {
			card.showcaseTitle = {x:card.text.title.x, width:card.text.title.width};
			card.text.title.x = 0.16;
			card.text.title.width = 0.7547;
			savedTextContents.pt2 = '';
			var reversePT = {name:'Reverse PT', text:'', x:0.086, y:0.842, width:0.838, height:0.0362, size:0.0291, oneLine:true, color:pack == 'Fang' ? '#666' : '#aaa', align:'right', font:'belerenbsc'};
			if (pack == 'OilSlick') {
				reversePT.outlineWidth = 0.006; // like the other Oil Slick texts
			}
			loadTextOptions({pt2:reversePT}, false);
		} else if (!info.side && card.text.pt2) {
			if (card.showcaseTitle) {
				Object.assign(card.text.title, card.showcaseTitle);
			}
			var textOptions = Object.assign({}, card.text);
			delete textOptions.pt2;
			loadTextOptions(textOptions);
		}
	}
	if (card.text[key]) {
		// anything that is no short P/T is left over from another layout (such as a saga's reminder text)
		if (info.side == 'back' || card.text[key].text.length > 20) {
			card.text[key].text = '';
		}
		if (info.side == 'front' && info.reversePT && !card.text[key].text) {
			card.text[key].text = info.reversePT;
		}
	}
}

// Splits a Class card's rules text into its levels. Like for sagas, each rules text is only converted
// once, so switching layouts back and forth keeps edits made to the levels.
var showcaseClassConvertedRules = '';
function showcaseClassFromRules(rulesText, imported) {
	if (!rulesText || !imported && rulesText == showcaseClassConvertedRules) {
		return;
	}
	var levels = parseClassAbilities(rulesText.replace(/\{\/?i\}/g, '').trim()).slice(0, 4);
	if (levels.length == 0) {
		return;
	}
	showcaseClassConvertedRules = rulesText;
	for (var i = 0; i < 4; i ++) {
		card.text['level' + i + 'c'].text = levels[i] ? levels[i].ability.replace('(', '{i}(').replace(')', '){/i}') : '';
		if (i > 0) {
			card.text['level' + i + 'a'].text = levels[i] ? levels[i].cost : '';
			card.text['level' + i + 'b'].text = levels[i] ? 'Level ' + (i + 1) : '';
		}
	}
}

async function autoShowcaseMarginBuild(frame, colors) {
	var build = ++ showcaseBuildCount;
	var config = showcaseMarginFrames[frame];
	var info = getTransformInfo();
	if (config.modalPack && !('modal' in info) && card.version == config.modalVersion) {
		// not imported, but the modal layout was loaded by hand: keep it, and the side that was used
		info = {side:null, modal:card.frames.some(item => item.name.includes('(Back)')) ? 'back' : 'front'};
	}
	var modal = Boolean(info.modal && config.modalPack);
	var ownTransform = Boolean(info.side && config.transformPack);
	var pack = modal ? config.modalPack : (ownTransform ? config.transformPack : config.pack);
	var version = modal ? config.modalVersion : (ownTransform ? config.transformVersion : config.version);
	// Sagas and Classes (a layout loaded by hand is kept while there is no type yet);
	// saga creatures have a P/T box and rules text, so they keep the normal frame
	var typeLine = card.text.type.text;
	var special = null;
	if (config.sagaPack && !modal && !/\bcreature\b/i.test(typeLine)) {
		if (/\bsaga\b/i.test(typeLine) || !typeLine.trim() && card.version == config.sagaVersion) {
			special = 'saga';
		} else if (/\bclass\b/i.test(typeLine) || !typeLine.trim() && card.version == config.classVersion) {
			special = 'class';
		}
	}
	if (special) {
		pack = config[special + 'Pack'];
		version = config[special + 'Version'];
	}
	info = Object.assign({}, info, {special:special});
	var importedFace = autoFrameImport;
	var previousText = card.text;
	var previousRules = card.text.rules ? card.text.rules.text : '';
	var changedVersion = card.version != version;
	var editedText = Object.keys(card.text)[selectedTextIndex];
	var layout = () => card.version + Object.keys(card.text).join();
	var previousLayout = layout();
	// a card that already has the layout keeps it (and its art position)
	if (card.version != version) {
		await loadPrideFrameVersion(pack);
		delete card.showcasePipType; // the type text is back at its normal position
		if (special == 'saga') {
			prideSagaFromRules(previousRules, importedFace);
		} else if (special == 'class') {
			showcaseClassFromRules(previousRules, importedFace);
		}
		if (await prideImportAgain(importedFace, previousText)) {
			return;
		}
	} else if (autoFramePack != pack) {
		await loadPrideFrameVersion(pack, false);
	}
	await applyAutoMargin();
	if (build != showcaseBuildCount || document.querySelector('#autoFrame').value != frame) {
		return; // a newer update has taken over
	}
	// the margin resized the canvas the chapters or levels are drawn on
	if (special == 'saga') {
		sagaEdited();
	} else if (special == 'class') {
		classEdited();
	}
	showcaseTransformText(info, ownTransform, config.pack);
	if (modal && info.flipside && (changedVersion || !card.text.flipsideType.text && !card.text.flipSideReminder.text)) {
		card.text.flipsideType.text = info.flipside.type;
		card.text.flipSideReminder.text = info.flipside.reminder;
	}

	// back sides have no mana cost: use the colors from the import
	if (!card.frameColors && colors.length == 0 && info.side == 'back' && info.colors) {
		colors = info.colors;
	}
	// a color indicator needs room in front of the type text
	var pips = info.side == 'back' ? (info.pips || []).slice(0, 3) : [];
	if (pips.length > 0 && !card.showcasePipType) {
		card.showcasePipType = {x:card.text.type.x, width:card.text.type.width};
		card.text.type.x = 270/2010;
		card.text.type.width = 1569/2010;
	} else if (pips.length == 0 && card.showcasePipType) {
		if (Math.abs(card.text.type.x - 270/2010) < 0.0001) {
			Object.assign(card.text.type, card.showcasePipType);
		}
		delete card.showcasePipType;
	}
	// keep editing the same text box when the list of text boxes was rebuilt
	if (previousLayout != layout() && Object.keys(card.text).includes(editedText)) {
		document.querySelector('#text-options').children[Object.keys(card.text).indexOf(editedText)].click();
	}

	var frames = card.frames.filter(item => item.name.includes('Extension'));
	prideAddExtension(frames, config.margin);
	var layers = showcaseMarginLayers(config.pack, colors, info, pips);
	// Oil Slick's extension has a bottom bar that would cover part of the P/T box, so it goes below the frame
	frames = config.margin == 'bottomBar' ? [...layers, ...frames] : [...frames, ...layers];
	card.frames = [];
	document.querySelector('#frame-list').innerHTML = null;
	card.frames = frames;
	card.frames.reverse();
	await card.frames.forEach(item => addFrame([], item));
	card.frames.reverse();
	drawTextBuffer();
	drawFrames();
}

// Builds the frame layers, top layer first
function showcaseMarginLayers(pack, colors, info, pips) {
	var type = card.text.type.text;
	var land = type.includes('Land');
	var power = card.text.pt ? card.text.pt.text : '';
	var properties = cardFrameProperties(colors, card.text.mana.text, type, power);
	var multicolor = colors.length > 1;
	var left = properties.pinline[0];
	var right = colors.length == 2 && properties.pinlineRight ? properties.pinlineRight[0] : null;
	var letter = multicolor ? 'M' : (colors.length == 1 ? left : (land ? 'L' : (type.includes('Artifact') ? 'A' : 'C')));
	var legendary = type.includes('Legendary');
	var rightHalf = {src:'/img/frames/maskRightHalf.png', name:'Right Half'};
	var layers = [];
	var add = (color, part, src, masks, bounds) => {
		var layer = {name:(color ? showcaseColorNames[color] + ' ' : '') + part, src:src, masks:masks || []};
		if (bounds) {
			layer.bounds = Object.assign({}, bounds);
		}
		layers.push(layer);
		return layer;
	};

	// color indicator
	var pipFolder = '/img/frames/m15/ciPips/';
	var pipMasks = [[], [null], [null, {src:pipFolder + 'secondHalf.svg', name:'Second Half'}], [null, {src:pipFolder + 'secondThird.svg', name:'Second Third'}, {src:pipFolder + 'thirdThird.svg', name:'Third Third'}]][pips.length];
	var pipOffset = info.special ? 593/2100 : 0; // the type line of Sagas and Classes is lower
	for (var i = pips.length - 1; i >= 0; i --) {
		var pip = add(pips[i], 'Pip', pipFolder + pips[i].toLowerCase() + '.svg', pipMasks[i] ? [pipMasks[i]] : [], pipOffset ? {x:0, y:pipOffset, width:1, height:1} : null);
		if (pipOffset) {
			pip.ogBounds = {x:0, y:0, width:1, height:1}; // moves the masks along
		}
	}
	if (pips.length > 0) {
		add('', 'Color Identity Pip Base', pipFolder + 'base.png', [], {x:0.0767, y:0.5748 + pipOffset, width:0.0467, height:0.0334});
	}
	// transform icon (Double Feature's transform frames already have the circle)
	if (info.side) {
		var iconFolder = '/img/frames/m15/transform/icons/';
		add('', 'Transform Icon', iconFolder + showcaseTransformIcon(info), [], {x:0.0594, y:0.0505, width:0.0734, height:0.0524});
		if (pack != 'DoubleFeature') {
			add('', 'Transform Circle', iconFolder + (pack == 'Fang' ? 'circleGold.png' : 'circle.png'), [], {x:0.0961 - 86/2010, y:0.0767 - 86/2814, width:172/2010, height:172/2814});
		}
	}

	if (pack == 'EternalNight') {
		var midFolder = '/img/frames/m15/mid/';
		var accent = color => color == 'C' ? 'A' : color;
		if (power) {
			add(accent(letter), 'Power/Toughness', midFolder + accent(letter).toLowerCase() + 'pt.png', [], {x:0.7573, y:0.8848, width:0.188, height:0.0733});
		}
		var base = land ? 'L' : (type.includes('Artifact') ? 'A' : accent(letter));
		if (legendary) {
			var crownSrc = color => color == 'B' ? midFolder + 'bCrown.png' : '/img/frames/m15/crowns/m15Crown' + color + '.png';
			var crownBounds = {x:0.0274, y:0.0191, width:0.9454, height:0.1667};
			if (right) {
				add(right, 'Legend Crown', crownSrc(right), [rightHalf], crownBounds);
			}
			add(left, 'Legend Crown', crownSrc(left), [], crownBounds);
			add('', 'Legend Crown Border Cover', '/img/black.png', [], {x:0.0394, y:0.0277, width:0.9214, height:0.0177});
		}
		var midPinline = {src:'/img/frames/m15/regular/m15MaskPinline.png', name:'Pinline'};
		if (right) {
			add(right, 'Frame', midFolder + right.toLowerCase() + '.png', [Object.assign({}, midPinline), rightHalf]);
		}
		if (left != base) {
			add(left, 'Frame', midFolder + left.toLowerCase() + '.png', [Object.assign({}, midPinline)]);
		}
		add(base, 'Frame', midFolder + base.toLowerCase() + '.png');
	} else if (pack == 'OilSlick') {
		var oilFolder = '/img/frames/m15/oilslick/';
		// modal double-faced cards have a front or back icon in the title bar, and a bar for the other face
		var oilSide = info.modal ? (info.modal == 'back' ? 'Back' : 'Front') : '';
		var oilLabel = oilSide ? ' (' + oilSide + ')' : '';
		var oilFrame = color => info.special ? oilFolder + info.special + '/' + color.toLowerCase() + '.png' : oilSide ? oilFolder + 'modal/' + color.toLowerCase() + oilSide + '.png' : oilFolder + 'm15OilSlickFrame' + color + '.png';
		var oilCrownSrc = color => oilFolder + (oilSide ? 'modal/' : '') + color.toLowerCase() + 'Crown' + oilSide + '.png';
		var oilPinline = oilFolder + (info.special ? info.special + '/maskPinline.png' : oilSide ? 'modal/maskPinline.png' : 'm15OilSlickMaskPinline.png');
		var oilCrownPinline = oilFolder + (oilSide ? 'modal/maskCrownPinline.png' : 'm15OilSlickCrownMaskPinline.png');
		var neutral = letter == 'L' ? 'C' : letter; // P/T box and crown have a colorless version instead of a land one
		if (power) {
			var oilPTBounds = {x:0.7573, y:0.8848, width:0.188, height:0.0733};
			add(neutral, 'Power/Toughness', oilFolder + neutral.toLowerCase() + 'pt.png', [], oilPTBounds);
			add('', 'Power/Toughness Cutout', oilFolder + 'ptcutout.png', [], oilPTBounds).erase = true;
		}
		if (legendary) {
			if (right) {
				add(right, 'Legendary Crown' + oilLabel, oilCrownSrc(right), [{src:oilCrownPinline, name:'Pinline'}, rightHalf]);
			}
			var oilCrown = right ? left : neutral;
			add(oilCrown, 'Legendary Crown' + oilLabel, oilCrownSrc(oilCrown));
			add('', 'Legendary Crown Cutout', oilFolder + 'crownCutout.png').erase = true;
		}
		if (oilSide && card.text.flipSideReminder) {
			var flipColor = getFlipsideColor();
			add(flipColor, 'Frame' + oilLabel, oilFrame(flipColor), [{src:oilFolder + 'modal/maskFlipside.png', name:'Flipside'}]);
		}
		if (right) {
			add(right, 'Frame' + oilLabel, oilFrame(right), [{src:oilPinline, name:'Pinline'}, rightHalf]);
		}
		var oilBase = right ? left : (letter == 'C' ? 'L' : letter);
		add(oilBase, 'Frame' + oilLabel, oilFrame(oilBase));
	} else if (pack == 'DoubleFeature') {
		var dblFolder = '/img/frames/doubleFeature/';
		var dblLetter = letter == 'C' ? 'A' : letter;
		if (power) {
			add(dblLetter, 'Power/Toughness', dblFolder + 'pt/' + dblLetter.toLowerCase() + '.png', [], {x:1555/2010, y:2492/2814, width:353/2010, height:179/2814});
		}
		if (legendary) {
			add(dblLetter, 'Legend Crown', dblFolder + (info.side ? 'transform/' : '') + 'crowns/' + dblLetter.toLowerCase() + '.png', [], {x:0, y:0, width:1, height:341/2814});
		}
		if (info.side) {
			var transformLetter = land ? 'L' : dblLetter;
			add(transformLetter, 'Frame', dblFolder + 'transform/' + transformLetter.toLowerCase() + '.png');
		} else if (land && letter != 'L') {
			if (right) {
				add(right, 'Land Frame', dblFolder + right.toLowerCase() + 'l.png', [{src:'/img/frames/m15/regular/m15MaskPinline.png', name:'Pinline'}, rightHalf]);
			}
			var dblLand = right ? left : letter;
			add(dblLand, 'Land Frame', dblFolder + dblLand.toLowerCase() + 'l.png');
		} else {
			add(dblLetter, 'Frame', dblFolder + dblLetter.toLowerCase() + '.png');
		}
	} else {
		var fangFolder = '/img/frames/m15/fang/';
		var fangLetter = letter == 'C' ? 'A' : letter;
		if (power) {
			add(fangLetter, 'Power/Toughness', fangFolder + 'pt/' + fangLetter.toLowerCase() + '.png', [], {x:0.76, y:0.8762, width:0.204, height:0.0781});
		}
		if (legendary) {
			add(fangLetter, 'Legend Crown', fangFolder + 'crown/' + fangLetter.toLowerCase() + '.png', [], {x:0.0814, y:0.0191, width:0.838, height:0.021});
		}
		add(fangLetter, 'Frame', fangFolder + 'noStamp/' + fangLetter.toLowerCase() + '.png');
	}
	return layers;
}


// ============================================================================
// SAMURAI (NEO) + 1/8TH INCH MARGIN
// ============================================================================
// Kamigawa's Samurai showcase frame. Sagas, planeswalkers, battles, adventures,
// prepare spells and station cards have layouts of their own; transforming and modal cards get a badge in
// the title bar (modal ones also the bar for the other face), and Spree cards the plus.
var neoSamuraiPacks = {normal:['NeoSamurai', 'neoSamurai'], saga:['NeoSamuraiSaga', 'sagaNeoSamurai'], planeswalker:['NeoSamuraiPlaneswalker', 'planeswalkerNeoSamurai'], battle:['NeoSamuraiBattle', 'battleNeoSamurai'], adventure:['NeoSamuraiAdventure', 'adventureNeoSamurai'], prepare:['NeoSamuraiPrepare', 'prepareNeoSamurai'], station:['NeoSamuraiStation', 'stationNeoSamurai']};
var neoSamuraiBuildCount = 0;

// Returns true when `frame` is this option and has been handled.
function autoNeoSamuraiFrame(frame, colors) {
	if (frame != 'NeoSamurai') {
		return false;
	}
	// the layout from before may have shown another face than the one that was imported
	var type = autoFrameImport ? autoFrameImport.type_line : card.text.type.text;
	var kind = /\bplaneswalker\b/i.test(type) ? 'planeswalker' : (/\bbattle\b/i.test(type) ? 'battle' : getBorderlessSpecial(type) || 'normal');
	autoNeoSamuraiBuild(frame, kind, colors);
	return true;
}

async function autoNeoSamuraiBuild(frame, kind, colors) {
	var build = ++ neoSamuraiBuildCount;
	var info = getPrideFaceInfo();
	var [pack, version] = neoSamuraiPacks[kind];
	var importedFace = autoFrameImport;
	var face = getBorderlessImportedFace();
	var previousText = card.text;
	var previousRules = card.text.rules ? card.text.rules.text : '';
	if (card.version != version) {
		await loadPrideFrameVersion(pack);
		if (kind == 'planeswalker') {
			// the first planeswalker after opening the page: its script draws once an image has loaded
			for (var i = 0; i < 40 && !document.querySelector('#planeswalker-height-0').value; i ++) {
				await new Promise(resolve => setTimeout(resolve, 50));
			}
		}
		// an import only fills in the text boxes there are, so it is repeated for the new ones (and also when
		// a card that was imported earlier has its abilities or defense in boxes that did not exist before)
		var missing = kind == 'planeswalker' && !('loyalty' in previousText) || kind == 'battle' && !('defense' in previousText);
		if (importedFace || missing && face) {
			if (!importedFace || importedFace == scryfallCard[document.querySelector('#import-index').value]) {
				changeCardIndex();
			}
			return; // it also starts a new auto frame
		}
		if (kind == 'saga') {
			prideSagaFromRules(previousRules, null);
		} else if (kind == 'planeswalker') {
			fitPlaneswalkerAbilities(0.257);
		} else if (kind == 'adventure' || kind == 'prepare') {
			borderlessSpellText(face, null);
		} else if (kind == 'station' && previousRules != stationConvertedRules && fillStationText(previousRules)) {
			stationConvertedRules = savedTextContents.rules;
		}
	} else if (autoFramePack != pack) {
		await loadPrideFrameVersion(pack, false);
	}
	await applyAutoMargin();
	if (build != neoSamuraiBuildCount || document.querySelector('#autoFrame').value != frame) {
		return; // a newer update has taken over
	}
	// back sides have no mana cost: use the colors from the import
	if (!card.frameColors && colors.length == 0 && info.side == 'back' && info.colors) {
		colors = info.colors;
	}
	var spree = kind == 'normal' && isBorderlessSpree();
	var pips = [];
	if (kind == 'battle') {
		borderlessFaceText(null);
		if (info.reversePT && !card.text.pt2.text) {
			card.text.pt2.text = info.reversePT;
		}
	} else {
		prideFaceText(info);
		pips = prideFacePips(info);
		card.text.mana.width = spree ? 0.8900 : 0.9292; // the plus is at the end of the title bar
	}
	if (kind == 'saga') {
		neoSamuraiSagaText(info);
		sagaEdited(); // the margin resized the canvas the chapters are drawn on
	} else if (kind == 'planeswalker') {
		planeswalkerEdited();
	} else if (kind == 'station') {
		updateStationAuto(colors);
	}

	var frames = card.frames.filter(item => item.name.includes('Extension'));
	prideAddExtension(frames, kind == 'battle' ? 'blackLandscape' : 'black');
	card.frames = [];
	document.querySelector('#frame-list').innerHTML = null;
	card.frames = [...frames, ...neoSamuraiLayers(kind, colors, info, pips, spree)];
	card.frames.reverse();
	await card.frames.forEach(item => addFrame([], item));
	card.frames.reverse();
	drawTextBuffer();
	drawFrames();
}

// The 1/8th inch margin for a landscape card (resetCardIrregularities also undoes the rotation)
async function neoSamuraiLandscapeMargin() {
	if (card.margins) {
		return;
	}
	// the rotated collector info is drawn with the margin included, and enlarged with it
	var zoom = card.bottomInfoZoom || 1;
	var marginX = 2814 / 35;
	var marginY = 2010 * 0.044;
	var info = {bottomInfoTranslate:{x:card.bottomInfoTranslate.x + marginY - marginX * zoom, y:card.bottomInfoTranslate.y - marginX - marginY * zoom}, bottomInfoRotate:card.bottomInfoRotate, bottomInfoZoom:zoom};
	var masks = replacementMasks;
	await resetCardIrregularities({canvas:[2814, 2010, 1/35, 0.044], resetOthers:false});
	replacementMasks = masks;
	Object.assign(card, info, {margins:true, landscape:true});
	if (card.version == 'battleBorderless') {
		card.artBounds = {x:150/2100, y:-0.044, width:1950/2100 + 1/35, height:1.088}; // the margin has art, too
	}
	rotatePreview();
	if (!artCoversBounds()) {
		autoFitArt();
	}
	drawTextBuffer();
	drawFrames();
	bottomInfoEdited();
	watermarkEdited();
	drawNewGuidelines();
}

// The small P/T of a transforming Saga's other side, below the last chapter
function neoSamuraiSagaText(info) {
	var wanted = info.side == 'front';
	if (wanted != Boolean(card.text.pt2)) {
		var editedText = Object.keys(card.text)[selectedTextIndex];
		var textOptions = Object.assign({}, card.text);
		if (wanted) {
			textOptions.pt2 = {name:'Reverse PT', text:'', x:0.1334, y:0.7960, width:0.35, height:0.0362, size:0.0291, oneLine:true, color:'#aaa', align:'right', font:'belerenbsc'};
			savedTextContents.pt2 = info.texts.pt2;
		} else {
			delete textOptions.pt2;
		}
		loadTextOptions(textOptions);
		var editedIndex = Object.keys(card.text).indexOf(editedText);
		if (editedIndex > 0) {
			document.querySelector('#text-options').children[editedIndex].click();
		}
	}
	if (!wanted) {
		return;
	}
	if (info.reversePT && !card.text.pt2.text) {
		card.text.pt2.text = info.reversePT;
	}
	// the chapters end above it
	var inputs = [0, 1, 2, 3].map(i => document.querySelector('#saga-height-' + i));
	var total = inputs.reduce((sum, input) => sum + (parseInt(input.value) || 0), 0);
	var available = Math.floor((0.7960 - card.text.ability0.y) * card.height);
	if (card.text.pt2.text.trim() && total > available) {
		inputs.forEach(input => input.value = Math.floor((parseInt(input.value) || 0) * available / total));
	}
}

// Builds the frame layers, top layer first
function neoSamuraiLayers(kind, colors, info, pips, spree) {
	var type = card.text.type.text;
	var folder = '/img/frames/neo/samurai/';
	var unique = [...new Set(colors)];
	var color = unique.length > 1 ? 'M' : unique[0] || null;
	// artifacts and lands have title and type bars of their own, and the rules text in the card's color
	var material = /\bland\b/i.test(type) ? 'L' : (/\bartifact\b/i.test(type) ? 'A' : null);
	var letter = color || material || 'C';
	var layers = [];
	var add = (name, src, bounds, masks) => {
		var layer = {name:name, src:src, masks:masks || []};
		if (bounds) {
			layer.bounds = bounds;
		}
		layers.push(layer);
	};
	var file = (part, item) => folder + part + item.toLowerCase() + '.png';

	// double-faced cards
	if (info.side || info.modal) {
		var side = info.modal ? info.modal : info.side;
		var label = side == 'back' ? 'Back' : 'Front';
		// (the title bar is in another place on battles)
		var place = kind == 'battle' ? (x, y, width, height) => ({x:(x + 128)/2100, y:(y - 36)/1500, width:width/2100, height:height/1500}) : (x, y, width, height) => ({x:x/1500, y:y/2100, width:width/1500, height:height/2100});
		if (info.modal) {
			add('Modal Badge (' + label + ')', '/img/frames/m15/prideDFC/modal' + label + 'White.png', place(30, 108, 200, 170));
			if (card.text.flipSideReminder) {
				var flipColor = getFlipsideColor();
				add(showcaseColorNames[flipColor] + ' Flipside Bar', file('flipside/', flipColor), place(35, 1856, 680, 110));
			}
		} else {
			add('Transform Icon (' + label + ')', '/img/frames/m15/transform/icons/' + showcaseTransformIcon(info), place(89, 138, 110, 110));
			add('Transform Badge', '/img/frames/m15/prideDFC/transformWhite.png', place(30, 108, 200, 170));
		}
	}
	if (kind != 'battle') {
		layers.push(...prideFaceLayers(info, pips).top.filter(item => / Pip/.test(item.name)));
	}
	if (spree) {
		add('Spree', folder + 'spree.png', {x:1344/1500, y:116/2100, width:130/1500, height:130/2100});
	}
	if (kind == 'planeswalker') {
		add('Loyalty', folder + 'loyalty.png', {x:1180/1500, y:1850/2100, width:280/1500, height:220/2100});
	} else if (kind == 'battle') {
		add('Defense', folder + 'defense.png', {x:0.8955, y:0.8657, width:0.0785, height:0.1119});
	} else if (kind != 'station' && card.text.pt && card.text.pt.text) { // (the station layout draws its P/T box itself)
		add(showcaseColorNames[letter] + ' Power/Toughness', file('pt/', letter), {x:0.7634, y:0.8858, width:0.1954, height:0.0677});
	}
	if (/\blegendary\b/i.test(type) && kind != 'battle') {
		add(showcaseColorNames[letter] + ' Legend Crown', file('crown/', letter), {x:0.0294, y:0.0162, width:0.942, height:0.0753});
	}
	if (kind == 'adventure' || kind == 'prepare') {
		// the spell has the color of its own mana cost
		var spellMana = card.text.mana2.text.toUpperCase();
		var spellColors = ['W', 'U', 'B', 'R', 'G'].filter(item => spellMana.includes(item));
		var spell = spellColors.length > 1 ? 'M' : spellColors[0] || (spellMana ? 'C' : letter);
		add(showcaseColorNames[spell] + (kind == 'adventure' ? ' Adventure Page' : ' Prepare Spell'), file(kind + '/', spell), {x:100/1500, y:1300/2100, width:1300/1500, height:590/2100});
	}
	var own = kind == 'saga' || kind == 'battle' ? kind + '/' : '';
	if (material == 'A' && !own) {
		add('Artifact Overlay', folder + 'a.png');
		add(showcaseColorNames[color || 'C'] + ' Frame', file('', color || 'C'));
	} else {
		if (material && color) {
			add(showcaseColorNames[color] + ' Frame', file(own, color), null, [{src:folder + own + 'maskRules.png', name:'Rules & Accents'}]);
		}
		add(showcaseColorNames[material || letter] + ' Frame', file(own, material || letter));
	}
	return layers;
}
