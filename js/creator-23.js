//URL Params
var params = new URLSearchParams(window.location.search);
const debugging = params.get('debug') != null;
if (debugging) {
	alert('debugging - 4.0');
	document.querySelectorAll('.debugging').forEach(element => element.classList.remove('hidden'));
}

//To save the server from being overloaded? Maybe?
function fixUri(input) {
	/* --- DISABLED FOR LOCAL VERSION --
	var prefix = 'https://card-conjurer.storage.googleapis.com';//'https://raw.githubusercontent.com/ImKyle4815/cardconjurer/remake';
	if (input.includes(prefix) || input.includes('http') || input.includes('data:image') || window.location.href.includes('localhost')) {
		return input;
	} else {
		return prefix + input; //input.replace('/img/frames', prefix + '/img/frames');
	} */
	return input;
}
function setImageUrl(image, source) {
	image.crossOrigin = 'anonymous';
	image.src = fixUri(source);
}

const baseWidth = 1500;
const baseHeight = 2100;
const highResScale = 1.34;
// function getStandardWidth() {
// 	var value = baseWidth;
// 	if (localStorage.getItem('high-res') == 'true') {
// 		value *= highResScale;
// 	}
// 	return value;
// }
// function getStandardHeight() {
// 	var value = baseHeight;
// 	if (localStorage.getItem('high-res') == 'true') {
// 		value *= highResScale;
// 	}
// 	return value;
// }
function getStandardWidth() {
	return 2010;
}
function getStandardHeight() {
	return 2814;
}

// Trackers for bulk download
window.ImageLoadTracker = {
    promises: [],
    isTracking: false,

    // Call this to start a new tracking session.
    start: function() {
        this.promises = [];
        this.isTracking = true;
    },

    // Call this to end the session.
    stop: function() {
        this.isTracking = false;
        this.promises = [];
    },

    /**
     * Creates a promise that resolves when the image from 'src' is loaded.
     * Adds this promise to the tracking array.
     * @param {string} src - The source URL of the image to load.
     */
    track: function(src) {
        // Only track if a session is active and the src is valid.
        if (!this.isTracking || !src || src.includes('blank.png')) {
            return;
        }

        const promise = new Promise((resolve) => {
            const img = new Image();
            img.crossOrigin = 'anonymous';
            // Resolve the promise on load.
            img.onload = () => resolve(img);
            // Also resolve on error to prevent Promise.all from failing on a single broken image.
            // The app's own error handlers will manage displaying a blank image.
            img.onerror = () => {
                console.warn(`Could not load tracked image: ${src}`);
                resolve(null); 
            };
            img.src = src;
        });
        this.promises.push(promise);
    },

    /**
     * Returns a single promise that resolves when all tracked images have finished loading.
     */
    waitForAll: function() {
        return Promise.all(this.promises);
    }
};
window.FontLoadTracker = {
    fonts: new Set(),
    isTracking: false,

    // Call this to start a new font tracking session.
    start: function() {
        this.fonts.clear();
        this.isTracking = true;
    },

    // Call this to end the session.
    stop: function() {
        this.isTracking = false;
        this.fonts.clear();
    },

    /**
     * Adds a font family to the set of required fonts for the current card.
     * @param {string} fontFamily - The name of the font family to track (e.g., 'belerenbsc').
     */
    track: function(fontFamily) {
        if (this.isTracking && fontFamily) {
            this.fonts.add(fontFamily);
        }
    },

    /**
     * Uses the document.fonts API to wait for all tracked fonts to be loaded and ready.
     * @returns {Promise} A promise that resolves when all fonts in the set are available.
     */
    waitForAll: function() {
        if (this.fonts.size === 0) {
            return Promise.resolve(); // No fonts to wait for.
        }

        const fontPromises = [];
        // The document.fonts.load() method checks if a font is ready for use.
        // It requires a size (e.g., '12px'), but the family name is the crucial part.
        for (const font of this.fonts) {
            fontPromises.push(document.fonts.load(`12px ${font}`));
        }

        console.log('Waiting for fonts to load:', Array.from(this.fonts));
        return Promise.all(fontPromises);
    }
};

//card object
var card = {width:getStandardWidth(), height:getStandardHeight(), marginX:0, marginY:0, frames:[], artSource:fixUri('/img/blank.png'), artX:0, artY:0, artZoom:1, artRotate:0, setSymbolSource:fixUri('/img/blank.png'), setSymbolX:0, setSymbolY:0, setSymbolZoom:1, watermarkSource:fixUri('/img/blank.png'), watermarkX:0, watermarkY:0, watermarkZoom:1, watermarkLeft:'none', watermarkRight:'none', watermarkOpacity:0.4, version:'', manaSymbols:[]};
window.cardDrawingPromiseResolver = null;
//core images/masks
const black = new Image(); black.crossOrigin = 'anonymous'; black.src = fixUri('/img/black.png');
const blank = new Image(); blank.crossOrigin = 'anonymous'; blank.src = fixUri('/img/blank.png');
const right = new Image(); right.crossOrigin = 'anonymous'; right.src = fixUri('/img/frames/maskRightHalf.png');
const middle = new Image(); middle.crossOrigin = 'anonymous'; middle.src = fixUri('/img/frames/maskMiddleThird.png');
const corner = new Image(); corner.crossOrigin = 'anonymous'; corner.src = fixUri('/img/frames/cornerCutout.png');
const serial = new Image(); serial.crossOrigin = 'anonymous'; serial.src = fixUri('/img/frames/serial.png');
//art
art = new Image(); art.crossOrigin = 'anonymous'; art.src = blank.src;
art.onerror = function() {if (!this.src.includes('/img/blank.png')) {this.src = fixUri('/img/blank.png');}}
art.onload = artEdited;
//set symbol
setSymbol = new Image(); setSymbol.crossOrigin = 'anonymous'; setSymbol.src = blank.src;
setSymbol.onerror = function() {
	if (this.src.includes('gatherer.wizards.com')) {
		notify('<a target="_blank" href="http' + this.src.split('http')[2] + '">Loading the set symbol from Gatherer failed. Please check this link to see if it exists. If it does, it may be necessary to manually download and upload the image.</a>', 5);
	}
	if (!this.src.includes('/img/blank.png')) {this.src = fixUri('/img/blank.png');}
}
setSymbol.onload = setSymbolEdited;
//watermark
watermark = new Image(); watermark.crossOrigin = 'anonymous'; watermark.src = blank.src;
watermark.onerror = function() {if (!this.src.includes('/img/blank.png')) {this.src = fixUri('/img/blank.png');}}
watermark.onload = watermarkEdited;
//preview canvas
var previewCanvas = document.querySelector('#previewCanvas');
var previewContext = previewCanvas.getContext('2d');
var canvasList = [];
//frame/mask picker stuff
var availableFrames = [];
var selectedFrame = null;
var selectedFrameIndex = 0;
var selectedMaskIndex = 0;
var selectedTextIndex = 0;
var replacementMasks = {};
var customCount = 0;
var lastFrameClick = null;
var lastMaskClick = null;
//for imports
var scryfallArt;
var scryfallCard;
//for text
var drawTextBetweenFrames = false;
var redrawFrames = false;
var savedTextXPosition = 0;
var savedTextXPosition2 = 0;
var savedRollYPosition = null;
var savedFont = null;
var savedTextContents = {};
//for misc
var date = new Date();
card.infoYear = date.getFullYear();
document.querySelector("#info-year").value = card.infoYear;
//to avoid rerunning special scripts (planeswalker, saga, etc...)

var loadedVersions = [];
//Card Object managament
async function resetCardIrregularities({canvas = [getStandardWidth(), getStandardHeight(), 0, 0], resetOthers = true} = {}) {
	//misc details
	card.margins = false;
	delete card.autoMarginUndo;
	card.bottomInfoTranslate = {x:0, y:0};
	card.bottomInfoRotate = 0;
	card.bottomInfoZoom = 1;
	card.bottomInfoColor = 'white';
	replacementMasks = {};
	//rotation
	if (card.landscape) {
		// previewContext.scale(card.width/card.height, card.height/card.width);
		// previewContext.rotate(Math.PI / 2);
		// previewContext.translate(0, -card.width / 2);
		previewContext.setTransform(1, 0, 0, 1, 0, 0);
		card.landscape = false;
	}
	//card size
	card.width = canvas[0];
	card.height = canvas[1];
	card.marginX = canvas[2];
	card.marginY = canvas[3];
	//canvases
	canvasList.forEach(name => {
		if (window[name + 'Canvas'].width != card.width * (1 + card.marginX) || window[name + 'Canvas'].height != card.height * (1 + card.marginY)) {
			sizeCanvas(name);
		}
	});
	if (resetOthers) {
		setBottomInfoStyle();
		delete card.artTurn;
		//onload
		card.onload = null;

		card.hideBottomInfoBorder = false;
		card.showsFlavorBar = true;
	}
}
//Landscape cards are shown on their side in the preview
function rotatePreview() {
	previewContext.setTransform(1, 0, 0, 1, 0, 0);
	if (card.landscape) {
		previewContext.translate(0, previewCanvas.height);
		previewContext.rotate(-Math.PI / 2);
		previewContext.scale(7/5, 5/7);
	}
}
async function setBottomInfoStyle() {
	if (document.querySelector('#enableNewCollectorStyle').checked) {
			await loadBottomInfo({
				midLeft: {text:'{elemidinfo-set} \u2022 {elemidinfo-language}  {savex}{fontbelerenbsc}{fontsize' + scaleHeight(0.001) + '}{upinline' + scaleHeight(0.0005) + '}\uFFEE{savex2}{elemidinfo-artist}', x:0.0647, y:0.9548, width:0.8707, height:0.0171, oneLine:true, font:'gothammedium', size:0.0171, color:card.bottomInfoColor, outlineWidth:0.003},
				topLeft: {text:'{elemidinfo-rarity} {kerning3}{elemidinfo-number}{kerning0}', x:0.0647, y:0.9377, width:0.8707, height:0.0171, oneLine:true, font:'gothammedium', size:0.0171, color:card.bottomInfoColor, outlineWidth:0.003},
				note: {text:'{loadx}{elemidinfo-note}', x:0.0647, y:0.9377, width:0.8707, height:0.0171, oneLine:true, font:'gothammedium', size:0.0171, color:card.bottomInfoColor, outlineWidth:0.003},
				bottomLeft: {text:'NOT FOR SALE', x:0.0647, y:0.9719, width:0.8707, height:0.0143, oneLine:true, font:'gothammedium', size:0.0143, color:card.bottomInfoColor, outlineWidth:0.003},
				wizards: {name:'wizards', text:'{ptshift0,0.0172}\u2122 & \u00a9 {elemidinfo-year} Wizards of the Coast', x:0.0647, y:0.9377, width:0.8707, height:0.0167, oneLine:true, font:'mplantin', size:0.0162, color:card.bottomInfoColor, align:'right', outlineWidth:0.003},
				bottomRight: {text:'{ptshift0,0.0172}CardConjurer.com', x:0.0647, y:0.9548, width:0.8707, height:0.0143, oneLine:true, font:'mplantin', size:0.0143, color:card.bottomInfoColor, align:'right', outlineWidth:0.003}
			});
		} else {
			await loadBottomInfo({
				midLeft: {text:'{elemidinfo-set} \u2022 {elemidinfo-language}  {savex}{fontbelerenbsc}{fontsize' + scaleHeight(0.001) + '}{upinline' + scaleHeight(0.0005) + '}\uFFEE{savex2}{elemidinfo-artist}', x:0.0647, y:0.9548, width:0.8707, height:0.0171, oneLine:true, font:'gothammedium', size:0.0171, color: card.bottomInfoColor, outlineWidth:0.003},
				topLeft: {text:'{elemidinfo-number}', x:0.0647, y:0.9377, width:0.8707, height:0.0171, oneLine:true, font:'gothammedium', size:0.0171, color:card.bottomInfoColor, outlineWidth:0.003},
				note: {text:'{loadx2}{elemidinfo-note}', x:0.0647, y:0.9377, width:0.8707, height:0.0171, oneLine:true, font:'gothammedium', size:0.0171, color:card.bottomInfoColor, outlineWidth:0.003},
				rarity: {text:'{loadx}{elemidinfo-rarity}', x:0.0647, y:0.9377, width:0.8707, height:0.0171, oneLine:true, font:'gothammedium', size:0.0171, color:card.bottomInfoColor, outlineWidth:0.003},
				bottomLeft: {text:'NOT FOR SALE', x:0.0647, y:0.9719, width:0.8707, height:0.0143, oneLine:true, font:'gothammedium', size:0.0143, color:card.bottomInfoColor, outlineWidth:0.003},
				wizards: {name:'wizards', text:'{ptshift0,0.0172}\u2122 & \u00a9 {elemidinfo-year} Wizards of the Coast', x:0.0647, y:0.9377, width:0.8707, height:0.0167, oneLine:true, font:'mplantin', size:0.0162, color:card.bottomInfoColor, align:'right', outlineWidth:0.003},
				bottomRight: {text:'{ptshift0,0.0172}CardConjurer.com', x:0.0647, y:0.9548, width:0.8707, height:0.0143, oneLine:true, font:'mplantin', size:0.0143, color:card.bottomInfoColor, align:'right', outlineWidth:0.003}
			});
		}
}
//Canvas management
function sizeCanvas(name, width = Math.round(card.width * (1 + 2 * card.marginX)), height = Math.round(card.height * (1 + 2 * card.marginY))) {
	if (!window[name + 'Canvas']) {
		window[name + 'Canvas'] = document.createElement('canvas');
		window[name + 'Context'] = window[name + 'Canvas'].getContext('2d');
		canvasList[canvasList.length] = name;
	}
	window[name + 'Canvas'].width = width;
	window[name + 'Canvas'].height = height;
	if (name == 'line') { //force true to view all canvases - must restore to name == 'line' for proper kerning adjustments
		window[name + 'Canvas'].style = 'width: 20rem; height: 28rem; border: 1px solid red;';
		const label = document.createElement('div');
		label.innerHTML = name + '<br>If you can see this and don\'t want to, please clear your cache.';
		label.appendChild(window[name + 'Canvas']);
		label.classList = 'fake-hidden'; //Comment this out to view canvases
		document.body.appendChild(label);
	}
}
//create main canvases
sizeCanvas('card');
sizeCanvas('frame');
sizeCanvas('frameMasking');
sizeCanvas('frameCompositing');
sizeCanvas('text');
sizeCanvas('paragraph');
sizeCanvas('line');
sizeCanvas('watermark');
sizeCanvas('bottomInfo');
sizeCanvas('guidelines');
sizeCanvas('prePT');
//Scaling
function scaleX(input) {
	return Math.round((input + card.marginX) * card.width);
}
function scaleWidth(input) {
	return Math.round(input * card.width);
}
function scaleY(input) {
	return Math.round((input + card.marginY) * card.height);
}
function scaleHeight(input) {
	return Math.round(input * card.height);
}
//Other nifty functions
function getElementIndex(element) {
	return Array.prototype.indexOf.call(element.parentElement.children, element);
}
function getCardName() {
	if (card.text == undefined || card.text.title == undefined) {
		return 'unnamed';
	}
	var imageName = card.text.title.text || 'unnamed';
	if (card.text.nickname) {
		imageName += ' (' + card.text.nickname.text + ')';
	}
	return imageName.replace(/\{[^}]+\}/g, '');
}
//The name for downloaded images. Optionally the one the import understands, such as "Orzhov Advokist [C16] {3} (Jason A. Engle)"
function getDownloadName(usePattern = document.querySelector('#downloadPrintName').checked) {
	if (!usePattern) {return getCardName();}
	const title = getPlainTitle();
	//the printing that was imported, unless the card was renamed since; otherwise what the collector info says
	const print = card.importedPrint && card.importedPrint.title == title ? card.importedPrint : null;
	const set = (print ? print.set : card.infoSet || '').trim().toUpperCase();
	const number = (print ? print.number : (card.infoNumber || '').split('/')[0]).trim().replace(/^0+(?=\d)/, '');
	const artist = (card.infoArtist || '').trim();
	var name = (print ? print.name : title || 'unnamed').replace(/[‘’]/g, "'").replace(/[“”]/g, '"');
	if (set && number) {
		name += ' [' + set + '] {' + number + '}';
	}
	if (artist) {
		name += ' (' + artist + ')';
	}
	return name.replace(/[\x00-\x1f<>:"/\\|?*]/g, '_').replace(/\s+/g, ' ').trim();
}
function getPlainTitle() {
	return (card.text?.title?.text || '').replace(/\{[^}]+\}/g, '').trim();
}
function getInlineCardName() {
	if (card.text == undefined || card.text.title == undefined) {
		return 'unnamed';
	}
	var imageName = card.text.title.text || 'unnamed';
	if (card.text.nickname) {
		imageName = card.text.nickname.text;
	}
	return imageName.replace(/\{[^}]+\}/g, '');
}
//UI
function toggleCreatorTabs(event, target) {
	Array.from(document.querySelector('#creator-menu-sections').children).forEach(element => element.classList.add('hidden'));
	document.querySelector('#creator-menu-' + target).classList.remove('hidden');
	if (target != 'art') {setArtBrushActive(false);}
	selectSelectable(event);
}
function selectSelectable(event) {
	var eventTarget = event.target.closest('.selectable');
	Array.from(eventTarget.parentElement.children).forEach(element => element.classList.remove('selected'));
	eventTarget.classList.add('selected');
}
function dragStart(event) {
	Array.from(document.querySelectorAll('.dragging')).forEach(element => element.classList.remove('dragging'));
	event.target.closest('.draggable').classList.add('dragging');
}
function dragEnd(event) {
	Array.from(document.querySelectorAll('.dragging')).forEach(element => element.classList.remove('dragging'));
}
function touchMove(event) {
	if (event.target.nodeName != 'H4') {
		event.preventDefault();
	}
	var clientX = event.touches[0].clientX;
	var clientY = event.touches[0].clientY;
	Array.from(document.querySelector('.dragging').parentElement.children).forEach(element => {
		var elementBounds = element.getBoundingClientRect();
		if (clientY > elementBounds.top && clientY < elementBounds.bottom) {
			dragOver(element, false);
		}
	})
}
function dragOver(event, drag=true) {
	var eventTarget;
	if (drag) {
		eventTarget = event.target.closest('.draggable');
	} else {
		eventTarget = event;
	}
	var movingElement = document.querySelector('.dragging');
	if (document.querySelector('.dragging') && !eventTarget.classList.contains('dragging') && eventTarget.parentElement == movingElement.parentElement) {
		var parentElement = eventTarget.parentElement;
		var elements = document.createDocumentFragment();
		var movingElementPassed = false;
		var movingElementOldIndex = -1;
		var movingElementNewIndex = -1;
		Array.from(parentElement.children).forEach((element, index) => {
			if (element == eventTarget) {
				movingElementNewIndex = index;
				if(movingElementPassed) {
					elements.appendChild(element.cloneNode(true));
					elements.appendChild(movingElement.cloneNode(true));
				} else {
					elements.appendChild(movingElement.cloneNode(true));
					elements.appendChild(element.cloneNode(true));
				}
			} else if(element != movingElement) {
				elements.appendChild(element.cloneNode(true));
			} else {
				movingElementOldIndex = index;
				movingElementPassed = true;
			}
		});
		Array.from(elements.children).forEach(element => {
			element.ondragstart = dragStart;
			element.ontouchstart = dragStart;
			element.ondragend = dragEnd;
			element.ontouchend = dragEnd;
			element.ondragover = dragOver;
			element.ontouchmove = touchMove;
			element.onclick = frameElementClicked;
			element.children[3].onclick = removeFrame;
		})
		parentElement.innerHTML = null;
		parentElement.appendChild(elements);
		if (movingElementNewIndex >= 0) {
			var originalMovingElement = card.frames[movingElementOldIndex];
			card.frames.splice(movingElementOldIndex, 1);
			card.frames.splice(movingElementNewIndex, 0, originalMovingElement);
			drawFrames();
		}
	}
}
//Set Symbols
const setSymbolAliases = new Map([
	["anb", "ana"],
	["tsb", "tsp"],
	["pmei", "sld"],
]);
//Mana Symbols
const mana = new Map();
// var manaSymbols = [];
loadManaSymbols(['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12', '13', '14', '15', '16', '17', '18', '19', '20',
				 'w', 'u', 'b', 'r', 'g', 'c', 'x', 'y', 'z', 't', 'untap', 's', 'oldtap', 'originaltap', 'purple', "inf", "alchemy"]);
loadManaSymbols(true, ['e', 'a', 'p']);
loadManaSymbols(['wu', 'wb', 'ub', 'ur', 'br', 'bg', 'rg', 'rw', 'gw', 'gu', '2w', '2u', '2b', '2r', '2g', 'wp', 'up', 'bp', 'rp', 'gp', 'h',
				 'wup', 'wbp', 'ubp', 'urp', 'brp', 'bgp', 'rgp', 'rwp', 'gwp', 'gup', 'purplew', 'purpleu', 'purpleb', 'purpler', 'purpleg',
				 '2purple', 'purplep', 'cw', 'cu', 'cb', 'cr', 'cg'], [1.2, 1.2]);
loadManaSymbols(['bar.png', 'whitebar.png']);
loadManaSymbols(['brush', 'whitebrush'], [2.85, 2.85]);
loadManaSymbols(['xxbgw', 'xxbrg', 'xxgub', 'xxgwu', 'xxrgw', 'xxrwu', 'xxubr', 'xxurg', 'xxwbr', 'xxwub'], [1.2, 1.2]);
loadManaSymbols(true, ['chaos'], [1.2, 1]);
loadManaSymbols(true, ['tk'], [0.8, 1]);
loadManaSymbols(true, ['planeswalker'], [0.6, 1.2]);
loadManaSymbols(true, ['+1', '+2', '+3', '+4', '+5', '+6', '+7', '+8', '+9', '-1', '-2', '-3', '-4', '-5', '-6', '-7', '-8', '-9', '-10', '-11', '-12', '+0'], [1.6, 1]);
function loadManaSymbols(matchColor, manaSymbolPaths, size = [1, 1]) {
	if (typeof matchColor === 'object') {
		// Hacky way to add a default argument for matchColor without breaking the function call from other places
		size = manaSymbolPaths || [1,1];
		manaSymbolPaths = matchColor;
		matchColor = false;
	}

	manaSymbolPaths.forEach(item => {
		var manaSymbol = {};
		if (typeof item == 'string') {
			manaSymbol.name = item.split('.')[0];
			manaSymbol.path = item;
		} else {
			manaSymbol.name = item[0].split('.')[0];
			manaSymbol.path = item[0];
		}
		if (manaSymbol.name.includes('/')) {
			manaSymbol.name = manaSymbol.name.split('/');
			manaSymbol.name = manaSymbol.name[manaSymbol.name.length - 1];
		}
		if (typeof item != 'string') {
			manaSymbol.back = item[1];
			manaSymbol.backs = item[2];
			for (var i = 0; i < item[2]; i ++) {
				loadManaSymbols([manaSymbol.path.replace(manaSymbol.name, 'back' + i + item[1])])
			}
		}

		manaSymbol.matchColor = matchColor;

		manaSymbol.width = size[0];
		manaSymbol.height = size[1];
		manaSymbol.image = new Image();
		manaSymbol.image.crossOrigin = 'anonymous';
		// A broken image makes drawImage throw, which would abort drawing the whole text. Forget the symbol so the default one is used instead.
		manaSymbol.image.onerror = () => {
			if (mana.get(manaSymbol.name) === manaSymbol) {
				mana.delete(manaSymbol.name);
				if (card.text) {
					drawTextBuffer();
				}
			}
		};
		var manaSymbolPath = '/img/manaSymbols/' + manaSymbol.path;
		if (!manaSymbolPath.includes('.png')) {
			manaSymbolPath += '.svg';
		}
		manaSymbol.image.src = fixUri(manaSymbolPath);
		mana.set(manaSymbol.name, manaSymbol);
		// manaSymbols.push(manaSymbol);
	});
}
function findManaSymbolIndex(string) {
	return mana.get(key) || -1;
}
function getManaSymbol(key) {
	return mana.get(key);
}
//FRAME TAB
function drawFrames() {
	frameContext.clearRect(0, 0, frameCanvas.width, frameCanvas.height);
	var frameToDraw = card.frames.slice().reverse();
	var haveDrawnPrePTCanvas = false;
	frameToDraw.forEach(item => {
		if (item.image) {
			if (!haveDrawnPrePTCanvas && drawTextBetweenFrames && item.name.includes('Power/Toughness')) {
				haveDrawnPrePTCanvas = true;
				frameContext.globalCompositeOperation = 'source-over';
				frameContext.globalAlpha = 1;
				frameContext.drawImage(prePTCanvas, 0, 0, frameCanvas.width, frameCanvas.height);
			}
			frameContext.globalCompositeOperation = item.mode || 'source-over';
			frameContext.globalAlpha = item.opacity / 100 || 1;
			if (item.opacity == 0) {
				frameContext.globalAlpha = 0;
			}
			var bounds = item.bounds || {};
			var ogBounds = item.ogBounds || bounds;
			frameX = Math.round(scaleX(bounds.x || 0));
			frameY = Math.round(scaleY(bounds.y || 0));
			frameWidth = Math.round(scaleWidth(bounds.width || 1));
			frameHeight = Math.round(scaleHeight(bounds.height || 1));
			frameMaskingContext.globalCompositeOperation = 'source-over';
			frameMaskingContext.drawImage(black, 0, 0, frameMaskingCanvas.width, frameMaskingCanvas.height);
			frameMaskingContext.globalCompositeOperation = 'source-in';
			item.masks.forEach(mask => frameMaskingContext.drawImage(mask.image, scaleX((bounds.x || 0) - (ogBounds.x || 0) - ((ogBounds.x || 0) * ((bounds.width || 1) / (ogBounds.width || 1) - 1))), scaleY((bounds.y || 0) - (ogBounds.y || 0) - ((ogBounds.y || 0) * ((bounds.height || 1) / (ogBounds.height || 1) - 1))), scaleWidth((bounds.width || 1) / (ogBounds.width || 1)), scaleHeight((bounds.height || 1) / (ogBounds.height || 1))));
			if (item.preserveAlpha) { //preserves alpha, and blends colors using an alpha that only cares about the mask(s), and the user-set opacity value
				//draw the image onto a separate canvas to view its unaltered state
				frameCompositingContext.clearRect(0, 0, frameCanvas.width, frameCanvas.height);
				frameCompositingContext.drawImage(item.image, frameX, frameY, frameWidth, frameHeight);
				//create pixel arrays for the existing image, new image, and alpha mask
				var existingData = frameContext.getImageData(0, 0, frameCanvas.width, frameCanvas.height)
				var existingPixels = existingData.data;
				var newPixels = frameCompositingContext.getImageData(0, 0, frameCanvas.width, frameCanvas.height).data;
				var maskPixels = frameMaskingContext.getImageData(0, 0, frameCanvas.width, frameCanvas.height).data;
				const functionalAlphaMultiplier = frameContext.globalAlpha / 255;
				//manually blends colors, basing blending-alpha on the masks and desired draw-opacity, but preserving alpha
				for (var i = 0; i < existingPixels.length; i += 4) {
					const functionalAlpha = maskPixels[i + 3] * functionalAlphaMultiplier //functional alpha = alpha ignoring source image
					if (newPixels[i + 3] > 0) { //Only blend if the new image has alpha
						existingPixels[  i  ] = existingPixels[  i  ] * (1 - functionalAlpha) + newPixels[  i  ] * functionalAlpha; //RED
						existingPixels[i + 1] = existingPixels[i + 1] * (1 - functionalAlpha) + newPixels[i + 1] * functionalAlpha; //GREEN
						existingPixels[i + 2] = existingPixels[i + 2] * (1 - functionalAlpha) + newPixels[i + 2] * functionalAlpha; //BLUE
					}
				}
				frameContext.putImageData(existingData, 0, 0);
			} else {
				//mask the image
				frameMaskingContext.drawImage(item.image, frameX, frameY, frameWidth, frameHeight);
				//color overlay
				if (item.colorOverlayCheck) {frameMaskingContext.globalCompositeOperation = 'source-in'; frameMaskingContext.fillStyle = item.colorOverlay; frameMaskingContext.fillRect(0, 0, frameMaskingCanvas.width, frameMaskingCanvas.height);}
				//HSL adjustments
				if (item.hslHue || item.hslSaturation || item.hslLightness) {
					hsl(frameMaskingCanvas, item.hslHue || 0, item.hslSaturation || 0, item.hslLightness || 0);
				}
				//erase mode
				if (item.erase) {frameContext.globalCompositeOperation = 'destination-out';}
				frameContext.drawImage(frameMaskingCanvas, 0, 0, frameCanvas.width, frameCanvas.height);
			}
		}
	});
	if (!haveDrawnPrePTCanvas && drawTextBetweenFrames) {
		haveDrawnPrePTCanvas = true;
		frameContext.globalCompositeOperation = 'source-over';
		frameContext.globalAlpha = 1;
		frameContext.drawImage(prePTCanvas, 0, 0, frameCanvas.width, frameCanvas.height);
	}
	//rules text flows around the P/T box, so it must be written again when that box changes
	if (card.text && JSON.stringify(getPTFrameAreas()) != writtenPTFrameAreas) {
		drawTextBuffer();
	}
	drawCard();
}
function loadFramePacks(framePackOptions = []) {
	document.querySelector('#selectFramePack').innerHTML = null;
	framePackOptions.forEach(item => {
		var framePackOption = document.createElement('option');
		framePackOption.innerHTML = item.name;
		if (item.value == 'disabled') {
			framePackOption.disabled = true;
		} else {
			framePackOption.value = item.value;
		}
		document.querySelector('#selectFramePack').appendChild(framePackOption);
	});
	loadScript("/js/frames/pack" + document.querySelector('#selectFramePack').value + ".js");
}
function loadFramePack(frameOptions = availableFrames) {
	resetDoubleClick();
	document.querySelector('#frame-picker').innerHTML = null;
	frameOptions.forEach(item => {
		var frameOption = document.createElement('div');
		frameOption.classList = 'frame-option hidden';
		frameOption.onclick = frameOptionClicked;
		var frameOptionImage = document.createElement('img');
		frameOption.appendChild(frameOptionImage);
		frameOptionImage.onload = function() {
			this.parentElement.classList.remove('hidden');
		}
		if (!item.noThumb && !item.src.includes('/img/black.png')) {
			frameOptionImage.src = fixUri(item.src.replace('.png', 'Thumb.png').replace('.svg', 'Thumb.png'));
		} else {
			frameOptionImage.src = fixUri(item.src);
		}
		document.querySelector('#frame-picker').appendChild(frameOption);

	})
	document.querySelector('#mask-picker').innerHTML = '';
	document.querySelector('#frame-picker').children[0].click();
	if (localStorage.getItem('autoLoadFrameVersion') == 'true') {
		document.querySelector('#loadFrameVersion').click();
	}
}
function autoLoadFrameVersion() {
	localStorage.setItem('autoLoadFrameVersion', document.querySelector('#autoLoadFrameVersion').checked);
}
function frameOptionClicked(event) {
	const button = doubleClick(event, 'frame');
	const clickedFrameOption = event.target.closest('.frame-option');
	const newFrameIndex = getElementIndex(clickedFrameOption);
	if (newFrameIndex != selectedFrameIndex || document.querySelector('#mask-picker').innerHTML == '') {
		resetDoubleClick();
		Array.from(document.querySelectorAll('.frame-option.selected')).forEach(element => element.classList.remove('selected'));
		clickedFrameOption.classList.add('selected');
		selectedFrameIndex = newFrameIndex;
		if (!availableFrames[selectedFrameIndex].noDefaultMask) {
			document.querySelector('#mask-picker').innerHTML = '<div class="mask-option" onclick="maskOptionClicked(event)"><img src="' + black.src + '"><p>No Mask</p></div>';
		} else {
			document.querySelector('#mask-picker').innerHTML = '';
		}
		document.querySelector('#selectedPreview').innerHTML = '(Selected: ' + availableFrames[selectedFrameIndex].name + ', No Mask)';
		if (availableFrames[selectedFrameIndex].masks) {
			availableFrames[selectedFrameIndex].masks.forEach(item => {
				const maskOption = document.createElement('div');
				maskOption.classList = 'mask-option hidden';
				maskOption.onclick = maskOptionClicked;
				const maskOptionImage = document.createElement('img');
				maskOption.appendChild(maskOptionImage);
				maskOptionImage.onload = function() {
					this.parentElement.classList.remove('hidden');
				}
				maskOptionImage.src = fixUri(item.src.replace('.png', 'Thumb.png').replace('.svg', 'Thumb.png'));
				const maskOptionLabel = document.createElement('p');
				maskOptionLabel.innerHTML = item.name;
				maskOption.appendChild(maskOptionLabel);
				document.querySelector('#mask-picker').appendChild(maskOption);
			});
		}
		const firstChild = document.querySelector('#mask-picker').firstChild;
		firstChild.classList.add('selected');
		firstChild.click();
	} else if (button) { button.click(); resetDoubleClick(); }
}
function maskOptionClicked(event) {
	var button = doubleClick(event, 'mask');
	const clickedMaskOption = event.target.closest('.mask-option');
	(document.querySelector('.mask-option.selected').classList || document.querySelector('body').classList).remove('selected');
	clickedMaskOption.classList.add('selected');
	const newMaskIndex = getElementIndex(clickedMaskOption)
	if (newMaskIndex != selectedMaskIndex) { button = null; }
	selectedMaskIndex = newMaskIndex;
	var selectedMaskName = 'No Mask'
	if (selectedMaskIndex > 0) {selectedMaskName = availableFrames[selectedFrameIndex].masks[selectedMaskIndex - 1].name;}
	document.querySelector('#selectedPreview').innerHTML = '(Selected: ' + availableFrames[selectedFrameIndex].name + ', ' + selectedMaskName + ')';
	if (button) { button.click(); resetDoubleClick(); }
}
function resetDoubleClick() {
	lastFrameClick, lastMaskClick = null, null;
}
function doubleClick(event, maskOrFrame) {
	const currentClick = (new Date()).getTime();
	var lastClick = null;
	if (maskOrFrame == 'mask') {
		lastClick = lastMaskClick;
		lastMaskClick = currentClick;
	} else {
		lastClick = lastFrameClick + 0;
		lastFrameClick = currentClick + 0;
	}
	if (lastClick && lastClick + 500 > currentClick) {
		var buttonID = null;
		if (event.shiftKey) {
			buttonID = '#addToRightHalf';
		} else if (event.ctrlKey) {
			buttonID = '#addToLeftHalf';
		} else if (event.altKey) {
			buttonID = '#addToMiddleThird';
		} else {
			buttonID = '#addToFull';
		}
		return document.querySelector(buttonID);
	}
	return null;
}
function cardFrameProperties(colors, manaCost, typeLine, power, style) {
	var colors = colors.map(color => color.toUpperCase())
	if ([
			['U', 'W'],
			['B', 'W'],
			['R', 'B'],
			['G', 'B'],
			['B', 'U'],
			['R', 'U'],
			['G', 'R'],
			['W', 'R'],
			['W', 'G'],
			['U', 'G']
		].map(arr => JSON.stringify(arr) === JSON.stringify(colors)).includes(true)) {
		colors.reverse();
	}

	var isHybrid = manaCost.includes('/');

	var rules;
	if (style == 'Seventh') {
		if (typeLine.includes('Land')) {
			if (colors.length == 0 || colors.length > 2) {
				rules = 'L';
			} else {
				rules = colors[0] + 'L';
			}
		} else {
			if (colors.length == 1) {
				rules = colors[0];
			} else if (colors.length >=2) {
				rules = 'M';
			} else if (typeLine.includes("Artifact")) {
				rules = 'A';
			} else {
				rules = 'C';
			}
		}

	} else {
		if (typeLine.includes('Land')) {
			if (colors.length == 0) {
				rules = 'L';
			} else if (colors.length > 2) {
				rules = 'ML';
			} else {
				rules = colors[0] + 'L';
			}
		} else if (colors.length > 2) {
			if (style == 'Etched' && typeLine.includes('Artifact')) {
				rules = 'A';
			} else {
				rules = 'M';
			}
		} else if (colors.length != 0) {
			rules = colors[0];
		} else if (style == 'Borderless' && !typeLine.includes('Artifact')) {
			rules = 'C';
		} else {
			rules = 'A';
		}
	}

	var rulesRight;
	if (colors.length == 2) {
		if (typeLine.includes('Land')) {
			rulesRight = colors[1] + 'L';
		} else if (style != 'Seventh') {
			rulesRight = colors[1];
		}
	}

	var pinline = rules;
	var pinlineRight = rulesRight;

	if (style == 'Seventh' && typeLine.includes('Land') && colors.length >= 2) {
		pinline = 'L';
		pinlineRight = null;
	}

	var typeTitle;
	if (colors.length >= 2) {
		if (isHybrid || typeLine.includes('Land')) {
			if (colors.length >= 3) {
				typeTitle = 'M';
			} else {
				typeTitle = 'L';
			}
		} else {
			typeTitle = 'M';
		}
	} else if (typeLine.includes('Land')) {
		if (colors.length == 0) {
			typeTitle = 'L';
		} else if (style == 'Etched') {
			if (colors.length > 2) {
				typeTitle = 'M';
			} else if (colors.length == 1) {
				typeTitle = colors[0];
			} else {
				typeTitle = 'L';
			}
		} else {
			typeTitle = colors[0] + 'L';
		}
	} else if (colors.length == 1) {
		typeTitle = colors[0];
	} else if (style == 'Borderless' && !typeLine.includes('Artifact')) {
		typeTitle = 'C';
	} else {
		typeTitle = 'A';
	}

	var pt;
	if (power) {
		if (typeLine.includes('Vehicle')) {
			pt = 'V';
		} else if (typeTitle == 'L') {
			pt = 'C';
		} else if (typeLine.includes('Land')) {
			pt = typeTitle[0]; //there are no P/T boxes for lands
		} else {
			pt = typeTitle;
		}
	}

	var frame;
	if (style == 'Seventh') {
		if (typeLine.includes('Land')) {
			frame = 'L'
		} else {
			frame = pinline;
		}
	} else if (typeLine.includes('Land')) {
		if (style == 'Etched') {
			if (colors.length > 2) {
				frame = 'M';
			} else if (colors.length > 0) {
				frame = colors[0];
			} else {
				frame = 'L';
			}
		} else {
			frame = 'L';
		}
	} else if (typeLine.includes('Vehicle')) {
		frame = 'V';
	} else if (typeLine.includes('Artifact')) {
		frame = 'A';
	} else if (colors.length > 2) {
		frame = 'M';
	} else if (colors.length == 2) {
		if (isHybrid || style == 'Etched') {
			frame = colors[0];
		} else {
			frame = 'M';
		}
	} else if (colors.length == 1) {
		frame = colors[0];
	} else {
		frame = 'L';
	}

	var frameRight;
	if (!(typeLine.includes('Vehicle') || typeLine.includes('Artifact'))) {
		if (colors.length == 2 && (isHybrid || style == 'Etched')) {
			frameRight = colors[1];
		}
	}

	return {
		'pinline': pinline,
		'pinlineRight': pinlineRight,
		'rules': rules,
		'rulesRight': rulesRight,
		'typeTitle': typeTitle,
		'pt': pt,
		'frame': frame,
		'frameRight': frameRight
	}
}

function setAutoframeNyx(value) {
	localStorage.setItem('autoframe-always-nyx', document.querySelector('#autoframe-always-nyx').checked);
	setAutoFrame();
}

var autoFramePack;

async function addFrame(additionalMasks = [], loadingFrame = false) {
	var frameToAdd = JSON.parse(JSON.stringify(availableFrames[selectedFrameIndex]));
	var maskThumbnail = true;
	if (!loadingFrame) {
		// The frame is being added manually by the user, so we must process which mask(s) they have selected
		var noDefaultMask = 0;
		if (frameToAdd.noDefaultMask) {noDefaultMask = 1;}
		if (frameToAdd.masks && selectedMaskIndex + noDefaultMask > 0) {
			frameToAdd.masks = frameToAdd.masks.slice(selectedMaskIndex - 1 + noDefaultMask, selectedMaskIndex + noDefaultMask);
		} else {
		 	frameToAdd.masks = [];
		 	maskThumbnail = false;
		}
		additionalMasks.forEach(item => {
			if (item.name in replacementMasks) {
				const replacement = replacementMasks[item.name];
				if (typeof replacement === 'string') {
					// String value: just replace the src
					item.src = replacement;
				} else if (typeof replacement === 'object') {
					// Object value: merge properties
					Object.assign(item, replacement);
				}
			}
			frameToAdd.masks.push(item);
		});
		// Check if any mask has preserveAlpha and transfer it to the frame
		frameToAdd.masks.forEach(mask => {
			if (mask.preserveAlpha) {
				frameToAdd.preserveAlpha = true;
			}
		});
		// Likewise, we now add any complementary frames
		if ('complementary' in frameToAdd && frameToAdd.masks.length == 0) {
			if (typeof frameToAdd.complementary == 'number') {
				frameToAdd.complementary = [frameToAdd.complementary];
			} else if (typeof frameToAdd.complementary == 'string') {
				availableFrames.forEach((availableFrame, index, availableFrames) => {
				  if (availableFrame.name == frameToAdd.complementary) {
				  	frameToAdd.complementary = [index];
				  }
				})
			}
			const realFrameIndex = selectedFrameIndex;
			for (const index of frameToAdd.complementary) {
				selectedFrameIndex = index;
				await addFrame();
			}
			selectedFrameIndex = realFrameIndex;
		}
	} else {
		frameToAdd = loadingFrame;
		if (frameToAdd.masks.length == 0 || (frameToAdd.masks[0].src.includes('/img/frames/mask'))) {
			maskThumbnail = false;
		}
	}
	frameToAdd.masks.forEach(item => {
		item.image = new Image();
		item.image.crossOrigin = 'anonymous';
		item.image.src = blank.src;
		item.image.onload = drawFrames;
		ImageLoadTracker.track(fixUri(item.src));
		item.image.src = fixUri(item.src);
	});
	frameToAdd.image = new Image();
	frameToAdd.image.crossOrigin = 'anonymous'
	frameToAdd.image.src = blank.src;
	frameToAdd.image.onload = drawFrames;
	if ('stretch' in frameToAdd) {
		stretchSVG(frameToAdd);
	} else {
		ImageLoadTracker.track(fixUri(frameToAdd.src));
		frameToAdd.image.src = fixUri(frameToAdd.src);
	}
	if (!loadingFrame) {
		card.frames.unshift(frameToAdd);
	}
	var frameElement = document.createElement('div');
	frameElement.classList = 'draggable frame-element';
	frameElement.draggable = 'true';
	frameElement.ondragstart = dragStart;
	frameElement.ondragend = dragEnd;
	frameElement.ondragover = dragOver;
	frameElement.ontouchstart = dragStart;
	frameElement.ontouchend = dragEnd;
	frameElement.ontouchmove = touchMove;
	frameElement.onclick = frameElementClicked;
	var frameElementImage = document.createElement('img');
	if (frameToAdd.noThumb || frameToAdd.src.includes('/img/black.png')) {
		frameElementImage.src = fixUri(frameToAdd.src);
	} else {
		frameElementImage.src = fixUri(frameToAdd.src.replace('.png', 'Thumb.png'));
	}
	frameElement.appendChild(frameElementImage);
	var frameElementMask = document.createElement('img');
	if (maskThumbnail) {
		frameElementMask.src = fixUri(frameToAdd.masks[0].src.replace('.png', 'Thumb.png'));
	} else {
		frameElementMask.src = black.src;
	}
	frameElement.appendChild(frameElementMask);
	var frameElementLabel = document.createElement('h4');
	frameElementLabel.innerHTML = frameToAdd.name;
	frameToAdd.masks.forEach(item => frameElementLabel.innerHTML += ', ' + item.name);
	frameElement.appendChild(frameElementLabel);
	var frameElementClose = document.createElement('h4');
	frameElementClose.innerHTML = 'X';
	frameElementClose.classList = 'frame-element-close';
	frameElementClose.onclick = removeFrame;
	frameElement.appendChild(frameElementClose);
	document.querySelector('#frame-list').prepend(frameElement);
	bottomInfoEdited();
}
function removeFrame(event) {
	card.frames.splice(getElementIndex(event.target.parentElement), 1);
	event.target.parentElement.remove();
	drawFrames();
	bottomInfoEdited();
}
function frameElementClicked(event) {
	if (!event.target.classList.contains('frame-element-close')) {
		var selectedFrameElement = event.target.closest('.frame-element');
		selectedFrame = card.frames[Array.from(selectedFrameElement.parentElement.children).indexOf(selectedFrameElement)];
		document.querySelector('#frame-element-editor').classList.add('opened');
		selectedFrame.bounds = selectedFrame.bounds || {};
		if (selectedFrame.ogBounds == undefined) {
			selectedFrame.ogBounds = JSON.parse(JSON.stringify(selectedFrame.bounds));
		}
		// Basic manipulations
		document.querySelector('#frame-editor-x').value = scaleWidth(selectedFrame.bounds.x || 0);
		document.querySelector('#frame-editor-x').onchange = (event) => {selectedFrame.bounds.x = (event.target.value / card.width); drawFrames();}
		document.querySelector('#frame-editor-y').value = scaleHeight(selectedFrame.bounds.y || 0);
		document.querySelector('#frame-editor-y').onchange = (event) => {selectedFrame.bounds.y = (event.target.value / card.height); drawFrames();}
		document.querySelector('#frame-editor-width').value = scaleWidth(selectedFrame.bounds.width || 1);
		document.querySelector('#frame-editor-width').onchange = (event) => {selectedFrame.bounds.width = (event.target.value / card.width); drawFrames();}
		document.querySelector('#frame-editor-height').value = scaleHeight(selectedFrame.bounds.height || 1);
		document.querySelector('#frame-editor-height').onchange = (event) => {selectedFrame.bounds.height = (event.target.value / card.height); drawFrames();}
		document.querySelector('#frame-editor-opacity').value = selectedFrame.opacity || 100;
		document.querySelector('#frame-editor-opacity').onchange = (event) => {selectedFrame.opacity = event.target.value; drawFrames();}
		document.querySelector('#frame-editor-erase').checked = selectedFrame.erase || false;
		document.querySelector('#frame-editor-erase').onchange = (event) => {selectedFrame.erase = event.target.checked; drawFrames();}
		document.querySelector('#frame-editor-alpha').checked = selectedFrame.preserveAlpha || false;
		document.querySelector('#frame-editor-alpha').onchange = (event) => {selectedFrame.preserveAlpha = event.target.checked; drawFrames();}
		document.querySelector('#frame-editor-color-overlay-check').checked = selectedFrame.colorOverlayCheck || false;
		document.querySelector('#frame-editor-color-overlay-check').onchange = (event) => {selectedFrame.colorOverlayCheck = event.target.checked; drawFrames();}
		document.querySelector('#frame-editor-color-overlay').value = selectedFrame.colorOverlay || false;
		document.querySelector('#frame-editor-color-overlay').onchange = (event) => {selectedFrame.colorOverlay = event.target.value; drawFrames();}
		document.querySelector('#frame-editor-hsl-hue').value = selectedFrame.hslHue || 0;
		document.querySelector('#frame-editor-hsl-hue-slider').value = selectedFrame.hslHue || 0;
		document.querySelector('#frame-editor-hsl-hue').onchange = (event) => {selectedFrame.hslHue = event.target.value; drawFrames();}
		document.querySelector('#frame-editor-hsl-hue-slider').onchange = (event) => {selectedFrame.hslHue = event.target.value; drawFrames();}
		document.querySelector('#frame-editor-hsl-saturation').value = selectedFrame.hslSaturation || 0;
		document.querySelector('#frame-editor-hsl-saturation-slider').value = selectedFrame.hslSaturation || 0;
		document.querySelector('#frame-editor-hsl-saturation').onchange = (event) => {selectedFrame.hslSaturation = event.target.value; drawFrames();}
		document.querySelector('#frame-editor-hsl-saturation-slider').onchange = (event) => {selectedFrame.hslSaturation = event.target.value; drawFrames();}
		document.querySelector('#frame-editor-hsl-lightness').value = selectedFrame.hslLightness || 0;
		document.querySelector('#frame-editor-hsl-lightness-slider').value = selectedFrame.hslLightness || 0;
		document.querySelector('#frame-editor-hsl-lightness').onchange = (event) => {selectedFrame.hslLightness = event.target.value; drawFrames();}
		document.querySelector('#frame-editor-hsl-lightness-slider').onchange = (event) => {selectedFrame.hslLightness = event.target.value; drawFrames();}
		// Removing masks
		const selectMaskElement = document.querySelector('#frame-editor-masks');
		selectMaskElement.innerHTML = null;
		const maskOptionNone = document.createElement('option');
		maskOptionNone.disabled = true;
		maskOptionNone.innerHTML = 'None Selected';
		selectMaskElement.appendChild(maskOptionNone);
		selectedFrame.masks.forEach(mask => {
			const maskOption = document.createElement('option');
			maskOption.innerHTML = mask.name;
			selectMaskElement.appendChild(maskOption);
		});
		selectMaskElement.selectedIndex = 0;
	}
}
function frameElementMaskRemoved() {
	const selectElement = document.querySelector('#frame-editor-masks');
	const selectedOption = selectElement.value;
	if (selectedOption != 'None Selected') {
		selectElement.remove(selectElement.selectedIndex);
		selectElement.selectedIndex = 0;
		selectedFrame.masks.forEach(mask => {
			if (mask.name == selectedOption) {
				selectedFrame.masks = selectedFrame.masks.filter(item => item.name != selectedOption);
				drawFrames();
			}
		});
	}
}
function uploadMaskOption(imageSource) {
	const uploadedMask = {name:`Uploaded Image (${customCount})`, src:imageSource, noThumb:true, image: new Image()};
	customCount ++;
	selectedFrame.masks.push(uploadedMask);
	uploadedMask.image.onload = drawFrames;
	uploadedMask.image.src = imageSource;
}
function uploadFrameOption(imageSource) {
	const uploadedFrame = {name:`Uploaded Image (${customCount})`, src:imageSource, noThumb:true};
	customCount ++;
	availableFrames.push(uploadedFrame);
	loadFramePack();
}
function hsl(canvas, inputH, inputS, inputL) {
	//adjust inputs
	var hue = parseInt(inputH) / 360;
	var saturation = parseInt(inputS) / 100;
	var lightness = parseInt(inputL) / 100;
	//create needed objects
	var context = canvas.getContext('2d')
	var imageData = context.getImageData(0, 0, canvas.width, canvas.height);
	var pixels = imageData.data;
	//for every pixel...
	for (var i = 0; i < pixels.length; i += 4) {
		//grab rgb
		var r = pixels[i];
		var g = pixels[i + 1];
		var b = pixels[i + 2];
		//convert to hsl
		var res = rgbToHSL(r, g, b);
		h = res[0];
		s = res[1];
		l = res[2];
		//make adjustments
		h += hue;
		while (h > 1) {h --;}
		s = Math.min(Math.max(s + saturation, 0), 1);
		l = Math.min(Math.max(l + lightness, 0), 1);
		//convert back to rgb
		res = hslToRGB(h, s, l);
		r = res[0];
		g = res[1];
		b = res[2];
		//and reassign
		pixels[i] = r;
		pixels[i + 1] = g;
		pixels[i + 2] = b;
	}
	//then put the new image data back
	context.putImageData(imageData, 0, 0);
}
function croppedCanvas(oldCanvas, sensitivity = 0) {
	var oldContext = oldCanvas.getContext('2d');
	var newCanvas = document.createElement('canvas');
	var newContext = newCanvas.getContext('2d');
	var pixels = oldContext.getImageData(0, 0, oldCanvas.width, oldCanvas.height).data;
	var pixX = [];
	var pixY = [];
	for (var x = 0; x < oldCanvas.width; x += 1) {
		for (var y = 0; y < oldCanvas.height; y += 1) {
			if (pixels[(y * oldCanvas.width + x) * 4 + 3] > sensitivity) {
				pixX.push(x);
				pixY.push(y);
			}
		}
	}
	pixX.sort(function(a, b) { return a - b });
	pixY.sort(function(a, b) { return a - b });
	var n = pixX.length - 1;
	var newWidth = 1 + pixX[n] - pixX[0];
	var newHeight = 1 + pixY[n] - pixY[0];
	newCanvas.width = newWidth;
	newCanvas.height = newHeight;
	newContext.putImageData(oldCanvas.getContext('2d').getImageData(pixX[0], pixY[0], newWidth, newHeight), 0, 0);
	return newCanvas;
}
/*
shoutout to https://stackoverflow.com/questions/2353211/hsl-to-rgb-color-conversion for providing the hsl-rgb conversion algorithms
*/
function rgbToHSL(r, g, b){
    r /= 255, g /= 255, b /= 255;
    var max = Math.max(r, g, b), min = Math.min(r, g, b);
    var h, s, l = (max + min) / 2;

    if(max == min){
        h = s = 0; // achromatic
    }else{
        var d = max - min;
        s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
        switch(max){
            case r: h = (g - b) / d + (g < b ? 6 : 0); break;
            case g: h = (b - r) / d + 2; break;
            case b: h = (r - g) / d + 4; break;
        }
        h /= 6;
    }

    return [h, s, l];
}
function hslToRGB(h, s, l){
    var r, g, b;

    if(s == 0){
        r = g = b = l; // achromatic
    }else{
        var hue2rgb = function hue2rgb(p, q, t){
            if(t < 0) t += 1;
            if(t > 1) t -= 1;
            if(t < 1/6) return p + (q - p) * 6 * t;
            if(t < 1/2) return q;
            if(t < 2/3) return p + (q - p) * (2/3 - t) * 6;
            return p;
        }

        var q = l < 0.5 ? l * (1 + s) : l + s - l * s;
        var p = 2 * l - q;
        r = hue2rgb(p, q, h + 1/3);
        g = hue2rgb(p, q, h);
        b = hue2rgb(p, q, h - 1/3);
    }

    return [Math.round(r * 255), Math.round(g * 255), Math.round(b * 255)];
}
//TEXT TAB
var writingText;
var autoFrameTimer;
function loadTextOptions(textObject, replace=true) {
	var oldCardText = card.text || {};
	Object.entries(oldCardText).forEach(item => {
		savedTextContents[item[0]] = oldCardText[item[0]].text;
	});
	if (replace) {
		card.text = textObject;
	} else {
		Object.keys(textObject).forEach(key => {
			card.text[key] = textObject[key];
		});
	}
	document.querySelector('#text-options').innerHTML = null;
	Object.entries(card.text).forEach(item => {
		if (oldCardText[item[0]]) {
			card.text[item[0]].text = oldCardText[item[0]].text;
		} else if (savedTextContents[item[0]]) {
			card.text[item[0]].text = savedTextContents[item[0]];
		}
		var textOptionElement = document.createElement('h4');
		textOptionElement.innerHTML = item[1].name;
		textOptionElement.classList = 'selectable text-option'
		textOptionElement.onclick = textOptionClicked;
		document.querySelector('#text-options').appendChild(textOptionElement);
	});
	document.querySelector('#text-options').firstChild.click();
	drawTextBuffer();
	drawNewGuidelines();
}
function textOptionClicked(event) {
	selectedTextIndex = getElementIndex(event.target);
	document.querySelector('#text-editor').value = Object.entries(card.text)[selectedTextIndex][1].text;
	document.querySelector('#text-editor-font-size').value = Object.entries(card.text)[selectedTextIndex][1].fontSize;
	selectSelectable(event);
}
function textboxEditor() {
	var selectedTextbox = card.text[Object.keys(card.text)[selectedTextIndex]];
	document.querySelector('#textbox-editor').classList.add('opened');
	document.querySelector('#textbox-editor-x').value = scaleWidth(selectedTextbox.x || 0);
	document.querySelector('#textbox-editor-x').onchange = (event) => {selectedTextbox.x = (event.target.value / card.width); textEdited();}
	document.querySelector('#textbox-editor-y').value = scaleHeight(selectedTextbox.y || 0);
	document.querySelector('#textbox-editor-y').onchange = (event) => {selectedTextbox.y = (event.target.value / card.height); textEdited();}
	document.querySelector('#textbox-editor-width').value = scaleWidth(selectedTextbox.width || 1);
	document.querySelector('#textbox-editor-width').onchange = (event) => {selectedTextbox.width = (event.target.value / card.width); textEdited();}
	document.querySelector('#textbox-editor-height').value = scaleHeight(selectedTextbox.height || 1);
	document.querySelector('#textbox-editor-height').onchange = (event) => {selectedTextbox.height = (event.target.value / card.height); textEdited();}
}
function textEdited() {
	card.text[Object.keys(card.text)[selectedTextIndex]].text = curlyQuotes(document.querySelector('#text-editor').value);
	drawTextBuffer();
	autoFrameBuffer();
}
function fontSizedEdited() {
	card.text[Object.keys(card.text)[selectedTextIndex]].fontSize = document.querySelector('#text-editor-font-size').value;
	drawTextBuffer();
}
function drawTextBuffer() {
	clearTimeout(writingText);
	writingText = setTimeout(drawText, 500);
}
function autoFrameBuffer() {
	clearTimeout(autoFrameTimer);
	autoFrameTimer = setTimeout(autoFrame, 500);
}
//With "Same font size for all planeswalker abilities": the largest size at which every ability fits its box
async function getSharedAbilitySize() {
	if (!card.version.includes('planeswalker') || !document.querySelector('#planeswalkerSameSize').checked) {
		return Infinity;
	}
	const abilities = Object.keys(card.text).filter(key => /^ability\d$/.test(key) && card.text[key].text.trim() && card.text[key].height > 0).map(key => card.text[key]);
	var size = Infinity;
	//a smaller size can move the line breaks, so it's checked again until nothing has to shrink any further
	for (var changed = true; changed;) {
		changed = false;
		for (const ability of abilities) {
			const fitting = await writeText(ability, textContext, size);
			changed = changed || size != Infinity && fitting < size;
			size = Math.min(size, fitting);
		}
	}
	textContext.clearRect(0, 0, textCanvas.width, textCanvas.height);
	prePTContext.clearRect(0, 0, prePTCanvas.width, prePTCanvas.height);
	return size;
}
//Divides the planeswalker's text box so that the shared size can be as large as possible: long abilities get more room than short ones
async function balancePlaneswalkerAbilities() {
	const texts = card.text;
	await document.fonts.ready;
	if (card.text != texts || !card.version.includes('planeswalker') || !document.querySelector('#planeswalkerSameSize').checked) {
		return;
	}
	const inputs = [0, 1, 2, 3].map(i => document.querySelector('#planeswalker-height-' + i));
	const total = inputs.reduce((sum, input) => sum + (parseInt(input.value) || 0), 0);
	const used = [0, 1, 2, 3].filter(i => texts['ability' + i].text.trim() && parseInt(inputs[i].value) > 0);
	if (!used.length || !total) {
		return;
	}
	const bottom = texts.ability0.y + total / card.height;
	const getHeights = size => used.map((i, index) => {
		const ability = Object.assign({}, texts['ability' + i], {y:0, height:total / card.height});
		if (writeText(ability, lineMeasureContext, size) < size) {
			return Infinity;
		}
		var height = writtenTextHeight;
		if (index == used.length - 1) {
			//the last one may have to flow around the loyalty shield
			for (var tries = 0; tries < 4; tries ++) {
				if (writeText(Object.assign(ability, {y:bottom - height / card.height, height:height / card.height}), textContext, size) == size) {break;}
				height += size / 2;
			}
		}
		//room for the loyalty cost, and some space between the abilities
		const minimum = document.querySelector('#planeswalker-cost-' + i).value ? Math.min(scaleHeight(0.07), total / used.length) : 0;
		return Math.max(height + size * 0.35, minimum);
	});
	const getSum = heights => heights.reduce((sum, height) => sum + height, 0);
	var size = scaleHeight(texts.ability0.size);
	var heights = getHeights(size);
	while (size > 20 && getSum(heights) > total) {
		size -= 1;
		heights = getHeights(size);
	}
	const spare = (total - getSum(heights)) / used.length;
	inputs.forEach(input => input.value = 0);
	used.forEach((i, index) => inputs[i].value = Math.floor(heights[index] + spare));
	card.planeswalker.centered = true; //the loyalty costs move along
	planeswalkerEdited();
}
function setPlaneswalkerSameSize(checked) {
	localStorage.setItem('planeswalkerSameSize', checked);
	if (card.version.includes('planeswalker') && card.planeswalker) {
		if (checked) {
			balancePlaneswalkerAbilities();
		} else {
			fitPlaneswalkerAbilities();
		}
	}
	drawTextBuffer();
}
async function drawText() {
	textContext.clearRect(0, 0, textCanvas.width, textCanvas.height);
	prePTContext.clearRect(0, 0, prePTCanvas.width, prePTCanvas.height);
	drawTextBetweenFrames = false;
	writtenPTFrameAreas = JSON.stringify(getPTFrameAreas());
	const abilitySize = await getSharedAbilitySize();
	for (var textObject of Object.entries(card.text)) {
		await writeText(textObject[1], textContext, /^ability\d$/.test(textObject[0]) ? abilitySize : Infinity);
		continue;
	}
	if (drawTextBetweenFrames || redrawFrames) {
		drawFrames();
		if (!drawTextBetweenFrames) {
			redrawFrames = false;
		}
	} else {
		drawCard();
	}
}
//P/T BOX AVOIDANCE
//Rules text only has to stay clear of the P/T box where the two actually meet, so writeText() narrows just those lines.
var writtenPTFrameAreas = '[]';
const visibleImageAreas = new Map();
//The part of an image that isn't (nearly) transparent, as fractions of its size. Null if there is none.
function getVisibleImageArea(image) {
	if (!image || !image.complete || !image.naturalWidth) {
		return null;
	}
	if (!visibleImageAreas.has(image.src)) {
		var area = {left:0, top:0, right:1, bottom:1};
		try {
			const scale = Math.min(1, 1000 / Math.max(image.naturalWidth, image.naturalHeight));
			const canvas = document.createElement('canvas');
			canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
			canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
			const context = canvas.getContext('2d');
			context.drawImage(image, 0, 0, canvas.width, canvas.height);
			const pixels = context.getImageData(0, 0, canvas.width, canvas.height).data;
			var left = canvas.width, top = canvas.height, right = 0, bottom = 0;
			for (var y = 0; y < canvas.height; y ++) {
				for (var x = 0; x < canvas.width; x ++) {
					if (pixels[(y * canvas.width + x) * 4 + 3] > 127) {
						left = Math.min(left, x);
						right = Math.max(right, x + 1);
						top = Math.min(top, y);
						bottom = Math.max(bottom, y + 1);
					}
				}
			}
			area = right > left ? {left:left / canvas.width, top:top / canvas.height, right:right / canvas.width, bottom:bottom / canvas.height} : null;
		} catch (error) {
			//pixels can't be read (image from another site): use the whole image
		}
		visibleImageAreas.set(image.src, area);
	}
	return visibleImageAreas.get(image.src);
}
//Where the card's P/T frames are, in card fractions
function getPTFrameAreas() {
	var areas = [];
	(card.frames || []).forEach(frame => {
		if (!(frame.name || '').toLowerCase().includes('power/toughness') || frame.erase || frame.opacity == 0) {
			return;
		}
		const visible = getVisibleImageArea(frame.image);
		if (visible) {
			const bounds = frame.bounds || {};
			const width = bounds.width || 1;
			const height = bounds.height || 1;
			areas.push({
				left: (bounds.x || 0) + visible.left * width,
				right: (bounds.x || 0) + visible.right * width,
				top: (bounds.y || 0) + visible.top * height,
				bottom: (bounds.y || 0) + visible.bottom * height
			});
		}
	});
	return areas;
}
function isPTText(textObject) {
	return /power\/toughness|\bpt\b/i.test(textObject.name || '');
}
//Areas the given textbox has to flow around, in pixels relative to the textbox. Only those in its bottom right corner count.
function getTextObstacles(textObject) {
	if (textObject.oneLine || textObject.manaCost || textObject.vertical || textObject.rotation || textObject.arcRadius || isPTText(textObject)) {
		return [];
	}
	var areas = getPTFrameAreas();
	const hasPTFrame = areas.length > 0;
	if (['planeswalkerBorderless', 'planeswalkerTallBorderless', 'planeswalkerNeoSamurai'].includes(card.version)) {
		areas.push({left:1200/1500, right:1428/1500, top:1847/2100, bottom:1988/2100}); //the loyalty shield
	}
	//P/T without a box of its own: printed on the frame, or the small P/T of a card's other side
	Object.values(card.text || {}).forEach(item => {
		const text = (item.text || '').replace(/{[^}]*}/g, '').trim();
		if (!text || !item.oneLine || !isPTText(item) || (hasPTFrame && /power\/toughness/i.test(item.name))) {
			return;
		}
		textContext.save();
		textContext.font = (item.fontStyle || '') + scaleHeight(item.size || 0.038) + 'px ' + (item.font || 'mplantin');
		const width = Math.min(textContext.measureText(text).width / card.width, item.width || 1);
		textContext.restore();
		const space = (item.width || 1) - width;
		const left = (item.x || 0) + (item.align == 'right' ? space : item.align == 'center' ? space / 2 : 0);
		const center = (item.y || 0) + (item.height || 1) / 2;
		const halfHeight = (item.size || 0.038) / 2;
		areas.push({left:left, right:left + width, top:center - halfHeight, bottom:center + halfHeight});
	});
	if (card.version == 'battleBorderless') {
		areas.push({left:1885/2100, right:2045/2100, top:1300/1500, bottom:1466/1500}); //the defense symbol
	}
	const boxX = textObject.x || 0;
	const boxY = textObject.y || 0;
	const boxWidth = textObject.width || 1;
	const boxHeight = textObject.height || 1;
	return areas.filter(area => {
		return area.left > boxX + boxWidth / 2 && area.left < boxX + boxWidth
			&& (area.top + area.bottom) / 2 > boxY + boxHeight / 2 && area.top < boxY + boxHeight;
	}).map(area => ({
		left: scaleWidth(area.left - boxX),
		top: scaleHeight(area.top - boxY),
		bottom: scaleHeight(area.bottom - boxY)
	}));
}
var justifyWidth = 90;
let manaSymbolsToRender = [];
//Split CJK characters individually so Japanese/Chinese text can wrap per-character
function splitCJKCharacters(splitText) {
	var result = [];
	for (var i = 0; i < splitText.length; i++) {
		var segment = splitText[i];
		if (segment.includes('{') || segment === ' ') {
			result.push(segment);
		} else if (/[\u3000-\u9FFF\uF900-\uFAFF]/.test(segment)) {
			for (var j = 0; j < segment.length; j++) {
				result.push(segment[j]);
			}
		} else {
			result.push(segment);
		}
	}
	return result;
}
//Pre-scan ruby codes to find the smallest annotation size needed so all ruby text is consistent
function prescanRubySize(splitText, textObject, ctx, textSize, fontStyle, font, fontExt) {
	var annSize = textObject.vertical ? textSize * 0.35 : textSize * 0.5;
	for (var i = 0; i < splitText.length; i++) {
		var word = splitText[i];
		if (!word || !word.toLowerCase().startsWith('{ruby:')) { continue; }
		var parts = word.replace(/[{}]/g, '').split(':');
		var base = parts[1] || '';
		var annotation = parts[2] || '';
		if (base.length == 0) { continue; }
		if (textObject.vertical) {
			var charsPerBase = Math.ceil(annotation.length / base.length);
			for (var j = 0; j < base.length; j++) {
				var charCount = Math.min(charsPerBase, annotation.length - j * charsPerBase);
				if (charCount > 0) {
					annSize = Math.min(annSize, textSize / charCount);
				}
			}
		} else {
			var baseWidth = ctx.measureText(base).width;
			ctx.font = fontStyle + annSize + 'px ' + font + fontExt;
			var annWidth = ctx.measureText(annotation).width;
			if (annWidth > baseWidth && baseWidth > 0) {
				annSize = Math.min(annSize, annSize * (baseWidth / annWidth));
			}
			ctx.font = fontStyle + textSize + 'px ' + font + fontExt;
		}
	}
	return annSize;
}
//Draw ruby text (base with annotation above or to the right)
function drawRubyText(word, textObject, ctx, paragraphCtx, lineCanvas, annSize, state, opts) {
	var parts = word.replace(/[{}]/g, '').split(':');
	var base = parts[1] || '';
	var annotation = parts[2] || '';
	var savedFont = ctx.font;
	if (textObject.vertical) {
		drawRubyVertical(base, annotation, ctx, paragraphCtx, lineCanvas, annSize, state, opts, savedFont);
	} else {
		drawRubyHorizontal(base, annotation, ctx, paragraphCtx, lineCanvas, annSize, state, opts, savedFont);
	}
}
//Vertical ruby: base chars stacked top-to-bottom, annotation to the right
function drawRubyVertical(base, annotation, ctx, paragraphCtx, lineCanvas, annSize, state, opts, savedFont) {
	var charsPerBase = Math.ceil(annotation.length / base.length);
	for (var i = 0; i < base.length; i++) {
		var baseChar = base[i];
		var annStart = i * charsPerBase;
		var annChars = annotation.substring(annStart, Math.min(annStart + charsPerBase, annotation.length));
		//Flush line before drawing next base character
		if (i > 0) {
			var hAdj = 0;
			if (opts.textAlign == 'center') { hAdj = (opts.textWidth - state.currentX) / 2; }
			else if (opts.textAlign == 'right') { hAdj = opts.textWidth - state.currentX; }
			if (state.currentX > state.widestLineWidth) { state.widestLineWidth = state.currentX; }
			paragraphCtx.drawImage(lineCanvas, hAdj, state.currentY);
			state.lineY = 0;
			ctx.clearRect(0, 0, lineCanvas.width, lineCanvas.height);
			state.currentX = opts.startingCurrentX;
			state.currentY += opts.textSize + state.newLineSpacing;
			state.newLineSpacing = (textObject.lineSpacing || 0) * opts.textSize;
		}
		//Draw base character
		var baseCharWidth = ctx.measureText(baseChar).width;
		var baseY = opts.canvasMargin + opts.textSize * opts.textFontHeightRatio + state.lineY;
		if (opts.textOutlineWidth >= 1) { ctx.strokeText(baseChar, state.currentX + opts.canvasMargin, baseY); }
		ctx.fillText(baseChar, state.currentX + opts.canvasMargin, baseY);
		//Draw annotation chars to the right, centered vertically
		if (annChars.length > 0) {
			ctx.font = opts.textFontStyle + annSize + 'px ' + opts.textFont + opts.textFontExtension;
			var annX = state.currentX + opts.canvasMargin + baseCharWidth;
			var totalAnnH = annChars.length * annSize;
			var baseTopY = opts.canvasMargin + state.lineY;
			var annStartY = baseTopY + (opts.textSize - totalAnnH) / 2 + annSize * opts.textFontHeightRatio - opts.textSize * 0.08;
			for (var j = 0; j < annChars.length; j++) {
				var charY = annStartY + j * annSize;
				if (opts.textOutlineWidth >= 1) { ctx.strokeText(annChars[j], annX, charY); }
				ctx.fillText(annChars[j], annX, charY);
			}
			ctx.font = savedFont;
		}
		state.currentX += baseCharWidth;
	}
}
//Horizontal ruby: annotation drawn above base text, evenly distributed
function drawRubyHorizontal(base, annotation, ctx, paragraphCtx, lineCanvas, annSize, state, opts, savedFont) {
	var baseWidth = ctx.measureText(base).width;
	ctx.font = opts.textFontStyle + annSize + 'px ' + opts.textFont + opts.textFontExtension;
	var annWidth = ctx.measureText(annotation).width;
	ctx.font = savedFont;
	var totalWidth = Math.max(baseWidth, annWidth);
	//Wrap to new line if needed
	if (totalWidth + state.currentX >= opts.textWidth && opts.textArcRadius == 0 && !opts.textOneLine) {
		var hAdj = 0;
		if (opts.textAlign == 'center') { hAdj = (opts.textWidth - state.currentX) / 2; }
		else if (opts.textAlign == 'right') { hAdj = opts.textWidth - state.currentX; }
		if (state.currentX > state.widestLineWidth) { state.widestLineWidth = state.currentX; }
		paragraphCtx.drawImage(lineCanvas, hAdj, state.currentY);
		state.lineY = 0;
		ctx.clearRect(0, 0, lineCanvas.width, lineCanvas.height);
		state.currentX = opts.startingCurrentX;
		state.currentY += opts.textSize + state.newLineSpacing;
		state.newLineSpacing = (textObject.lineSpacing || 0) * opts.textSize;
	}
	var baseOffsetX = (totalWidth - baseWidth) / 2;
	var baseY = opts.canvasMargin + opts.textSize * opts.textFontHeightRatio + state.lineY;
	//Position annotation using font metrics for zero-gap placement
	var baseMetrics = ctx.measureText(base);
	var baseFontAscent = baseMetrics.fontBoundingBoxAscent || opts.textSize * opts.textFontHeightRatio;
	ctx.font = opts.textFontStyle + annSize + 'px ' + opts.textFont + opts.textFontExtension;
	var annMetrics = ctx.measureText(annotation);
	var annFontDescent = annMetrics.fontBoundingBoxDescent || annSize * 0.1;
	var annY = baseY - baseFontAscent - annFontDescent;
	//Distribute annotation chars evenly when base is wider
	if (annotation.length > 1 && baseWidth > annWidth) {
		var charWidths = [];
		var totalCharWidth = 0;
		for (var i = 0; i < annotation.length; i++) {
			var w = ctx.measureText(annotation[i]).width;
			charWidths.push(w);
			totalCharWidth += w;
		}
		var spacing = (baseWidth - totalCharWidth) / (annotation.length + 1);
		var drawX = state.currentX + opts.canvasMargin + baseOffsetX + spacing;
		for (var i = 0; i < annotation.length; i++) {
			if (opts.textOutlineWidth >= 1) { ctx.strokeText(annotation[i], drawX, annY); }
			ctx.fillText(annotation[i], drawX, annY);
			drawX += charWidths[i] + spacing;
		}
	} else {
		var annOffsetX = (totalWidth - annWidth) / 2;
		if (opts.textOutlineWidth >= 1) { ctx.strokeText(annotation, state.currentX + opts.canvasMargin + annOffsetX, annY); }
		ctx.fillText(annotation, state.currentX + opts.canvasMargin + annOffsetX, annY);
	}
	ctx.font = savedFont;
	//Draw base text
	if (opts.textOutlineWidth >= 1) { ctx.strokeText(base, state.currentX + opts.canvasMargin + baseOffsetX, baseY); }
	ctx.fillText(base, state.currentX + opts.canvasMargin + baseOffsetX, baseY);
	state.currentX += totalWidth;
}
var writtenTextHeight = 0; //of the last text, without the space around it
const lineMeasureContext = document.createElement('canvas').getContext('2d'); //for texts that are only measured
//Returns the text size that was used
function writeText(textObject, targetContext, maximumSize = Infinity) {
	manaSymbolsToRender = [];
	//Most bits of info about text loaded, with defaults when needed
	var textX = scaleX(textObject.x) || scaleX(0);
	var textY = scaleY(textObject.y) || scaleY(0);
	var textWidth = scaleWidth(textObject.width) || scaleWidth(1);
	var textHeight = scaleHeight(textObject.height) || scaleHeight(1);
	var startingTextSize = Math.min(scaleHeight(textObject.size) || scaleHeight(0.038), maximumSize);
	var textFontHeightRatio = 0.7;
	var textBounded = textObject.bounded || true;
	var textOneLine = textObject.oneLine || false;
	var textManaCost = textObject.manaCost || false;
	var textAllCaps = textObject.allCaps || false;
	var textManaSpacing = scaleWidth(textObject.manaSpacing) || 0;
	//Buffers the canvases accordingly
	var canvasMargin = 300;
	paragraphCanvas.width = textWidth + 2 * canvasMargin;
	paragraphCanvas.height = textHeight + 2 * canvasMargin;
	lineCanvas.width = textWidth + 2 * canvasMargin;
	lineCanvas.height = startingTextSize + 2 * canvasMargin;
	//Preps the text string
	var splitString = '6GJt7eL8';
	var rawText = textObject.text
	if (document.querySelector('#hide-reminder-text').checked && textObject.name && textObject.name != 'Title' && textObject.name != 'Type' && textObject.name != 'Mana Cost' && textObject.name != 'Power/Toughness') {
		var rulesText = rawText;
		var flavorText = '';
		var flavorIndex = rawText.indexOf('{flavor}') || rawText.indexOf('///');
		if (flavorIndex >= 0) {
			flavorText = rawText.substring(flavorIndex);
			rulesText = rawText.substring(0, flavorIndex);
		}

		rulesText = rulesText.replace(/ ?{i}\([^\)]+\){\/i}/g, '');

		rawText = rulesText + flavorText;
	} else if (document.querySelector('#italicize-reminder-text').checked && textObject.name && textObject.name != 'Title' && textObject.name != 'Type' && textObject.name != 'Mana Cost' && textObject.name != 'Power/Toughness') {
		var rulesText = rawText;
		var flavorText = '';
		var flavorIndex = rawText.indexOf('{flavor}') || rawText.indexOf('///');
		if (flavorIndex >= 0) {
			flavorText = rawText.substring(flavorIndex);
			rulesText = rawText.substring(0, flavorIndex);
		}

		rulesText = rulesText.replace(/\(([^)]+)\)/g, '{i}($1){/i}');

		rawText = rulesText + flavorText;
	}
	if (textAllCaps) {
		rawText = rawText.toUpperCase();
	}
	if ((textObject.name == 'wizards' || textObject.name == 'copyright') && params.get('copyright') != null && (params.get('copyright') != '' || card.margins)) {
		rawText = params.get('copyright'); //so people using CC for custom card games without WotC's IP can customize their copyright info
		if (rawText == 'none') { rawText = ''; }
	}
	if (rawText.toLowerCase().includes('{cardname}') || rawText.toLowerCase().includes('~')) {
		rawText = rawText.replace(/{cardname}|~/ig, getInlineCardName());
	}
	if (document.querySelector('#info-artist').value == '') {
		rawText = rawText.replace('\uFFEE{savex2}{elemidinfo-artist}', '');
	}
	if (rawText.includes('///')) {
		rawText = rawText.replace(/\/\/\//g, '{flavor}');
	}
	if (rawText.includes('//')) {
		rawText = rawText.replace(/\/\//g, '{lns}');
	}

	if (card.version == 'pokemon') {
		rawText = rawText.replace(/{flavor}/g, '{oldflavor}{fontsize-20}{fontgillsansbolditalic}');
	} else if (card.version == 'dossier') {
		rawText = rawText.replace(/{flavor}(.*)/g, function(v) { return '{/indent}{lns}{bar}{lns}{fixtextalign}' + v.replace(/{flavor}/g, '').toUpperCase(); });
	} else if (!card.showsFlavorBar) {
		rawText = rawText.replace(/{flavor}/g, '{oldflavor}');
	}

	if (textObject.font == 'saloongirl') {
		rawText = rawText.replace(/\*/g, '{fontbelerenbsc}*{fontsaloongirl}');
	}
	rawText = rawText.replace(/ - /g, ' — ');
	var splitText = rawText.replace(/\n/g, '{line}').replace(/{-}/g, '\u2014').replace(/{divider}/g, '{/indent}{lns}{bar}{lns}{fixtextalign}');
	if (rawText.trim().startsWith('{flavor}') || rawText.trim().startsWith('{oldflavor}')) {
		splitText = splitText.replace(/{flavor}/g, '{i}').replace(/{oldflavor}/g, '{i}');
	} else {
		splitText = splitText.replace(/{flavor}/g, '{/indent}{lns}{bar}{lns}{fixtextalign}{i}').replace(/{oldflavor}/g, '{/indent}{lns}{lns}{up30}{i}');
	}
	splitText = splitText.replace(/{/g, splitString + '{').replace(/}/g, '}' + splitString).replace(/ /g, splitString + ' ' + splitString).split(splitString);

	splitText = splitText.filter(item => item);
	splitText = splitCJKCharacters(splitText);
	if (textObject.manaCost) {
		splitText = splitText.filter(item => item != ' ');
	}
	if (textObject.vertical) {
		newSplitText = [];
		splitText.forEach((item, index) => {
			if (item.includes('{') && item.includes('}')) {
				newSplitText.push(item, '{lns}');
			} else if (item == ' ') {
				newSplitText.push(`{down${scaleHeight(0.01)}}`);
			} else {
				item.split('').forEach(char => {
					if (char == '’') {
						newSplitText.push(`{right${startingTextSize * 0.6}}`, '’', '{lns}', `{up${startingTextSize * 0.75}}`);
					} else if (textManaCost && index == splitText.length-1) {
						newSplitText.push(char);
					} else {
						newSplitText.push(char, '{lns}');
					}
				});
				// newSplitText = newSplitText.concat(item.split(''));
			}
		});
		splitText = newSplitText;
	}
	// if (textManaCost && textObject.arcStart > 0) {
	// 	splitText.reverse();
	// }
	splitText.push('');
	//Manages the redraw loop
	var drawingText = true;
	//Each size is first tried with full lines. Only if those run into the P/T box, it's tried again with the lines next to the box narrowed.
	const obstacles = targetContext == textContext ? getTextObstacles(textObject) : [];
	var narrowLines = false;
	//Repeatedly tries to draw the text at smaller and smaller sizes until it fits
	outerloop: while (drawingText) {
		//Rest of the text info loaded that may have been changed by a previous attempt at drawing the text
		var textColor = textObject.color || 'black';
		if (textObject.conditionalColor != undefined) {
			var codeParams = textObject.conditionalColor.split(":");
			const tagParts = codeParams[0].split(",");
		    const colorToApply = codeParams[1];

		    for (let part of tagParts) {

		        // Split into frame name + mask rules
		        const [rawFrameName, ...maskRuleParts] = part.split("*");
		        const frameName = rawFrameName.replace(/_/g, " ").toLowerCase();

		        const positiveMasks = [];
		        const negativeMasks = [];

		        for (let rule of maskRuleParts) {
		            if (!rule) continue;
		            if (rule.startsWith("!")) {
		                negativeMasks.push(rule.substring(1).replace(/_/g, " ").toLowerCase());
		            } else {
		                positiveMasks.push(rule.replace(/_/g, " ").toLowerCase());
		            }
		        }

		        const matchingFrames = card.frames.filter(f =>
		            f.name.toLowerCase().includes(frameName)
		        );

		        for (const frame of matchingFrames) {
		            const masks = frame.masks || [];

		            // --------------------------------------
		            // SPECIAL RULE:
		            // If NO masks → always match immediately
		            // --------------------------------------
		            if (masks.length === 0) {
		                textColor = colorToApply;
		                lineContext.fillStyle = textColor;
		                continue;
		            }

		            const maskNames = masks.map(m => m.name.toLowerCase());

		            // --- Positive mask rules -------------------------
		            let passesPositive = true;

		            if (positiveMasks.length > 0) {
		                passesPositive = positiveMasks.every(pos =>
		                    maskNames.some(mask => mask.includes(pos))
		                );
		            }

		            if (!passesPositive) continue;

		            // --- Negative mask rules -------------------------
		            let passesNegative = true;

		            if (negativeMasks.length > 0) {
		                passesNegative = negativeMasks.every(neg =>
		                    !maskNames.some(mask => mask.includes(neg))
		                );
		            }

		            if (!passesNegative) continue;

		            // All conditions passed
		            textColor = colorToApply;
		        }
		    }
		}
		var textFont = textObject.font || 'mplantin';
		FontLoadTracker.track(textFont);
		var textAlign = textObject.align || 'left';
		var textJustify = textObject.justify || 'left';
		var textShadowColor = textObject.shadow || 'black';
		var textShadowOffsetX = scaleWidth(textObject.shadowX) || 0;
		var textShadowOffsetY = scaleHeight(textObject.shadowY) || 0;
		var textShadowBlur = scaleHeight(textObject.shadowBlur) || 0;
		var textArcRadius = scaleHeight(textObject.arcRadius) || 0;
		var manaSymbolColor = textObject.manaSymbolColor || null;
		var textRotation = textObject.rotation || 0;
		if (textArcRadius > 0) {
			//Buffers the canvases accordingly
			var canvasMargin = 300 + textArcRadius;
			paragraphCanvas.width = textWidth + 2 * canvasMargin;
			paragraphCanvas.height = textHeight + 2 * canvasMargin;
			lineCanvas.width = textWidth + 2 * canvasMargin;
			lineCanvas.height = startingTextSize + 2 * canvasMargin;
		}
		var textArcStart = textObject.arcStart || 0;
		//Variables for tracking text position/size/font
		var currentX = 0;
		var startingCurrentX = 0;
		var currentY = 0;
		var lineY = 0;
		var newLine = false;
		var textFontExtension = '';
		var textFontStyle = textObject.fontStyle || '';
		var manaPlacementCounter = 0;
		var realTextAlign = textAlign;
		savedRollYPosition = null;
		var savedRollColor = 'black';
		var drawToPrePTCanvas = false;
		var widestLineWidth = 0;
		//variables that track various... things?
		var textSize = startingTextSize;
		var newLineSpacing = (textObject.lineSpacing || 0) * textSize;
		var ptShift = [0, 0];
		var permaShift = [0, 0];
		var fillJustify = false;
		var writtenLines = [];
		var lineRight = 0; //where the visible part of the current line ends
		//Finish prepping canvases
		paragraphContext.clearRect(0, 0, paragraphCanvas.width, paragraphCanvas.height);
		lineContext.clearRect(0, 0, lineCanvas.width, lineCanvas.height);
		lineContext.letterSpacing = (scaleWidth(textObject.kerning) || 0) + 'px';
		// if (textFont == 'goudymedieval') {
		// 	lineCanvas.style.letterSpacing = '3.5px';
		// }
		textSize += parseInt(textObject.fontSize || '0');
		lineContext.font = textFontStyle + textSize + 'px ' + textFont + textFontExtension;
		lineContext.fillStyle = textColor;
		lineContext.shadowColor = textShadowColor;
		lineContext.shadowOffsetX = textShadowOffsetX;
		lineContext.shadowOffsetY = textShadowOffsetY;
		lineContext.shadowBlur = textShadowBlur;
		lineContext.strokeStyle = textObject.outlineColor || 'black';
		var textOutlineWidth = scaleHeight(textObject.outlineWidth) || 0;
		var textLineCap = textObject.lineCap || 'round';
		var textLineJoin = textObject.lineJoin || 'round';
		var hideBottomInfoBorder = card.hideBottomInfoBorder || false;
		if (hideBottomInfoBorder && ['midLeft', 'topLeft', 'note', 'bottomLeft', 'wizards', 'bottomRight', 'rarity'].includes(textObject.name)) {
			textOutlineWidth = 0;
		}
		lineContext.lineWidth = textOutlineWidth;
		lineContext.lineCap = textLineCap;
		lineContext.lineJoin = textLineJoin;
		var rubyGlobalAnnSize = prescanRubySize(splitText, textObject, lineContext, textSize, textFontStyle, textFont, textFontExtension);
		//Begin looping through words/codes
		innerloop: for (word of splitText) {
			var wordToWrite = word;
			//How far the current line may reach
			function getLineLimit() {
				var limit = textWidth;
				if (narrowLines) {
					obstacles.forEach(obstacle => {
						if (currentY + textSize * 0.95 > obstacle.top && currentY < obstacle.bottom) {
							limit = Math.min(limit, obstacle.left - textSize * 0.2);
						}
					});
				}
				return limit;
			}
			//Moves the finished line to the paragraph and starts the next one
			function finishLine() {
				var horizontalAdjust = 0
				if (textAlign == 'center') {
					horizontalAdjust = (textWidth - currentX) / 2;
				} else if (textAlign == 'right') {
					horizontalAdjust = textWidth - currentX;
				}
				//next to the P/T box, only move the line as far as there is room
				horizontalAdjust = Math.min(horizontalAdjust, Math.max(0, getLineLimit() - currentX));
				writtenLines.push({top:currentY, bottom:currentY + textSize * 0.95, right:lineRight > 0 ? horizontalAdjust + lineRight : 0, gap:textSize * 0.2});
				lineRight = 0;
				if (currentX > widestLineWidth) {
					widestLineWidth = currentX;
				}
				if (manaSymbolsToRender.length > 0) {
					renderManaSymbols();
				}
				paragraphContext.drawImage(lineCanvas, horizontalAdjust, currentY);
				lineY = 0;
				lineContext.clearRect(0, 0, lineCanvas.width, lineCanvas.height);
				// boxes for 'roll a d20' cards
				if (savedRollYPosition != null && (newLineSpacing != 0 || !(newLine && !textOneLine))) {
					if (savedRollYPosition != -1) {
						paragraphContext.globalCompositeOperation = 'destination-over';
						paragraphContext.globalAlpha = 0.25;
						paragraphContext.fillStyle = savedRollColor;
						paragraphContext.fillRect(canvasMargin - textSize * 0.1, savedRollYPosition + canvasMargin - textSize * 0.28, paragraphCanvas.width - 2 * canvasMargin + textSize * 0.2, currentY - savedRollYPosition + textSize * 1.3);
						paragraphContext.globalCompositeOperation = 'source-over';
						paragraphContext.globalAlpha = 1;
						savedRollYPosition = -1;
					} else {
						savedRollYPosition = null;
					}
				}
				//reset
				currentX = startingCurrentX;
				currentY += textSize + newLineSpacing;
				newLineSpacing = (textObject.lineSpacing || 0) * textSize;
				newLine = false;
			}
			if (wordToWrite.includes('{') && wordToWrite.includes('}') || textManaCost || savedFont) {
				var possibleCode = wordToWrite.toLowerCase().replace('{', '').replace('}', '');
				wordToWrite = null;
				if (possibleCode == 'line') {
					newLine = true;
					startingCurrentX = 0;
					newLineSpacing = textSize * 0.35;
				} else if (possibleCode == 'lns' || possibleCode == 'linenospace') {
					newLine = true;
				} else if (possibleCode == 'bullet' || possibleCode == '•') {
					wordToWrite = '•';
				} else if (possibleCode == 'bar') {
					var barWidth = textWidth * 0.96;
					var barHeight = scaleHeight(0.03);
					var barImageName = 'bar';
					var barDistance = 0;
					realTextAlign = textAlign;
					textAlign = 'left';
					if (card.version == 'cartoony') {
						barImageName = 'cflavor';
						barWidth = scaleWidth(0.8547);
						barHeight = scaleHeight(0.0458);
						barDistance = -0.23;
						newLineSpacing = textSize * -0.23;
						textSize -= scaleHeight(0.0086);
					}
					var barLimit = getLineLimit();
					barWidth = Math.min(barWidth, barLimit * 0.96);
					lineRight = (barLimit + barWidth) / 2;
					lineContext.drawImage(getManaSymbol(barImageName).image, canvasMargin + (barLimit - barWidth) / 2, canvasMargin + barDistance * textSize, barWidth, barHeight);
				} else if (possibleCode == 'i') {
					if (textFont == 'gilllsans' || textFont == 'neosans') {
						textFontExtension = 'italic';
					} else if (textFont == 'mplantin') {
						textFontExtension = 'i';
						textFontStyle = textFontStyle.replace('italic ', '');
					} else {
						textFontExtension = '';
						if (!textFontStyle.includes('italic')) {textFontStyle += 'italic ';}
					}
					lineContext.font = textFontStyle + textSize + 'px ' + textFont + textFontExtension;
				} else if (possibleCode == '/i') {
					textFontExtension = '';
					textFontStyle = textFontStyle.replace('italic ', '');
					lineContext.font = textFontStyle + textSize + 'px ' + textFont + textFontExtension;
				} else if (possibleCode == 'bold') {
					if (textFont == 'gillsans') {
						textFontExtension = 'bold';
					} else {
						if (!textFontStyle.includes('bold')) {textFontStyle += 'bold ';}
					}
					lineContext.font = textFontStyle + textSize + 'px ' + textFont + textFontExtension;
				} else if (possibleCode == '/bold') {
					if (textFont == 'gillsans') {
						textFontExtension = '';
					} else {
						textFontStyle = textFontStyle.replace('bold ', '');
					}
					lineContext.font = textFontStyle + textSize + 'px ' + textFont + textFontExtension;
				} else if (possibleCode == 'left') {
					textAlign = 'left';
				} else if (possibleCode == 'center') {
					textAlign = 'center';
				} else if (possibleCode == 'right') {
					textAlign = 'right';
				} else if (possibleCode == 'justify-left') {
					textJustify = 'left';
				} else if (possibleCode == 'justify-center') {
					textJustify = 'center';
				} else if (possibleCode == 'justify-right') {
					textJustify = 'right';
				} else if (possibleCode.startsWith('ruby:')) {
					var rubyState = {currentX:currentX, currentY:currentY, lineY:lineY, widestLineWidth:widestLineWidth, newLineSpacing:newLineSpacing};
					drawRubyText(word, textObject, lineContext, paragraphContext, lineCanvas, rubyGlobalAnnSize, rubyState, {
						textSize:textSize, textFontStyle:textFontStyle, textFont:textFont, textFontExtension:textFontExtension,
						textFontHeightRatio:textFontHeightRatio, textAlign:textAlign, textWidth:getLineLimit(), textArcRadius:textArcRadius,
						textOneLine:textOneLine, textOutlineWidth:textOutlineWidth, canvasMargin:canvasMargin, startingCurrentX:startingCurrentX
					});
					currentX = rubyState.currentX; currentY = rubyState.currentY; lineY = rubyState.lineY;
					widestLineWidth = rubyState.widestLineWidth; newLineSpacing = rubyState.newLineSpacing;
					lineRight = currentX;
					wordToWrite = null;
				} else if (possibleCode.includes('conditionalcolor')) {
				    const codeParams = possibleCode.split(":");
				    const tagParts = codeParams[1].split(",");
				    const colorToApply = codeParams[2];

				    for (let part of tagParts) {

				        // Split into frame name + mask rules
				        const [rawFrameName, ...maskRuleParts] = part.split("*");
				        const frameName = rawFrameName.replace(/_/g, " ").toLowerCase();

				        const positiveMasks = [];
				        const negativeMasks = [];

				        for (let rule of maskRuleParts) {
				            if (!rule) continue;
				            if (rule.startsWith("!")) {
				                negativeMasks.push(rule.substring(1).replace(/_/g, " ").toLowerCase());
				            } else {
				                positiveMasks.push(rule.replace(/_/g, " ").toLowerCase());
				            }
				        }

				        const matchingFrames = card.frames.filter(f =>
				            f.name.toLowerCase().includes(frameName)
				        );

				        for (const frame of matchingFrames) {
				            const masks = frame.masks || [];

				            // --------------------------------------
				            // SPECIAL RULE:
				            // If NO masks → always match immediately
				            // --------------------------------------
				            if (masks.length === 0) {
				                textColor = colorToApply;
				                lineContext.fillStyle = textColor;
				                continue;
				            }

				            const maskNames = masks.map(m => m.name.toLowerCase());

				            // --- Positive mask rules -------------------------
				            let passesPositive = true;

				            if (positiveMasks.length > 0) {
				                passesPositive = positiveMasks.every(pos =>
				                    maskNames.some(mask => mask.includes(pos))
				                );
				            }

				            if (!passesPositive) continue;

				            // --- Negative mask rules -------------------------
				            let passesNegative = true;

				            if (negativeMasks.length > 0) {
				                passesNegative = negativeMasks.every(neg =>
				                    !maskNames.some(mask => mask.includes(neg))
				                );
				            }

				            if (!passesNegative) continue;

				            // All conditions passed
				            textColor = colorToApply;
				            lineContext.fillStyle = textColor;
				        }
				    }
				} else if (possibleCode.includes('fontcolor')) {
					textColor = possibleCode.replace('fontcolor', '');
					lineContext.fillStyle = textColor;
				} else if (possibleCode.includes('fontsize')) {
					if (possibleCode.slice(-2) === "pt") {
						textSize = (parseInt(possibleCode.replace('fontsize', '').replace('pt', '')) * 600 / 72) || 0;
					} else {
						textSize += parseInt(possibleCode.replace('fontsize', '')) || 0;
					}
					lineContext.font = textFontStyle + textSize + 'px ' + textFont + textFontExtension;
				} else if (possibleCode.includes('font') || savedFont) {
					textFont = word.replace('{font', '').replace('}', '');
					if (savedFont) {
						textFont = savedFont;
						wordToWrite = word;
					}
					FontLoadTracker.track(textFont);
					textFontExtension = '';
					textFontStyle = '';
					lineContext.font = textFontStyle + textSize + 'px ' + textFont + textFontExtension;
					savedFont = null;
				} else if (possibleCode.includes('outlinecolor')) {
					lineContext.strokeStyle = possibleCode.replace('outlinecolor', '');
				} else if (possibleCode.includes('outline')) {
					textOutlineWidth = parseInt(possibleCode.replace('outline', ''));
					lineContext.lineWidth = textOutlineWidth;
				} else if (possibleCode.includes('linecap')) {
					lineContext.lineCap = possibleCode.replace('linecap', '').trim();
				} else if (possibleCode.includes('linejoin')) {
					lineContext.lineJoin = possibleCode.replace('linejoin', '').trim();
				} else if (possibleCode.includes('upinline')) {
					lineY -= parseInt(possibleCode.replace('upinline', '')) || 0;
				} else if (possibleCode.substring(0, 2) == 'up' && possibleCode != 'up') {
					currentY -= parseInt(possibleCode.replace('up', '')) || 0;
				} else if (possibleCode.includes('down')) {
					currentY += parseInt(possibleCode.replace('down', '')) || 0;
				} else if (possibleCode.includes('left')) {
					currentX -= parseInt(possibleCode.replace('left', '')) || 0;
				} else if (possibleCode.includes('right')) {
					currentX += parseInt(possibleCode.replace('right', '')) || 0;
				} else if (possibleCode.includes('shadow')) {
					if (possibleCode.includes('color')) {
						textShadowColor = possibleCode.replace('shadowcolor', '');
						lineContext.shadowColor = textShadowColor;
					} else if (possibleCode.includes('blur')) {
						textShadowBlur = parseInt(possibleCode.replace('shadowblur', '')) || 0;
						lineContext.shadowBlur = textShadowBlur
					} else if (possibleCode.includes('shadowx')) {
						textShadowOffsetX = parseInt(possibleCode.replace('shadowx', '')) || 0;
						lineContext.shadowOffsetX = textShadowOffsetX;
					} else if (possibleCode.includes('shadowy')) {
						textShadowOffsetY = parseInt(possibleCode.replace('shadowy', '')) || 0;
						lineContext.shadowOffsetY = textShadowOffsetY;
					} else {
						textShadowOffsetX = parseInt(possibleCode.replace('shadow', '')) || 0;
						textShadowOffsetY = textShadowOffsetX;
						lineContext.shadowOffsetX = textShadowOffsetX;
						lineContext.shadowOffsetY = textShadowOffsetY;
					}
				} else if (possibleCode == 'planechase') {
					var planechaseHeight = textSize * 1.8;
					lineContext.drawImage(getManaSymbol('chaos').image, currentX + canvasMargin, canvasMargin, planechaseHeight * 1.2, planechaseHeight);
					currentX += planechaseHeight * 1.3;
					startingCurrentX += planechaseHeight * 1.3;
				} else if (possibleCode == 'indent') {
					startingCurrentX += currentX;
					currentY -= 10;
				} else if (possibleCode == '/indent') {
					startingCurrentX = 0;
				} else if (possibleCode.includes('elemid')) {
					if (document.querySelector('#' + word.replace('{elemid', '').replace('}', ''))) {
						wordToWrite = document.querySelector('#' + word.replace('{elemid', '').replace('}', '')).value || '';
					}
					if (word.includes('set')) {
						var bottomTextSubstring = card.bottomInfo.midLeft.text.substring(0, card.bottomInfo.midLeft.text.indexOf('  {savex}')).replace('{elemidinfo-set}', document.querySelector('#info-set').value || '').replace('{elemidinfo-language}', document.querySelector('#info-language').value || '');
						justifyWidth = lineContext.measureText(bottomTextSubstring).width;
					} else if (word.includes('number') && wordToWrite.includes('/') && !['pokemon', '8thPlaytest'].includes(card.version)) {
						fillJustify = true;
						wordToWrite = Array.from(wordToWrite).join(' ');
					}
				} else if (possibleCode == 'savex') {
					savedTextXPosition = currentX;
				} else if (possibleCode == 'loadx') {
					if (savedTextXPosition > currentX) {
						currentX = savedTextXPosition;
					}
				} else if (possibleCode == 'savex2') {
					savedTextXPosition2 = currentX;
				} else if (possibleCode == 'loadx2') {
					if (savedTextXPosition2 > currentX) {
						currentX = savedTextXPosition2;
					}
				} else if (possibleCode.includes('ptshift')) {
					if (card.frames.findIndex(element => element.name.toLowerCase().includes('power/toughness')) >= 0 || card.version.includes('planeswalker') || ['commanderLegends', 'm21', 'mysticalArchive', 'customDualLands', 'feuerAmeiseKaldheim'].includes(card.version)) {
						ptShift[0] = scaleWidth(parseFloat(possibleCode.replace('ptshift', '').split(',')[0]));
						ptShift[1] = scaleHeight(parseFloat(possibleCode.split(',')[1]));
					}
				} else if (possibleCode.includes('rollcolor')) {
					savedRollColor = possibleCode.replace('rollcolor', '') || 'black';
				} else if (possibleCode.includes('roll')) {
					drawTextBetweenFrames = true;
					redrawFrames = true;
					drawToPrePTCanvas = true;
					if (savedRollYPosition == null) {
						savedRollYPosition = currentY;
					} else {
						savedRollYPosition = -1;
					}
					savedFont = textFont;
					lineContext.font = textFontStyle + textSize + 'px ' + 'belerenb' + textFontExtension;
					wordToWrite = possibleCode.replace('roll', '');
				} else if (possibleCode.includes('permashift')) {
					permaShift = [parseFloat(possibleCode.replace('permashift', '').split(',')[0]), parseFloat(possibleCode.split(',')[1])];
				} else if (possibleCode.includes('arcradius')) {
					textArcRadius = parseInt(possibleCode.replace('arcradius', '')) || 0;
				} else if (possibleCode.includes('arcstart')) {
					textArcStart = parseFloat(possibleCode.replace('arcstart', '')) || 0;
				} else if (possibleCode.includes('rotate')) {
					textRotation = parseInt(possibleCode.replace('rotate', '')) % 360;
				} else if (possibleCode === 'manacolordefault') {
					manaSymbolColor = null;
				} else if (possibleCode.includes('manacolor')) {
					manaSymbolColor = possibleCode.replace('manacolor', '') || 'white';
				} else if (possibleCode.includes('fixtextalign')) {
					textAlign = realTextAlign;
				} else if (possibleCode.includes('kerning')) {
					lineContext.letterSpacing = possibleCode.replace('kerning', '') + 'px';
					lineContext.font = lineContext.font; //necessary for the letterspacing update to be recognized
				} else if (getManaSymbol(possibleCode.replaceAll('/', '')) != undefined || getManaSymbol(possibleCode.replaceAll('/', '').split('').reverse().join('')) != undefined) {
					var possibleCode = possibleCode.replaceAll('/', '');
					var manaSymbol;
					// Add symbol to render queue without drawing immediately
					if (textObject.manaPrefix && 
						(getManaSymbol(textObject.manaPrefix + possibleCode) != undefined || getManaSymbol(textObject.manaPrefix + possibleCode.split('').reverse().join('')) != undefined)) {
						manaSymbol = getManaSymbol(textObject.manaPrefix + possibleCode) || getManaSymbol(textObject.manaPrefix + possibleCode.split('').reverse().join(''));
					} else {
						if (possibleCode == 'brush' && textColor == 'white') {
							possibleCode = 'whitebrush';
						}
						manaSymbol = getManaSymbol(possibleCode) || getManaSymbol(possibleCode.split('').reverse().join(''));
					} 

					var origManaSymbolColor = manaSymbolColor;
					if (manaSymbol.matchColor && !manaSymbolColor && textColor !== 'black') {
						manaSymbolColor = textColor;
					}

					var manaSymbolSpacing = textSize * 0.04 + textManaSpacing;
					var manaSymbolWidth = manaSymbol.width * textSize * 0.78;
					var manaSymbolHeight = manaSymbol.height * textSize * 0.78;
					//symbols may reach over the end of a line, but not into the P/T box
					var symbolLimit = getLineLimit();
					if (symbolLimit < textWidth && !textObject.manaPlacement && !textObject.manaLayout && currentX > startingCurrentX && currentX + manaSymbolWidth + manaSymbolSpacing * 2 > symbolLimit) {
						newLine = true;
						finishLine();
					}
					var manaSymbolX = currentX + canvasMargin + manaSymbolSpacing;
					var manaSymbolY = canvasMargin + textSize * 0.34 - manaSymbolHeight / 2;
					if (textObject.manaPlacement) {
						manaSymbolX = scaleWidth(textObject.manaPlacement.x[manaPlacementCounter] || 0) + canvasMargin;
						manaSymbolY = canvasMargin;
						currentY = scaleHeight(textObject.manaPlacement.y[manaPlacementCounter] || 0);
						manaPlacementCounter ++;
						newLine = true;
					} else if (textObject.manaLayout) {
						var layoutOption = 0;
						var manaSymbolCount = splitText.length - 1;
						while (textObject.manaLayout[layoutOption].max < manaSymbolCount && layoutOption < textObject.manaLayout.length - 1) {
							layoutOption ++;
						}
						var manaLayout = textObject.manaLayout[layoutOption];
						if (manaLayout.pos[manaPlacementCounter] == undefined) {
							manaLayout.pos[manaPlacementCounter] = [0, 0];
						}
						manaSymbolX = scaleWidth(manaLayout.pos[manaPlacementCounter][0] || 0) + canvasMargin;
						manaSymbolY = canvasMargin;
						currentY = scaleHeight(manaLayout.pos[manaPlacementCounter][1] || 0);
						manaPlacementCounter ++;
						manaSymbolWidth *= manaLayout.size;
						manaSymbolHeight *= manaLayout.size;
						newLine = true;
					}
					if (textObject.manaImageScale) {
						currentX -= (textObject.manaImageScale - 1) * manaSymbolWidth;
						manaSymbolX -= (textObject.manaImageScale - 1) / 2 * manaSymbolWidth;
						manaSymbolY -= (textObject.manaImageScale - 1) / 2 * manaSymbolHeight;
						manaSymbolWidth *= textObject.manaImageScale;
						manaSymbolHeight *= textObject.manaImageScale;
					}
					var backImage = null;
					if (manaSymbol.backs) {
						backImage = getManaSymbol('back' + Math.floor(Math.random() * manaSymbol.backs) + manaSymbol.back).image;
					}
					// Add to render queue
					manaSymbolsToRender.push({
						symbol: manaSymbol,
						x: manaSymbolX,
						y: manaSymbolY, 
						width: manaSymbolWidth,
						height: manaSymbolHeight,
						hasOutline: textOutlineWidth > 0,
						color: manaSymbolColor,
						radius: textArcRadius,
						arcStart: textArcStart,
						currentX: currentX,
						backImage: backImage,
						outlineWidth: textOutlineWidth,
						shadowColor: textShadowColor,
						shadowOffsetX: textShadowOffsetX,
						shadowOffsetY: textShadowOffsetY,
						shadowBlur: textShadowBlur
					});
					currentX += manaSymbolWidth + manaSymbolSpacing * 2;
					lineRight = currentX;

					manaSymbolColor = origManaSymbolColor;
				} else {
					wordToWrite = word;
				}
			}

			function renderManaSymbols() {
				if (manaSymbolsToRender.length === 0) return;

				// Detect Safari browser
				var isSafari = /^((?!chrome|android).)*safari/i.test(navigator.userAgent);

				// Check if any symbols actually need outlines
				var hasAnyOutlines = manaSymbolsToRender.some(symbolData => symbolData.hasOutline);
				
				if (!hasAnyOutlines) {
					// Simple path: no outlines needed, just draw symbols normally
					manaSymbolsToRender.forEach(symbolData => {
						var imageToUse = symbolData.symbol.image;
						var backImageToUse = symbolData.backImage;
						
						// For Safari, create a combined canvas first, then apply shadow
						if (isSafari && (symbolData.symbol.image.src?.includes('.svg') || (backImageToUse?.src?.includes('.svg')))) {
							// Create a combined canvas for both symbols
							var combinedCanvas = document.createElement('canvas');
							combinedCanvas.width = symbolData.width;
							combinedCanvas.height = symbolData.height;
							var combinedContext = combinedCanvas.getContext('2d');
							
							// Draw back image first (if exists)
							if (symbolData.symbol.backs && backImageToUse) {
								combinedContext.drawImage(backImageToUse, 0, 0, symbolData.width, symbolData.height);
							}
							
							// Draw main symbol on top
							combinedContext.drawImage(symbolData.symbol.image, 0, 0, symbolData.width, symbolData.height);
							
							// Now use the combined canvas as the image source
							imageToUse = combinedCanvas;
							backImageToUse = null; // Don't draw back separately since it's already combined
						}
						
						if (symbolData.radius > 0) {
							if (symbolData.symbol.backs && backImageToUse) {
								lineContext.drawImageArc(backImageToUse, symbolData.x, symbolData.y, 
									symbolData.width, symbolData.height, symbolData.radius, 
									symbolData.arcStart, symbolData.currentX);
							}
							lineContext.drawImageArc(imageToUse, symbolData.x, symbolData.y, 
								symbolData.width, symbolData.height, symbolData.radius,
								symbolData.arcStart, symbolData.currentX);
						} else if (symbolData.color) {
							lineContext.fillImage(imageToUse, symbolData.x, symbolData.y,
								symbolData.width, symbolData.height, symbolData.color);
						} else {
							if (symbolData.symbol.backs && backImageToUse) {
								lineContext.drawImage(backImageToUse, symbolData.x, symbolData.y,
									symbolData.width, symbolData.height);
							}
							lineContext.drawImage(imageToUse, symbolData.x, symbolData.y,
								symbolData.width, symbolData.height);
						}
					});
					
					manaSymbolsToRender = [];
					return; // This exits the function completely - no complex rendering
				}

				// Complex path: outlines needed, do multi-pass rendering
				// This code should ONLY run when hasAnyOutlines is true
				var outlineCanvas = lineCanvas.cloneNode(); 
				var outlineContext = outlineCanvas.getContext('2d');
				var symbolCanvas = lineCanvas.cloneNode();
				var symbolContext = symbolCanvas.getContext('2d');
				symbolContext.shadowColor = lineContext.shadowColor;
				symbolContext.shadowOffsetX = lineContext.shadowOffsetX;
				symbolContext.shadowOffsetY = lineContext.shadowOffsetY;
				symbolContext.shadowBlur = lineContext.shadowBlur;

				// Save existing text content
				var tempCanvas = lineCanvas.cloneNode();
				var tempContext = tempCanvas.getContext('2d');
				tempContext.drawImage(lineCanvas, 0, 0);
				// Clear the line context
				lineContext.clearRect(0, 0, lineCanvas.width, lineCanvas.height);
				
				// First pass: Draw outlines only
				manaSymbolsToRender.forEach(symbolData => {
					if (!symbolData.hasOutline) return;
					outlineContext.fillStyle = 'black';
					outlineContext.beginPath();
					var centerX = symbolData.x + symbolData.width/2;
					var centerY = symbolData.y + symbolData.height/2;
					var baseRadius = Math.max(symbolData.width, symbolData.height) / 2;
					// Fix: Use half the outline width to match text rendering behavior
					var outlineRadius = baseRadius + (symbolData.outlineWidth || 0) / 2;
					outlineContext.arc(centerX, centerY + (symbolData.radius ?? 0), outlineRadius, 0, 2 * Math.PI);
					outlineContext.fill();
				});
				// Transfer outlines to main canvas
				lineContext.drawImage(outlineCanvas, 0, 0);
				
				// Restore text content on top of outlines
				lineContext.drawImage(tempCanvas, 0, 0);
				
				// Second pass: Draw mana symbols
				manaSymbolsToRender.forEach(symbolData => {
					var imageToUse = symbolData.symbol.image;
					var backImageToUse = symbolData.backImage;
					
					// For Safari, create a combined canvas first, then apply shadow
					if (isSafari && (symbolData.symbol.image.src?.includes('.svg') || (backImageToUse?.src?.includes('.svg')))) {
						// Create a combined canvas for both symbols
						var combinedCanvas = document.createElement('canvas');
						combinedCanvas.width = symbolData.width;
						combinedCanvas.height = symbolData.height;
						var combinedContext = combinedCanvas.getContext('2d');
						
						// Draw back image first (if exists)
						if (symbolData.symbol.backs && backImageToUse) {
							combinedContext.drawImage(backImageToUse, 0, 0, symbolData.width, symbolData.height);
						}
						
						// Draw main symbol on top
						combinedContext.drawImage(symbolData.symbol.image, 0, 0, symbolData.width, symbolData.height);
						
						// Now use the combined canvas as the image source
						imageToUse = combinedCanvas;
						backImageToUse = null; // Don't draw back separately since it's already combined
					}
					
					if (symbolData.radius > 0) {
						if (symbolData.symbol.backs && backImageToUse) {
							symbolContext.drawImageArc(backImageToUse, symbolData.x, symbolData.y, 
								symbolData.width, symbolData.height, symbolData.radius, 
								symbolData.arcStart, symbolData.currentX);
						}
						symbolContext.drawImageArc(imageToUse, symbolData.x, symbolData.y, 
							symbolData.width, symbolData.height, symbolData.radius,
							symbolData.arcStart, symbolData.currentX);
					} else if (symbolData.color) {
						symbolContext.fillImage(imageToUse, symbolData.x, symbolData.y,
							symbolData.width, symbolData.height, symbolData.color);
					} else {
						if (symbolData.symbol.backs && backImageToUse) {
							symbolContext.drawImage(backImageToUse, symbolData.x, symbolData.y,
								symbolData.width, symbolData.height);
						}
						symbolContext.drawImage(imageToUse, symbolData.x, symbolData.y,
							symbolData.width, symbolData.height);
					}
				});

				// Draw symbols on top of text
				lineContext.drawImage(symbolCanvas, 0, 0);
				
				manaSymbolsToRender = [];
			}
			if (wordToWrite && lineContext.font.endsWith('belerenb')) {
				wordToWrite = wordToWrite.replace(/f(?:\s|$)/g, '\ue006').replace(/h(?:\s|$)/g, '\ue007').replace(/m(?:\s|$)/g, '\ue008').replace(/n(?:\s|$)/g, '\ue009').replace(/k(?:\s|$)/g, '\ue00a');
			}

			//if the word goes past the max line width, go to the next line
			if (wordToWrite && lineContext.measureText(wordToWrite).width + currentX >= getLineLimit() && textArcRadius == 0) {
				if (textOneLine && startingTextSize > 1) {
					//doesn't fit... try again at a smaller text size?
					startingTextSize -= 1;
					continue outerloop;
				}
				newLine = true;
			}
			//if we need a new line, go to the next line
			if ((newLine && !textOneLine) || splitText.indexOf(word) == splitText.length - 1) {
				finishLine();
			}
			//if there's a word to write, it's not a space on a new line, and it's allowed to write words, then we write the word
			if (wordToWrite && (currentX != startingCurrentX || wordToWrite != ' ') && !textManaCost) {
				var justifySettings = {
					maxSpaceSize: 6,
					minSpaceSize: 0
				};
				//Rotate katakana prolonged sound mark (ー) 90° CW in vertical text
				var verticalRotateChar = textObject.vertical && wordToWrite === '\u30FC';
				if (verticalRotateChar) {
					var charWidth = lineContext.measureText(wordToWrite).width;
					var centerX = currentX + canvasMargin + charWidth / 2;
					var centerY = canvasMargin + textSize * textFontHeightRatio + lineY - textSize * 0.3;
					lineContext.save();
					lineContext.translate(centerX, centerY);
					lineContext.rotate(Math.PI / 2);
					lineContext.translate(-centerX, -centerY);
				}
				if (textArcRadius > 0) {
					lineContext.fillTextArc(wordToWrite, currentX + canvasMargin, canvasMargin + textSize * textFontHeightRatio + lineY, textArcRadius, textArcStart, currentX, textOutlineWidth);
				} else {
					if (textOutlineWidth >= 1) {
						if (fillJustify) {
							lineContext.strokeJustifyText(wordToWrite, currentX + canvasMargin, canvasMargin + textSize * textFontHeightRatio + lineY, justifyWidth, justifySettings);
						} else {
							lineContext.strokeText(wordToWrite, currentX + canvasMargin, canvasMargin + textSize * textFontHeightRatio + lineY);
						}
					}
					if (fillJustify) {
						lineContext.fillJustifyText(wordToWrite, currentX + canvasMargin, canvasMargin + textSize * textFontHeightRatio + lineY, justifyWidth, justifySettings);
					} else {
						lineContext.fillText(wordToWrite, currentX + canvasMargin, canvasMargin + textSize * textFontHeightRatio + lineY);
					}
				}
				if (verticalRotateChar) {
					lineContext.restore();
				}

				if (fillJustify) {
					currentX += lineContext.measureJustifiedText(wordToWrite, justifyWidth, justifySettings);
				} else {
					currentX += lineContext.measureText(wordToWrite).width;
				}
				if (wordToWrite != ' ') {
					lineRight = currentX;
				}
			}
			if (currentY > textHeight && textBounded && !textOneLine && startingTextSize > 1 && textArcRadius == 0) {
				//doesn't fit... try again at a smaller text size?
				startingTextSize -= 1;
				narrowLines = false;
				continue outerloop;
			}
			if (splitText.indexOf(word) == splitText.length - 1) {
				//should manage vertical centering here
				var verticalAdjust = 0;
				if (!textObject.noVerticalCenter) {
					verticalAdjust = (textHeight - currentY + textSize * 0.15) / 2;
				}
				var finalHorizontalAdjust = 0;
				const horizontalAdjustUnit = (textWidth - widestLineWidth) / 2;
				if (textJustify == 'right' && textAlign != 'right') {
					finalHorizontalAdjust = 2 * horizontalAdjustUnit;
					if (textAlign == 'center') {
						finalHorizontalAdjust = horizontalAdjustUnit;
					}
				} else if (textJustify == 'center' && textAlign != 'center') {
					finalHorizontalAdjust = horizontalAdjustUnit;
					if (textAlign == 'right') {
						finalHorizontalAdjust = - horizontalAdjustUnit;
					}
				}
				//keep clear of the P/T box: move the text up if there's room for that, otherwise narrow the lines next to the box
				var highestAdjust = verticalAdjust;
				writtenLines.forEach(line => obstacles.forEach(obstacle => {
					if (line.right + finalHorizontalAdjust > obstacle.left - line.gap && line.top < obstacle.bottom) {
						highestAdjust = Math.min(highestAdjust, obstacle.top - line.bottom);
					}
				}));
				if (highestAdjust < 0 && !narrowLines) {
					narrowLines = true;
					continue outerloop;
				}
				verticalAdjust = Math.min(verticalAdjust, Math.max(0, highestAdjust));
				var trueTargetContext = targetContext;
				if (drawToPrePTCanvas) {
					trueTargetContext = prePTContext;
				}
				if (textRotation) {
					trueTargetContext.save();
					trueTargetContext
					const shapeX = textX + ptShift[0];
					const shapeY = textY + ptShift[1];
					trueTargetContext.translate(shapeX, shapeY);
					trueTargetContext.rotate(Math.PI * textRotation / 180);
					trueTargetContext.drawImage(paragraphCanvas, permaShift[0] - canvasMargin + finalHorizontalAdjust, verticalAdjust - canvasMargin + permaShift[1]);
					trueTargetContext.restore();
				} else {
					trueTargetContext.drawImage(paragraphCanvas, textX - canvasMargin + ptShift[0] + permaShift[0] + finalHorizontalAdjust, textY - canvasMargin + verticalAdjust + ptShift[1] + permaShift[1]);
				}
				drawingText = false;
				writtenTextHeight = currentY;
			}
		}
	}
	return startingTextSize;
}

CanvasRenderingContext2D.prototype.fillTextArc = function(text, x, y, radius, startRotation, distance = 0, outlineWidth = 0) {
	this.save();
	this.translate(x - distance + scaleWidth(0.5), y + radius);
	this.rotate(startRotation + widthToAngle(distance, radius));
	for (var i = 0; i < text.length; i++) {
		var letter = text[i];
		if (outlineWidth >= 1) {
			this.strokeText(letter, 0, -radius);
		}
		this.fillText(letter, 0, -radius);
		this.rotate(widthToAngle(this.measureText(letter).width, radius));
	}
	this.restore();
}
CanvasRenderingContext2D.prototype.drawImageArc = function(image, x, y, width, height, radius, startRotation, distance = 0) {
	this.save();
	this.translate(x - distance + scaleWidth(0.5), y + radius);
	this.rotate(startRotation + widthToAngle(distance, radius));
	this.drawImage(image, 0, -radius, width, height);
	this.restore();
}
CanvasRenderingContext2D.prototype.fillImage = function(image, x, y, width, height, color = 'white', margin = 10) {
	var canvas = document.createElement('canvas');
	canvas.width = width + margin * 2;
	canvas.height = height + margin * 2;
	var context = canvas.getContext('2d');
	context.drawImage(image, margin, margin, width, height);
	context.globalCompositeOperation = 'source-in';
	context.fillStyle = pinlineColors(color);
	context.fillRect(0, 0, width + margin * 2, height + margin * 2);
	this.drawImage(canvas, x - margin, y - margin, width + margin * 2, height + margin * 2);
}

const FILL = 0; //const to indicate filltext render
const STROKE = 1;
const MEASURE = 2;
var maxSpaceSize = 3; // Multiplier for max space size. If greater then no justification applied
var minSpaceSize = 0.5; // Multiplier for minimum space size
function renderTextJustified(ctx, text, x, y, width, renderType) {
	var splitChar = " ";

	var words, wordsWidth, count, spaces, spaceWidth, adjSpace, renderer, i, textAlign, useSize, totalWidth;
	textAlign = ctx.textAlign;
	ctx.textAlign = "left";
	wordsWidth = 0;
	words = text.split(splitChar).map(word => {
		var w = ctx.measureText(word).width;
		wordsWidth += w;
		return {
			width: w,
			word: word
		};
	});
	// count = num words, spaces = number spaces, spaceWidth normal space size
	// adjSpace new space size >= min size. useSize Reslting space size used to render
	count = words.length;
	spaces = count - 1;
	spaceWidth = ctx.measureText(splitChar).width;
	adjSpace = Math.max(spaceWidth * minSpaceSize, (width - wordsWidth) / spaces);
	useSize = adjSpace > spaceWidth * maxSpaceSize ? spaceWidth : adjSpace;
	totalWidth = wordsWidth + useSize * spaces;
	if (renderType === MEASURE) { // if measuring return size
		ctx.textAlign = textAlign;
		return totalWidth;
	}
	renderer = renderType === FILL ? ctx.fillText.bind(ctx) : ctx.strokeText.bind(ctx); // fill or stroke
	switch(textAlign) {
	case "right":
		x -= totalWidth;
		break;
	case "end":
		x += width - totalWidth;
		break;
	case "center": // intentional fall through to default
		x -= totalWidth / 2;
	default:
	}
	if (useSize === spaceWidth) { // if space size unchanged
		renderer(text, x, y);
	} else {
		for(i = 0; i < count; i += 1) {
			renderer(words[i].word,x,y);
			x += words[i].width;
			x += useSize;
		}
	}
	ctx.textAlign = textAlign;
}

// Parse vet and set settings object.
function justifiedTextSettings(settings) {
	var min,max;
	var vetNumber = (num, defaultNum) => {
		num = num !== null && num !== null && !isNaN(num) ? num : defaultNum;
		if(num < 0){
			num = defaultNum;
		}
		return num;
	}
	if(settings === undefined || settings === null){
		return;
	}
	max = vetNumber(settings.maxSpaceSize, maxSpaceSize);
	min = vetNumber(settings.minSpaceSize, minSpaceSize);
	if(min > max){
		return;
	}
	minSpaceSize = min;
	maxSpaceSize = max;
}
CanvasRenderingContext2D.prototype.fillJustifyText = function(text, x, y, width, settings) {
	justifiedTextSettings(settings);
	renderTextJustified(this, text, x, y, width, FILL);
}
CanvasRenderingContext2D.prototype.strokeJustifyText = function(text, x, y, width, settings){
	justifiedTextSettings(settings);
	renderTextJustified(this, text, x, y, width, STROKE);
}
CanvasRenderingContext2D.prototype.measureJustifiedText = function(text, width, settings) {
	justifiedTextSettings(settings);
	renderTextJustified(this, text, 0, 0, width, MEASURE);
}

function widthToAngle(width, radius) {
	return width / radius;
}
function curlyQuotes(input) {
	return input.replace(/ '/g, ' ‘').replace(/^'/, '‘').replace(/'/g, '’').replace(/ "/g, ' “').replace(/" /g, '” ').replace(/\."/, '.”').replace(/"$/, '”').replace(/"\)/g, '”)').replace(/"/g, '“');
}
function pinlineColors(color) {
	return color.replace('white', '#fcfeff').replace('blue', '#0075be').replace('black', '#272624').replace('red', '#ef3827').replace('green', '#007b43')
}
async function addTextbox(textboxType) {
	if (textboxType == 'Nickname' && !card.text.nickname && card.text.title) {
		await loadTextOptions({nickname: {name:'Nickname', text:card.text.title.text, x:0.14, y:0.1129, width:0.72, height:0.0243, oneLine:true, font:'mplantini', size:0.0229, color:'white', shadowX:0.0014, shadowY:0.001, align:'center'}}, false);
		var nickname = card.text.title;
		nickname.name = 'Nickname';
		card.text.title = card.text.nickname;
		card.text.title.name = 'Title';
		card.text.nickname = nickname;
	} else if (textboxType == 'Power/Toughness' && !card.text.pt) {
		loadTextOptions({pt: {name:'Power/Toughness', text:'', x:0.7928, y:0.902, width:0.1367, height:0.0372, size:0.0372, font:'belerenbsc', oneLine:true, align:'center'}}, false);
	} else if (textboxType == 'DateStamp' && !card.text.dateStamp) {
		loadTextOptions({dateStamp: {name:'Date Stamp', text:'', x:0.11, y:0.5072, width:0.78, height:0.0286, size:0.0286, font:'belerenb', oneLine:true, align:'right', color:'#ffd35b', shadowX:-0.0007, shadowY:-0.001}}, false);
	}
}
//LOCAL IMAGES
//The launcher puts image files into the local_art folder (see launcher.py), so that cards only need to contain
//the path. Resolves to that path, or to null if the image has to be put into the card itself.
var canStoreImages = true;
async function storeImageFile(file, destination) {
	//a cutout becomes part of the painted area and isn't needed as a file
	if (!canStoreImages || destination == importArtBrushCutout) {return null;}
	try {
		const response = await fetch('/local_art/', {method:'POST', headers:{'X-File-Name':encodeURIComponent(file.name)}, body:file});
		if (response.ok) {return (await response.json()).path;}
		if ([404, 405, 501].includes(response.status)) {
			canStoreImages = false; //an older launcher or another server
		} else {
			console.error('The image could not be stored in local_art:', response.status, await response.text());
			notify('The image could not be added to the local_art folder, so it is saved inside the card instead.', 5);
		}
	} catch (error) {
		console.error('The image could not be stored in local_art:', error);
	}
	return null;
}
//Images from this app are saved without the address, so that they also load if that changes
function getSavedSource(image) {
	return image.src.startsWith(location.origin + '/') ? image.src.slice(location.origin.length) : image.src;
}
//ART TAB
function uploadArt(imageSource, otherParams) {
	ImageLoadTracker.track(imageSource);
	art.src = imageSource;
	if (otherParams && otherParams == 'autoFit') {
		art.onload = function() {
			if (!document.querySelector('#art-preserve-position').checked) {
				card.artFlipX = card.artFlipY = false;
			}
			autoFitArt();
			art.onload = artEdited;
		};
	}
}
async function pasteArt() {
  try {
    const clipboardItems = await navigator.clipboard.read();
    
    for (const item of clipboardItems) {
      for (const type of item.types) {
        if (type.startsWith('image/')) {
          const blob = await item.getType(type);
          
          const file = new File([blob], 'pasted.' + type.split('/')[1].split('+')[0], {type:type});
          await uploadFiles([file], uploadArt, document.querySelector("#art-update-autofit").checked ? "autoFit" : "");
          return;
        }
      }
    }

    notify('No image found in clipboard!');
  } catch (err) {
    console.error('Failed to read clipboard: ', err);
    notify('Clipboard access not allowed or no image available.');
  }
}
function artEdited() {
	if (!artBrushArt && isArtReady() && artBrushMasks.frame.visible) {rememberArtPlacement();} //cards painted before the brush could follow the art
	card.artSource = getSavedSource(art);
	card.artX = document.querySelector('#art-x').value / card.width;
	card.artY = document.querySelector('#art-y').value / card.height;
	card.artZoom = document.querySelector('#art-zoom').value / 100;
	card.artRotate = document.querySelector('#art-rotate').value;
	rememberArtEdit();
	showArtResolution();
	drawCard();
}
function autoFitArt() {
	if (document.querySelector("#art-preserve-position")?.checked) return;
	fitArt('cover');
}

//Offset from the art's origin (its top-left corner, which it rotates around) to its visual center
function getArtCenterOffset() {
	const zoom = document.querySelector('#art-zoom').value / 100;
	const angle = Math.PI / 180 * document.querySelector('#art-rotate').value;
	const halfWidth = art.width * zoom / 2;
	const halfHeight = art.height * zoom / 2;
	return {
		x: halfWidth * Math.cos(angle) - halfHeight * Math.sin(angle),
		y: halfWidth * Math.sin(angle) + halfHeight * Math.cos(angle)
	};
}

//Moves the art so that its outermost point on that side (also when rotated) touches the edge of the art area
function alignArt(side) {
	startArtUndoStep();
	if (card.landscape) {side = {left:'top', right:'bottom', top:'right', bottom:'left'}[side];} //the preview is turned
	const zoom = document.querySelector('#art-zoom').value / 100;
	const angle = Math.PI / 180 * document.querySelector('#art-rotate').value;
	const center = getArtCenterOffset();
	const width = art.width * zoom, height = art.height * zoom;
	const halfWidth = (Math.abs(width * Math.cos(angle)) + Math.abs(height * Math.sin(angle))) / 2;
	const halfHeight = (Math.abs(width * Math.sin(angle)) + Math.abs(height * Math.cos(angle))) / 2;
	const left = scaleX(card.artBounds.x) - scaleWidth(card.marginX);
	const top = scaleY(card.artBounds.y) - scaleHeight(card.marginY);
	//rounded outwards, so that no thin gap is left at the edge
	if (side == 'left') {
		document.querySelector('#art-x').value = Math.floor(left - center.x + halfWidth);
	} else if (side == 'right') {
		document.querySelector('#art-x').value = Math.ceil(left + scaleWidth(card.artBounds.width) - center.x - halfWidth);
	} else if (side == 'top') {
		document.querySelector('#art-y').value = Math.floor(top - center.y + halfHeight);
	} else if (side == 'bottom') {
		document.querySelector('#art-y').value = Math.ceil(top + scaleHeight(card.artBounds.height) - center.y - halfHeight);
	}
	artEdited();
}

function artFromScryfall(scryfallResponse) {
	importedArtFound = true;
	scryfallArt = []
	const artIndex = document.querySelector('#art-index');
	artIndex.innerHTML = null;
	var optionIndex = 0;
	scryfallResponse.forEach(card => {
		if (card.image_uris && (card.object == 'card' || card.type_line != 'Card') && card.artist) {
			scryfallArt.push(card);
			var option = document.createElement('option');
			option.innerHTML = `${card.name} (${card.set.toUpperCase()} - ${card.artist})`;
			option.value = optionIndex;
			artIndex.appendChild(option);
			optionIndex ++;
		}
	});

	var importedPrint = Array.isArray(scryfallCard) ? scryfallCard[document.querySelector('#import-index').value] : null;
	if (importedPrint && importedPrint.illustration_id) {
		// The art should match the print that was imported.

		// First we find the illustration ID of the imported print
		var illustrationID = importedPrint.illustration_id;

		// Find all unique arts for that card
		var artIllustrations = scryfallArt.map(card => card.illustration_id);

		// Find the art that matches the selected print
		var index = artIllustrations.indexOf(illustrationID);
		if (index < 0) {
			// Couldn't find art
			index = 0;
		}

		// Use that art
		artIndex.value = index;
	}

	if (getImportedLocalArt()) {
		// Already loaded with the import. The other arts are only offered as options.
		const option = document.createElement('option');
		option.textContent = 'Local file: ' + importedLocalArt.name;
		option.value = 'local';
		artIndex.prepend(option);
		artIndex.value = 'local';
		return;
	}
	changeArtIndex();
}
//The file in local_art that has the name that was entered for the import, for the card (or side) this selected
var importedLocalArt = null;
var importedArtFound = false; //whether the art of the last import is known, so that it's at least loading
function getImportedLocalArt() {
	return importedLocalArt && importedLocalArt.index == document.querySelector('#import-index').value ? importedLocalArt : null;
}
function loadImportedLocalArt() {
	uploadArt(importedLocalArt.src, 'autoFit');
	importArtist(scryfallCard[importedLocalArt.index].artist || '');
}
//Resolves to null if the text isn't the name of an image file in local_art. The ending can be missing if it has a set and number
async function findLocalArt(text) {
	const name = text.trim();
	if (/\.(png|jpe?g|webp|avif|bmp|gif|svg)$/i.test(name)) {return getLocalArt(name);}
	if (!/\[\w+\].*\{[^{}]+\}/.test(name)) {return null;}
	const files = await Promise.all(['.png', '.jpg', '.jpeg', '.webp'].map(ending => getLocalArt(name + ending)));
	return files.find(file => file) || null;
}
async function getLocalArt(name) {
	const src = '/local_art/' + encodeURIComponent(name);
	try {
		const response = await fetch(src, {method:'HEAD'});
		return response.ok && /^image\//.test(response.headers.get('Content-Type')) ? {name:name, src:src} : null;
	} catch (error) {
		return null;
	}
}
function changeArtIndex() {
	const artIndexValue = document.querySelector('#art-index').value;
	if (artIndexValue == 'local') {
		loadImportedLocalArt();
	} else if (artIndexValue != 0 || artIndexValue == '0') {
		const scryfallCardForArt = scryfallArt[artIndexValue];
		uploadArt(scryfallCardForArt.image_uris.art_crop, 'autoFit');
		importArtist(scryfallCardForArt.artist);
		if (params.get('mtgpics') != null) {
			imageURL(`https://www.mtgpics.com/pics/art/${scryfallCardForArt.set.toLowerCase()}/${("00" + scryfallCardForArt.collector_number).slice(-3)}.jpg`, tryMTGPicsArt);
		}
	}
}
function tryMTGPicsArt(src) {
	var attemptedImage = new Image();
	attemptedImage.onload = function() {
		if (this.complete) {
			art.onload = function() {
				autoFitArt();
				art.onload = artEdited;
			};
			art.src = this.src;
		}
	}
	attemptedImage.src = src;
}
function initDraggableArt() {
	previewCanvas.onmousedown = artStartDrag;
	previewCanvas.onmousemove = artDrag;
	previewCanvas.onmouseout = artStopDrag;
	previewCanvas.onmouseup = artStopDrag;
	draggingArt = false;
	lastArtDragTime = 0;
	previewCanvas.addEventListener('wheel', artWheelZoom, {passive: false});
	document.addEventListener('keydown', artKeyDown);
	initArtBrush();
}
function artStartDrag(e) {
	e.preventDefault();
	e.stopPropagation();
	if (artBrushActive) {return;}
	startX = parseInt(e.clientX);
	startY = parseInt(e.clientY);
	draggingArt = true;
	startArtUndoStep();
}
function artDrag(e) {
	var target = document.querySelector('#drag-target-setSymbol').checked ? "setSymbol" : "art";
	var canRotate = target == "art";
	var edited = target == "art" ? artEdited : setSymbolEdited;

	e.preventDefault();
	e.stopPropagation();
	if (draggingArt && Date.now() > lastArtDragTime + 25) {
		lastArtDragTime = Date.now();
		if (e.shiftKey || e.ctrlKey) {
			startX = parseInt(e.clientX);
			const endY = parseInt(e.clientY);
			if (e.ctrlKey && canRotate) {
				setArtField('rotate', (getArtField('rotate') - (startY - endY) / 10) % 360, 1);
				edited = keepArtInPlace;
			} else if (target == 'art') {
				setArtField('zoom', getArtField('zoom') * (1.002 ** (startY - endY)), 2);
				edited = keepArtInPlace;
			} else {
				document.querySelector(`#${target}-zoom`).value = Math.round((parseFloat(document.querySelector(`#${target}-zoom`).value) * (1.002 ** (startY - endY))) * 10) / 10;
			}
			startY = endY;
			edited();
		} else {
			const endX = parseInt(e.clientX);
			const endY = parseInt(e.clientY);
			var changeX = (endX - startX) * 2;
			var changeY = (endY - startY) * 2;
			if (card.landscape) {
				const temp = changeX;
				changeX = -changeY;
				changeY = temp;
			}
			document.querySelector(`#${target}-x`).value = Math.round(parseFloat(document.querySelector(`#${target}-x`).value) || 0) + changeX;
			document.querySelector(`#${target}-y`).value = Math.round(parseFloat(document.querySelector(`#${target}-y`).value) || 0) + changeY;
			startX = endX;
			startY = endY;
			edited();
		}

	}
}
function artStopDrag(e) {
	e.preventDefault();
	e.stopPropagation();
	if (draggingArt) {
		draggingArt = false;
	}
}
//ART PLACEMENT, COLORS, BACKGROUND AND UNDO (Art tab; everything here is saved with the card)
const artColors = { //the sliders and the card property each one is saved as
	brightness: {property:'artBrightness', filter:'brightness'},
	contrast: {property:'artContrast', filter:'contrast'},
	saturation: {property:'artSaturation', filter:'saturate'}
};
const artHistoryProperties = ['artFlipX', 'artFlipY', 'artGrayscale', 'artBackground', ...Object.values(artColors).map(color => color.property)];
const artRecommendedDPI = 300;
const artLowDPI = 200;
var artHistory = [];
var lastArtState = null; //the state before the next change
var lastArtEdit = 0;
var artWheel = null;
const artBackgroundCanvas = document.createElement('canvas');
const artBackgroundContext = artBackgroundCanvas.getContext('2d');
var artBackgroundKey = '';
const artFadeCanvas = document.createElement('canvas');
const artFadeContext = artFadeCanvas.getContext('2d');

//PLACEMENT
function getArtField(name) {
	return parseFloat(document.querySelector('#art-' + name).value) || 0;
}
function setArtField(name, value, decimals) {
	document.querySelector('#art-' + name).value = Math.round(value * 10 ** decimals) / 10 ** decimals;
}
function rotatePoint(x, y, degrees) {
	const angle = Math.PI / 180 * degrees;
	return {x: x * Math.cos(angle) - y * Math.sin(angle), y: x * Math.sin(angle) + y * Math.cos(angle)};
}
//For the scale and rotation fields: after one of them changed, moves the art so that the given point of it (in the
//coordinates of the position fields) stays where it is. Without a point, that's the art's center.
function keepArtInPlace(point) {
	const zoom = card.artZoom || 0;
	const rotation = parseFloat(card.artRotate) || 0;
	const x = card.artX * card.width;
	const y = card.artY * card.height;
	var fixed = {x:art.width / 2, y:art.height / 2}; //in pixels of the art
	if (point && zoom > 0) {
		fixed = rotatePoint((point.x - x) / zoom, (point.y - y) / zoom, -rotation);
	} else {
		const center = rotatePoint(fixed.x * zoom, fixed.y * zoom, rotation);
		point = {x:x + center.x, y:y + center.y};
	}
	const offset = rotatePoint(fixed.x * getArtField('zoom'), fixed.y * getArtField('zoom'), getArtField('rotate'));
	setArtField('x', point.x - offset.x / 100, 1);
	setArtField('y', point.y - offset.y / 100, 1);
	artEdited();
}
//Mirrors the art as it's seen on the card, also when it's rotated
function flipArt(direction) {
	startArtUndoStep();
	const property = (direction == 'horizontal') != !!card.landscape ? 'artFlipX' : 'artFlipY';
	card[property] = !card[property];
	setArtField('rotate', -getArtField('rotate'), 2);
	keepArtInPlace();
}
//Scales the art to the art area and centers it. mode: 'cover' (no empty areas), 'contain' (nothing cut off), 'width' or 'height'
function fitArt(mode) {
	if (!art.width || !art.height) {return;}
	const turn = card.artTurn || 0; //layouts with turned text also turn the art
	const width = scaleWidth(card.artBounds.width) / (turn % 180 ? art.height : art.width) * 100;
	const height = scaleHeight(card.artBounds.height) / (turn % 180 ? art.width : art.height) * 100;
	const zoom = {cover:Math.max(width, height), contain:Math.min(width, height), width:width, height:height}[mode];
	document.querySelector('#art-rotate').value = turn;
	//rounded up, so that no thin gap is left at the edge
	document.querySelector('#art-zoom').value = (mode == 'contain' ? Math.floor(zoom * 100) : Math.ceil(zoom * 100 - 0.0001)) / 100;
	centerArt(true, true);
	if (mode == 'cover' && card.version == 'aftermathBorderless' && art.width > art.height * 3.5) {
		//the art from Scryfall has both pictures next to each other: show the first one, not the line between them
		document.querySelector('#art-x').value = Math.round(parseFloat(document.querySelector('#art-x').value) + art.width * 0.195 * document.querySelector('#art-zoom').value / 100);
		artEdited();
	}
}
function centerArt(horizontally, vertically) {
	const center = getArtCenterOffset();
	if (horizontally) {
		document.querySelector('#art-x').value = Math.round(scaleX(card.artBounds.x) + scaleWidth(card.artBounds.width) / 2 - center.x - scaleWidth(card.marginX));
	}
	if (vertically) {
		document.querySelector('#art-y').value = Math.round(scaleY(card.artBounds.y) + scaleHeight(card.artBounds.height) / 2 - center.y - scaleHeight(card.marginY));
	}
	artEdited();
}

//COLORS
function getArtFilter() {
	const filters = Object.values(artColors).filter(color => (card[color.property] ?? 100) != 100).map(color => `${color.filter}(${card[color.property]}%)`);
	if (card.artGrayscale) {filters.unshift('grayscale(1)');}
	return filters.join(' ') || 'none';
}
//Reads the sliders, the grayscale checkbox and the background option
function artLookEdited() {
	Object.keys(artColors).forEach(name => {card[artColors[name].property] = getArtField(name);});
	card.artGrayscale = document.querySelector('#grayscale-art').checked;
	card.artBackground = document.querySelector('#art-background').value;
	showArtLook();
	artEdited();
}
function resetArtColors() {
	startArtUndoStep();
	Object.values(artColors).forEach(color => {card[color.property] = 100;});
	card.artGrayscale = false;
	showArtLook();
	artEdited();
}
//Shows the card's values in the Art tab
function showArtLook() {
	Object.keys(artColors).forEach(name => {
		const value = card[artColors[name].property] ?? 100;
		document.querySelector('#art-' + name).value = value;
		document.querySelector('#art-' + name + '-value').textContent = value + '%';
	});
	document.querySelector('#grayscale-art').checked = !!card.artGrayscale;
	document.querySelector('#art-background').value = card.artBackground || 'none';
}

//DRAWING
function drawArt(context) {
	const width = art.width * card.artZoom;
	const height = art.height * card.artZoom;
	context.save();
	context.translate(scaleX(card.artX), scaleY(card.artY));
	context.rotate(Math.PI / 180 * (card.artRotate || 0));
	context.translate(card.artFlipX ? width : 0, card.artFlipY ? height : 0);
	context.scale(card.artFlipX ? -1 : 1, card.artFlipY ? -1 : 1);
	context.filter = getArtFilter();
	context.drawImage(art, 0, 0, width, height);
	context.restore();
}
//Draws the art on the card, along with what fills the part of the art area that it doesn't cover
function drawArtWithBackground() {
	if (['blur', 'fade'].includes(card.artBackground) && card.artBounds && isArtReady()) {
		drawArtBackground();
	}
	drawArtWithEdges(cardContext);
}
//Draws the art, with soft edges if it fades into its background
function drawArtWithEdges(context) {
	if (card.artBackground == 'fade' && card.artBounds && isArtReady()) {
		drawFadedArt(context);
	} else {
		drawArt(context);
	}
}
//Fills the art area with a blurred copy of the art
function drawArtBackground() {
	const width = scaleWidth(card.artBounds.width);
	const height = scaleHeight(card.artBounds.height);
	const quarterTurns = Math.round((parseFloat(card.artRotate) || 0) / 90);
	const key = [art.src, art.width, art.height, width, height, quarterTurns, card.artFlipX, card.artFlipY, getArtFilter()].join();
	if (key != artBackgroundKey) {
		//blurred at a smaller size, which looks the same and is much faster
		resizeCanvas(artBackgroundCanvas, Math.max(1, Math.round(width / 6)), Math.max(1, Math.round(height / 6)));
		const sideways = quarterTurns % 2 != 0;
		const scale = Math.max(artBackgroundCanvas.width / (sideways ? art.height : art.width), artBackgroundCanvas.height / (sideways ? art.width : art.height)) * 1.3; //the edges are blurred too, so keep them out of view
		artBackgroundContext.save();
		artBackgroundContext.translate(artBackgroundCanvas.width / 2, artBackgroundCanvas.height / 2);
		artBackgroundContext.rotate(Math.PI / 2 * quarterTurns);
		artBackgroundContext.scale(card.artFlipX ? -1 : 1, card.artFlipY ? -1 : 1);
		artBackgroundContext.filter = getArtFilter().replace('none', '') + ' blur(14px)';
		artBackgroundContext.drawImage(art, -art.width * scale / 2, -art.height * scale / 2, art.width * scale, art.height * scale);
		artBackgroundContext.restore();
		artBackgroundKey = key;
	}
	cardContext.drawImage(artBackgroundCanvas, scaleX(card.artBounds.x), scaleY(card.artBounds.y), width, height);
}
//Draws the art with a soft edge on the sides that don't reach the end of the art area
function drawFadedArt(context) {
	resizeCanvas(artFadeCanvas, cardCanvas.width, cardCanvas.height);
	drawArt(artFadeContext);
	//in these coordinates the art is a square from 0 to 1
	const matrix = getArtMatrix();
	const inverse = matrix.inverse();
	const left = scaleX(card.artBounds.x), top = scaleY(card.artBounds.y);
	const right = left + scaleWidth(card.artBounds.width), bottom = top + scaleHeight(card.artBounds.height);
	const corners = [[left, top], [right, top], [left, bottom], [right, bottom]].map(corner => new DOMPoint(...corner).matrixTransform(inverse));
	const width = Math.hypot(matrix.a, matrix.b), height = Math.hypot(matrix.c, matrix.d); //in pixels of the card
	const fade = Math.min(width, height) * 0.12;
	artFadeContext.save();
	artFadeContext.transform(matrix.a, matrix.b, matrix.c, matrix.d, matrix.e, matrix.f);
	artFadeContext.globalCompositeOperation = 'destination-out';
	const fadeSide = (startX, startY, endX, endY) => {
		const gradient = artFadeContext.createLinearGradient(startX, startY, endX, endY);
		gradient.addColorStop(0, 'rgba(0, 0, 0, 1)');
		gradient.addColorStop(0.5, 'rgba(0, 0, 0, 0.5)');
		gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
		artFadeContext.fillStyle = gradient;
		artFadeContext.fillRect(-0.01, -0.01, 1.02, 1.02);
	};
	const gap = 2; //pixels
	if (Math.min(...corners.map(corner => corner.x)) * width < -gap) {fadeSide(0, 0, fade / width, 0);}
	if ((Math.max(...corners.map(corner => corner.x)) - 1) * width > gap) {fadeSide(1, 0, 1 - fade / width, 0);}
	if (Math.min(...corners.map(corner => corner.y)) * height < -gap) {fadeSide(0, 0, 0, fade / height);}
	if ((Math.max(...corners.map(corner => corner.y)) - 1) * height > gap) {fadeSide(0, 1, 0, 1 - fade / height);}
	artFadeContext.restore();
	context.drawImage(artFadeCanvas, 0, 0);
}

//RESOLUTION
//Shows how sharp the art will be on a printed card, which is 2.5 inches wide
function showArtResolution() {
	const note = document.querySelector('#art-resolution');
	const isVector = /^data:image\/svg|\.svg($|\?)/i.test(art.src);
	note.classList.toggle('hidden', !isArtReady() || isVector);
	if (!isArtReady() || isVector) {return;}
	const dpi = Math.round(Math.min(card.width, card.height) / 2.5 / card.artZoom);
	const low = dpi < artLowDPI;
	note.textContent = low ? `Low resolution: the art has only ${dpi} DPI at this size and may look blurry in print. ${artRecommendedDPI} DPI or more is recommended, so use a larger image or scale it down.` : `Art resolution in print: ${dpi} DPI`;
	note.style.color = low ? '#ffb347' : '';
}

//UNDO
function getArtState() {
	const state = {source:card.artSource, x:getArtField('x'), y:getArtField('y'), zoom:getArtField('zoom'), rotate:getArtField('rotate')};
	artHistoryProperties.forEach(property => {state[property] = card[property];});
	return state;
}
//The next change can be undone on its own, even if it follows the last one right away
function startArtUndoStep() {
	lastArtEdit = 0;
}
//Called after every change of the art. Quick changes in a row, such as moving a slider, are one step
function rememberArtEdit() {
	const state = getArtState();
	if (lastArtState && lastArtState.source != state.source) {
		artHistory = []; //these belong to another art
	} else if (lastArtState && JSON.stringify(lastArtState) != JSON.stringify(state)) {
		if (Date.now() - lastArtEdit > 700 && !(draggingArt && lastArtEdit > 0)) {
			artHistory.push(lastArtState);
			if (artHistory.length > 50) {artHistory.shift();}
		}
		lastArtEdit = Date.now();
	}
	lastArtState = state;
}
function undoArtEdit() {
	const state = artHistory.pop();
	if (!state) {
		notify('There are no art changes to undo.', 3);
		return;
	}
	['x', 'y', 'zoom', 'rotate'].forEach(name => {document.querySelector('#art-' + name).value = state[name];});
	artHistoryProperties.forEach(property => {card[property] = state[property];});
	showArtLook();
	lastArtState = null; //going back isn't a step of its own
	startArtUndoStep();
	artEdited();
}
//For a newly loaded card
function resetArtTools() {
	artHistory = [];
	lastArtState = null;
	startArtUndoStep();
	showArtLook();
}

//MOUSE WHEEL AND KEYBOARD (while the Art tab is open and the mouse is over the card)
function canAdjustArt() {
	return !artBrushActive && isArtReady() && !document.querySelector('#creator-menu-art').classList.contains('hidden') && !document.querySelector('#drag-target-setSymbol').checked;
}
function artWheelZoom(e) {
	if (!canAdjustArt() || e.ctrlKey || e.metaKey || !document.querySelector('#art-wheel-zoom').checked) {return;}
	e.preventDefault();
	const queued = artWheel != null;
	const lines = e.deltaMode == 1 ? 33 : 1; //some browsers scroll in lines instead of pixels
	artWheel = {delta:(artWheel?.delta || 0) + (e.deltaY || e.deltaX) * lines, event:e};
	if (queued) {return;}
	requestAnimationFrame(() => {
		const {delta, event} = artWheel;
		artWheel = null;
		const preview = getPreviewPoint(event).matrixTransform(getArtBrushViewMatrix().inverse());
		const point = {x:preview.x / previewCanvas.width * cardCanvas.width - scaleWidth(card.marginX), y:preview.y / previewCanvas.height * cardCanvas.height - scaleHeight(card.marginY)};
		setArtField('zoom', Math.min(5000, Math.max(1, getArtField('zoom') * 1.0006 ** -delta)), 2);
		keepArtInPlace(point);
	});
}
function artKeyDown(e) {
	if (e.target.matches?.('textarea, select, input:not([type=checkbox], [type=range], [type=file])') || !canAdjustArt()) {return;}
	if ((e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() == 'z') {
		e.preventDefault();
		undoArtEdit();
		return;
	}
	const direction = {ArrowLeft:[-1, 0], ArrowRight:[1, 0], ArrowUp:[0, -1], ArrowDown:[0, 1]}[e.key];
	if (!direction || e.ctrlKey || e.altKey || e.metaKey || !previewCanvas.matches(':hover')) {return;}
	e.preventDefault();
	const step = e.shiftKey ? 20 : 2;
	const [x, y] = card.landscape ? [-direction[1], direction[0]] : direction;
	setArtField('x', getArtField('x') + x * step, 1);
	setArtField('y', getArtField('y') + y * step, 1);
	artEdited();
}
//ART BRUSH (paints the art over the frame)
//Two masks cover the whole card canvas (margins included) at half resolution: 'frame' puts the art over the frame but
//under the text, and 'text' puts it over everything. They're saved as card.artBrush = {src, textSrc, marginX, marginY, art},
//or null when nothing is painted. art is the art's placement when the masks were painted, so that they can follow the art.
const artBrushScale = 0.5;
const artBrushMasks = {frame:createArtBrushMask(), text:createArtBrushMask()};
const artBrushStrokeCanvas = document.createElement('canvas');
const artBrushStrokeContext = artBrushStrokeCanvas.getContext('2d', {willReadFrequently: true});
const artBrushLayerCanvas = document.createElement('canvas');
const artBrushLayerContext = artBrushLayerCanvas.getContext('2d');
const artBrushShadowCanvas = document.createElement('canvas');
const artBrushShadowContext = artBrushShadowCanvas.getContext('2d');
const artBrushModes = { //which masks each "Paint with" option adds to or erases from
	art: {masks:['frame'], erase:false},
	artText: {masks:['frame', 'text'], erase:false},
	text: {masks:['text'], erase:true},
	frame: {masks:['frame', 'text'], erase:true}
};
var artBrushMargins = {x:0, y:0};
var artBrushArt = null; //the art's placement (see getArtMatrix) that the masks belong to
var artBrushActive = false;
var artBrushHistory = [];
var artBrushStroke = null;
var artBrushPan = null;
var artBrushView = {zoom:1, x:0, y:0}; //preview zoom, offset in preview canvas pixels
var artBrushHover = false;
var artBrushSpaceHeld = false;
var artBrushRedrawQueued = false;
var artBrushCursor = null;
function createArtBrushMask() {
	const canvas = document.createElement('canvas');
	const base = document.createElement('canvas'); //the mask as it was before the current stroke
	return {canvas:canvas, context:canvas.getContext('2d', {willReadFrequently: true}), base:base, baseContext:base.getContext('2d', {willReadFrequently: true}), visible:false};
}
function initArtBrush() {
	artBrushCursor = document.createElement('div');
	artBrushCursor.style = 'position: fixed; display: none; pointer-events: none; box-sizing: border-box; border: 1px solid white; outline: 1px solid black; border-radius: 50%; transform: translate(-50%, -50%); z-index: 1000;';
	document.body.appendChild(artBrushCursor);
	previewCanvas.addEventListener('pointerdown', artBrushStart);
	previewCanvas.addEventListener('pointermove', artBrushMove);
	previewCanvas.addEventListener('pointerup', artBrushEnd);
	previewCanvas.addEventListener('pointercancel', artBrushEnd);
	previewCanvas.addEventListener('pointerleave', () => {
		artBrushHover = false;
		artBrushCursor.style.display = 'none';
	});
	previewCanvas.addEventListener('wheel', artBrushWheel, {passive: false});
	document.addEventListener('keydown', artBrushKeyDown);
	document.addEventListener('keyup', artBrushKeyUp);
	window.addEventListener('blur', () => {artBrushSpaceHeld = false;});
}
function setArtBrushActive(active) {
	const changed = artBrushActive != active;
	artBrushActive = active;
	document.querySelector('#art-brush-active').checked = active;
	previewCanvas.style.touchAction = active ? 'none' : '';
	previewCanvas.style.cursor = active ? 'crosshair' : '';
	if (!changed) {return;}
	if (!active) {
		artBrushCursor.style.display = 'none';
		artBrushSpaceHeld = false;
		setArtBrushZoom(1);
	}
	drawCard();
}
function getArtBrushValue(name) {
	return parseFloat(document.querySelector('#art-brush-' + name).value);
}
//PLACEMENT
//Maps the art, as a 1x1 square, to its place on the card canvas
function getArtMatrix() {
	const matrix = new DOMMatrix().translateSelf(scaleX(card.artX), scaleY(card.artY)).rotateSelf(parseFloat(card.artRotate) || 0).scaleSelf(art.naturalWidth * card.artZoom, art.naturalHeight * card.artZoom);
	return matrix.multiplySelf(new DOMMatrix([card.artFlipX ? -1 : 1, 0, 0, card.artFlipY ? -1 : 1, card.artFlipX ? 1 : 0, card.artFlipY ? 1 : 0]));
}
function isArtReady() {
	return art.complete && art.naturalWidth > 0 && card.artZoom > 0 && !art.src.includes('/img/blank.png');
}
function rememberArtPlacement() {
	const matrix = getArtMatrix();
	artBrushArt = [matrix.a, matrix.b, matrix.c, matrix.d, matrix.e, matrix.f];
}
//How far the art moved since the masks were painted, or null if they shouldn't follow it (or don't need to)
function getArtBrushMatrix() {
	if (card.artBrushLock === false || !artBrushArt || !isArtReady()) {return null;}
	const matrix = getArtMatrix().multiply(new DOMMatrix(artBrushArt).inverse());
	const tolerance = 0.0001;
	if (Math.abs(matrix.a - 1) < tolerance && Math.abs(matrix.b) < tolerance && Math.abs(matrix.c) < tolerance && Math.abs(matrix.d - 1) < tolerance && Math.abs(matrix.e) < 0.1 && Math.abs(matrix.f) < 0.1) {return null;}
	return matrix;
}
function drawArtBrushMask(context, mask, matrix = getArtBrushMatrix()) {
	if (matrix) {
		context.save();
		context.transform(matrix.a, matrix.b, matrix.c, matrix.d, matrix.e, matrix.f);
		context.drawImage(mask, 0, 0, mask.width / artBrushScale, mask.height / artBrushScale);
		context.restore();
	} else {
		context.drawImage(mask, scaleX(-artBrushMargins.x), scaleY(-artBrushMargins.y), scaleWidth(1 + 2 * artBrushMargins.x), scaleHeight(1 + 2 * artBrushMargins.y));
	}
}
function resizeCanvas(canvas, width, height) { //also clears it
	canvas.width = width;
	canvas.height = height;
}
//Redraws the masks to fit the current card and art, keeping anything already painted in place
function fitArtBrushMasks() {
	const width = Math.round(cardCanvas.width * artBrushScale);
	const height = Math.round(cardCanvas.height * artBrushScale);
	const matrix = getArtBrushMatrix();
	const fits = artBrushMargins.x == card.marginX && artBrushMargins.y == card.marginY;
	Object.values(artBrushMasks).forEach(mask => {
		if (!matrix && fits && mask.canvas.width == width && mask.canvas.height == height) {return;}
		resizeCanvas(mask.base, mask.canvas.width, mask.canvas.height);
		if (mask.visible) {mask.baseContext.drawImage(mask.canvas, 0, 0);}
		resizeCanvas(mask.canvas, width, height);
		if (mask.visible) {
			mask.context.save();
			mask.context.scale(artBrushScale, artBrushScale);
			drawArtBrushMask(mask.context, mask.base, matrix);
			mask.context.restore();
		}
	});
	artBrushMargins = {x:card.marginX, y:card.marginY};
	rememberArtPlacement();
}
function setArtBrushLock(locked) {
	if (isArtReady() && (artBrushMasks.frame.visible || artBrushMasks.text.visible)) {
		fitArtBrushMasks();
		card.artBrushLock = locked;
		storeArtBrush();
	}
	card.artBrushLock = locked;
	drawCard();
}
function setArtBrushShadow() {
	card.artBrushShadow = getArtBrushValue('shadow');
	drawCard();
}
//DRAWING
//Draws the art, optionally limited to a mask, on artBrushLayerCanvas
function drawArtBrushLayer(mask) {
	resizeCanvas(artBrushLayerCanvas, cardCanvas.width, cardCanvas.height);
	drawArtWithEdges(artBrushLayerContext);
	if (mask) {
		artBrushLayerContext.globalCompositeOperation = 'destination-in';
		drawArtBrushMask(artBrushLayerContext, mask.canvas);
	}
}
//Draws the shadow of artBrushLayerCanvas on the card, but only where it falls on the given canvas
function drawArtBrushShadow(surface) {
	const strength = (card.artBrushShadow || 0) / 100;
	if (strength == 0) {return;}
	const width = cardCanvas.width;
	const height = cardCanvas.height;
	resizeCanvas(artBrushShadowCanvas, width, height);
	artBrushShadowContext.save();
	//the art itself is drawn out of view, leaving only its shadow
	artBrushShadowContext.shadowColor = `rgba(0, 0, 0, ${strength})`;
	artBrushShadowContext.shadowBlur = scaleWidth(0.02);
	artBrushShadowContext.shadowOffsetX = width * 2 + scaleWidth(0.004);
	artBrushShadowContext.shadowOffsetY = scaleWidth(0.007);
	artBrushShadowContext.drawImage(artBrushLayerCanvas, -width * 2, 0);
	artBrushShadowContext.restore();
	artBrushShadowContext.globalCompositeOperation = 'destination-in';
	artBrushShadowContext.drawImage(surface, 0, 0, width, height);
	cardContext.drawImage(artBrushShadowCanvas, 0, 0);
}
function drawArtBrush(name) {
	const mask = artBrushMasks[name];
	if (!mask.visible) {return;}
	drawArtBrushLayer(mask);
	if (name == 'frame' && drawTextBetweenFrames) { //this text was drawn along with the frames, so keep it on top of the art
		artBrushLayerContext.globalCompositeOperation = 'source-atop';
		artBrushLayerContext.drawImage(prePTCanvas, 0, 0, cardCanvas.width, cardCanvas.height);
	}
	drawArtBrushShadow(name == 'frame' ? frameCanvas : textCanvas);
	cardContext.drawImage(artBrushLayerCanvas, 0, 0);
}
//Combines the preview's own transform (rotated for landscape cards) with the brush's zoom
function getArtBrushViewMatrix() {
	return new DOMMatrix([artBrushView.zoom, 0, 0, artBrushView.zoom, artBrushView.x, artBrushView.y]).multiply(previewContext.getTransform());
}
function drawPreview() {
	previewContext.clearRect(0, 0, previewCanvas.width, previewCanvas.height);
	previewContext.save();
	previewContext.setTransform(getArtBrushViewMatrix());
	previewContext.drawImage(cardCanvas, 0, 0, previewCanvas.width, previewCanvas.height);
	//while painting, let the art hidden by the frame shine through (only in the preview)
	if (artBrushActive && getArtBrushValue('ghost') > 0) {
		drawArtBrushLayer();
		previewContext.globalCompositeOperation = 'source-atop';
		previewContext.globalAlpha = getArtBrushValue('ghost') / 100;
		previewContext.drawImage(artBrushLayerCanvas, 0, 0, previewCanvas.width, previewCanvas.height);
	}
	previewContext.restore();
}
function queueArtBrushRedraw() {
	if (artBrushRedrawQueued) {return;}
	artBrushRedrawQueued = true;
	requestAnimationFrame(() => {
		artBrushRedrawQueued = false;
		if (artBrushStroke) {applyArtBrushStroke();}
		drawCard();
	});
}
//ZOOM
function setArtBrushZoom(zoom, center = {x:previewCanvas.width / 2, y:previewCanvas.height / 2}) {
	zoom = Math.min(8, Math.max(1, zoom));
	const change = zoom / artBrushView.zoom;
	moveArtBrushView(center.x - (center.x - artBrushView.x) * change, center.y - (center.y - artBrushView.y) * change, zoom);
	document.querySelector('#art-brush-zoom').value = zoom;
}
function moveArtBrushView(x, y, zoom = artBrushView.zoom) {
	artBrushView = {
		zoom: zoom,
		x: Math.min(0, Math.max(previewCanvas.width * (1 - zoom), x)),
		y: Math.min(0, Math.max(previewCanvas.height * (1 - zoom), y))
	};
	queueArtBrushRedraw();
}
function artBrushWheel(e) {
	if (!artBrushActive || !e.ctrlKey) {return;}
	e.preventDefault();
	setArtBrushZoom(artBrushView.zoom * 1.0015 ** -e.deltaY, getPreviewPoint(e));
	updateArtBrushCursor(e);
}
//INPUT
function getPreviewPoint(e) {
	const rect = previewCanvas.getBoundingClientRect();
	return new DOMPoint((e.clientX - rect.left) / rect.width * previewCanvas.width, (e.clientY - rect.top) / rect.height * previewCanvas.height);
}
//Converts a pointer position to mask coordinates
function getArtBrushPoint(e) {
	const point = getPreviewPoint(e).matrixTransform(getArtBrushViewMatrix().inverse());
	return {x: point.x / previewCanvas.width * artBrushMasks.frame.canvas.width, y: point.y / previewCanvas.height * artBrushMasks.frame.canvas.height};
}
function updateArtBrushCursor(e) {
	const isBrush = document.querySelector('#art-brush-tool').value == 'brush' && !artBrushSpaceHeld && !artBrushPan;
	artBrushCursor.style.display = isBrush ? 'block' : 'none';
	previewCanvas.style.cursor = artBrushSpaceHeld || artBrushPan ? 'grab' : 'crosshair';
	const rect = previewCanvas.getBoundingClientRect();
	const size = getArtBrushValue('size') * artBrushView.zoom * rect.width / (card.landscape ? cardCanvas.height : cardCanvas.width);
	artBrushCursor.style.left = e.clientX + 'px';
	artBrushCursor.style.top = e.clientY + 'px';
	artBrushCursor.style.width = artBrushCursor.style.height = size + 'px';
	artBrushCursor.style.borderStyle = e.altKey ? 'dashed' : 'solid';
}
function artBrushKeyDown(e) {
	if (!artBrushActive || e.target.matches?.('textarea, input:not([type=checkbox], [type=range], [type=file])')) {return;}
	if ((e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() == 'z') {
		e.preventDefault();
		undoArtBrush();
	} else if (e.key == 'Alt' && artBrushHover) {
		e.preventDefault(); //keeps the browser from focusing its menu
	} else if (e.key == ' ' && artBrushHover) {
		e.preventDefault();
		artBrushSpaceHeld = true;
	} else if ((e.key == '[' || e.key == ']') || (!e.ctrlKey && !e.metaKey && (e.key == '-' || e.key == '+'))) { //- and + since brackets are awkward on many keyboard layouts
		e.preventDefault();
		const size = document.querySelector('#art-brush-size');
		const step = Math.max(5, Math.round(size.value * 0.15 / 5) * 5);
		size.value = parseInt(size.value) + (e.key == ']' || e.key == '+' ? step : -step);
		artBrushCursor.style.width = artBrushCursor.style.height = size.value * artBrushView.zoom * previewCanvas.getBoundingClientRect().width / (card.landscape ? cardCanvas.height : cardCanvas.width) + 'px';
	}
}
function artBrushKeyUp(e) {
	if (e.key == ' ' && artBrushSpaceHeld) {
		e.preventDefault(); //keeps a focused button or checkbox from being pressed
		artBrushSpaceHeld = false;
	}
}
function artBrushStart(e) {
	if (!artBrushActive || artBrushStroke || artBrushPan) {return;}
	if (e.button == 1 || (e.button == 0 && artBrushSpaceHeld)) {
		e.preventDefault();
		previewCanvas.setPointerCapture(e.pointerId);
		const point = getPreviewPoint(e);
		artBrushPan = {pointerId:e.pointerId, x:point.x - artBrushView.x, y:point.y - artBrushView.y};
		return;
	}
	if (e.button != 0) {return;}
	e.preventDefault();
	const mode = e.altKey ? 'frame' : document.querySelector('#art-brush-mode').value; //alt always restores
	if (!beginArtBrushStroke(mode, getArtBrushValue('opacity') / 100)) {return;}
	const point = getArtBrushPoint(e);
	if (document.querySelector('#art-brush-tool').value == 'wand') {
		if (selectSimilarArt(point)) {
			finishArtBrushStroke();
		} else {
			artBrushStroke.masks.forEach(name => {artBrushMasks[name].visible = artBrushMasks[name].wasVisible;});
			artBrushStroke = null;
		}
		return;
	}
	previewCanvas.setPointerCapture(e.pointerId);
	artBrushStroke.pointerId = e.pointerId;
	artBrushStroke.x = point.x;
	artBrushStroke.y = point.y;
	stampArtBrush(point.x, point.y);
	queueArtBrushRedraw();
}
function artBrushMove(e) {
	if (!artBrushActive) {return;}
	artBrushHover = true;
	updateArtBrushCursor(e);
	if (artBrushPan?.pointerId == e.pointerId) {
		const position = getPreviewPoint(e);
		moveArtBrushView(position.x - artBrushPan.x, position.y - artBrushPan.y);
		return;
	}
	const stroke = artBrushStroke;
	if (!stroke || stroke.pointerId != e.pointerId) {return;}
	//stamp the brush at even intervals between the last point and this one
	const point = getArtBrushPoint(e);
	const spacing = Math.max(1, getArtBrushValue('size') * artBrushScale / 8);
	const distance = Math.hypot(point.x - stroke.x, point.y - stroke.y);
	const steps = Math.floor(distance / spacing);
	if (steps == 0) {return;}
	const stepX = (point.x - stroke.x) / distance * spacing;
	const stepY = (point.y - stroke.y) / distance * spacing;
	for (var i = 0; i < steps; i ++) {
		stroke.x += stepX;
		stroke.y += stepY;
		stampArtBrush(stroke.x, stroke.y);
	}
	queueArtBrushRedraw();
}
function artBrushEnd(e) {
	if (artBrushPan?.pointerId == e.pointerId) {
		artBrushPan = null;
	} else if (artBrushStroke?.pointerId == e.pointerId) {
		finishArtBrushStroke();
	}
}
//STROKES (a stroke is collected on its own canvas first, so that opacity applies to it as a whole)
function beginArtBrushStroke(mode, opacity) {
	if (!isArtReady()) {
		notify('Please choose your art before painting it over the frame.', 3);
		return false;
	}
	fitArtBrushMasks();
	const canvas = artBrushMasks.frame.canvas;
	resizeCanvas(artBrushStrokeCanvas, canvas.width, canvas.height);
	artBrushStroke = {...artBrushModes[mode], opacity:opacity};
	artBrushStroke.masks.forEach(name => {
		const mask = artBrushMasks[name];
		resizeCanvas(mask.base, canvas.width, canvas.height);
		mask.baseContext.drawImage(mask.canvas, 0, 0);
		mask.wasVisible = mask.visible;
		mask.visible = true;
	});
	return true;
}
function applyArtBrushStroke() {
	artBrushStroke.masks.forEach(name => {
		const {canvas, context, base} = artBrushMasks[name];
		context.clearRect(0, 0, canvas.width, canvas.height);
		context.drawImage(base, 0, 0);
		context.save();
		context.globalAlpha = artBrushStroke.opacity;
		context.globalCompositeOperation = artBrushStroke.erase ? 'destination-out' : 'source-over';
		context.drawImage(artBrushStrokeCanvas, 0, 0);
		context.restore();
	});
}
function finishArtBrushStroke() {
	applyArtBrushStroke();
	artBrushStroke.masks.forEach(name => {
		const {canvas, context} = artBrushMasks[name];
		const pixels = context.getImageData(0, 0, canvas.width, canvas.height).data;
		artBrushMasks[name].visible = false;
		for (var i = 3; i < pixels.length; i += 4) {
			if (pixels[i] > 0) {
				artBrushMasks[name].visible = true;
				break;
			}
		}
	});
	artBrushStroke = null;
	rememberArtBrush();
	storeArtBrush();
	drawCard();
}
function stampArtBrush(x, y) {
	const radius = getArtBrushValue('size') * artBrushScale / 2;
	const hardness = 1 - getArtBrushValue('softness') / 100;
	const gradient = artBrushStrokeContext.createRadialGradient(x, y, 0, x, y, radius);
	gradient.addColorStop(0, 'rgba(255, 255, 255, 1)');
	gradient.addColorStop(Math.min(hardness, 0.95), 'rgba(255, 255, 255, 1)');
	gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
	artBrushStrokeContext.fillStyle = gradient;
	artBrushStrokeContext.beginPath();
	artBrushStrokeContext.arc(x, y, radius, 0, Math.PI * 2);
	artBrushStrokeContext.fill();
}
//Magic wand: fills the stroke with the connected area of the art whose colors are close to the clicked one
function selectSimilarArt(point) {
	const {width, height} = artBrushStrokeCanvas;
	const x = Math.floor(point.x);
	const y = Math.floor(point.y);
	const canvas = document.createElement('canvas');
	resizeCanvas(canvas, width, height);
	const context = canvas.getContext('2d', {willReadFrequently: true});
	context.scale(artBrushScale, artBrushScale);
	drawArt(context);
	const pixels = context.getImageData(0, 0, width, height).data;
	const start = y * width + x;
	if (x < 0 || y < 0 || x >= width || y >= height || pixels[start * 4 + 3] == 0) {
		notify('There is no art at this spot.', 3);
		return false;
	}
	const [red, green, blue] = pixels.slice(start * 4, start * 4 + 3);
	const limit = (getArtBrushValue('tolerance') / 100 * 441) ** 2; //441 is the distance between black and white
	const selection = new ImageData(width, height);
	const selected = new Uint32Array(selection.data.buffer);
	const stack = [start];
	const visit = i => {
		const p = i * 4;
		if (selected[i] == 0 && pixels[p + 3] > 0 && (pixels[p] - red) ** 2 + (pixels[p + 1] - green) ** 2 + (pixels[p + 2] - blue) ** 2 <= limit) {
			selected[i] = 0xffffffff;
			stack.push(i);
		}
	};
	selected[start] = 0xffffffff;
	while (stack.length > 0) {
		const i = stack.pop();
		const column = i % width;
		if (column > 0) {visit(i - 1);}
		if (column < width - 1) {visit(i + 1);}
		if (i >= width) {visit(i - width);}
		if (i < width * (height - 1)) {visit(i + width);}
	}
	//fill small holes, such as sparks or noise within the selection
	const maxHole = width * height / 2000;
	const visited = new Uint8Array(width * height);
	for (var i = 0; i < visited.length; i ++) {
		if (selected[i] != 0 || visited[i]) {continue;}
		const hole = [i];
		visited[i] = 1;
		const visitHole = j => {
			if (selected[j] == 0 && !visited[j]) {
				visited[j] = 1;
				hole.push(j);
			}
		};
		for (var k = 0; k < hole.length; k ++) {
			const column = hole[k] % width;
			if (column > 0) {visitHole(hole[k] - 1);}
			if (column < width - 1) {visitHole(hole[k] + 1);}
			if (hole[k] >= width) {visitHole(hole[k] - width);}
			if (hole[k] < width * (height - 1)) {visitHole(hole[k] + width);}
		}
		if (hole.length <= maxHole) {hole.forEach(j => {selected[j] = 0xffffffff;});}
	}
	context.putImageData(selection, 0, 0);
	artBrushStrokeContext.save();
	artBrushStrokeContext.filter = `blur(${0.7 + getArtBrushValue('softness') / 20}px)`; //smooths the jagged edge
	artBrushStrokeContext.drawImage(canvas, 0, 0);
	artBrushStrokeContext.restore();
	return true;
}
//Adds the opaque parts of an image to the painted area. The image must be a cutout of the art or of the whole card
function importArtBrushCutout(imageSource) {
	const image = new Image();
	image.onerror = () => notify('This cutout could not be loaded.', 3);
	image.onload = () => {
		const ratio = image.width / image.height;
		const matches = otherRatio => Math.abs(ratio / otherRatio - 1) < 0.02;
		const matchesArt = matches(art.naturalWidth / art.naturalHeight);
		if (isArtReady() && !matchesArt && !matches(cardCanvas.width / cardCanvas.height)) {
			notify('The cutout needs the same proportions as your art, so that it can be lined up with it. Please don\'t crop it.', 5);
			return;
		}
		const canvas = document.createElement('canvas');
		resizeCanvas(canvas, Math.min(image.width, 2000), Math.round(Math.min(image.width, 2000) / ratio));
		const context = canvas.getContext('2d', {willReadFrequently: true});
		context.drawImage(image, 0, 0, canvas.width, canvas.height);
		const pixels = context.getImageData(0, 0, canvas.width, canvas.height).data;
		var transparent = false;
		for (var i = 3; i < pixels.length && !transparent; i += 4) {
			transparent = pixels[i] < 128;
		}
		if (!transparent) {
			notify('This image has no transparent background, so there is nothing to cut out.', 5);
			return;
		}
		context.globalCompositeOperation = 'source-in';
		context.fillStyle = 'white';
		context.fillRect(0, 0, canvas.width, canvas.height);
		if (artBrushStroke || !beginArtBrushStroke(document.querySelector('#art-brush-mode').value == 'artText' ? 'artText' : 'art', 1)) {return;}
		artBrushStrokeContext.save();
		if (matchesArt) {
			const matrix = getArtMatrix();
			artBrushStrokeContext.scale(artBrushScale, artBrushScale);
			artBrushStrokeContext.transform(matrix.a, matrix.b, matrix.c, matrix.d, matrix.e, matrix.f);
			artBrushStrokeContext.drawImage(canvas, 0, 0, 1, 1);
		} else {
			artBrushStrokeContext.drawImage(canvas, 0, 0, artBrushStrokeCanvas.width, artBrushStrokeCanvas.height);
		}
		artBrushStrokeContext.restore();
		finishArtBrushStroke();
	};
	image.src = imageSource;
}
//SAVING
function storeArtBrush() {
	const {frame, text} = artBrushMasks;
	card.artBrush = !frame.visible && !text.visible ? null : {
		src: frame.visible ? frame.canvas.toDataURL('image/png') : null,
		textSrc: text.visible ? text.canvas.toDataURL('image/png') : null,
		marginX: artBrushMargins.x,
		marginY: artBrushMargins.y,
		art: artBrushArt
	};
}
function rememberArtBrush() {
	artBrushHistory.push(card.artBrush || null);
	if (artBrushHistory.length > 30) {artBrushHistory.shift();}
}
function undoArtBrush() {
	if (artBrushStroke) {return;}
	if (artBrushHistory.length == 0) {
		notify('There are no brush strokes to undo.', 3);
		return;
	}
	card.artBrush = artBrushHistory.pop();
	loadArtBrush();
}
function clearArtBrush() {
	if (!card.artBrush) {return;}
	rememberArtBrush();
	card.artBrush = null;
	loadArtBrush();
}
//Restores the masks from card.artBrush
async function loadArtBrush() {
	const saved = card.artBrush;
	const sources = {frame:saved?.src, text:saved?.textSrc};
	const images = {};
	await Promise.all(Object.keys(sources).filter(name => sources[name]).map(name => new Promise(resolve => {
		ImageLoadTracker.track(sources[name]);
		const image = new Image();
		image.onload = () => {
			images[name] = image;
			resolve();
		};
		image.onerror = resolve;
		image.src = sources[name];
	})));
	if (card.artBrush != saved || artBrushStroke) {return;} //something else was loaded or painted in the meantime
	Object.keys(artBrushMasks).forEach(name => {
		const mask = artBrushMasks[name];
		mask.visible = name in images;
		if (mask.visible) {
			resizeCanvas(mask.canvas, images[name].width, images[name].height);
			mask.context.drawImage(images[name], 0, 0);
		} else {
			mask.context.clearRect(0, 0, mask.canvas.width, mask.canvas.height);
		}
	});
	artBrushMargins = {x:saved?.marginX || 0, y:saved?.marginY || 0};
	artBrushArt = saved?.art || null;
	drawCard();
}
//Loads the brush of a newly loaded card
function resetArtBrush() {
	artBrushHistory = [];
	artBrushStroke = null;
	document.querySelector('#art-brush-lock').checked = card.artBrushLock !== false;
	document.querySelector('#art-brush-shadow').value = card.artBrushShadow || 0;
	Object.values(artBrushMasks).forEach(mask => {mask.visible = false;}); //hide the previous card's until the new ones are loaded
	loadArtBrush();
}
//SET SYMBOL TAB
function uploadSetSymbol(imageSource, otherParams) {
	ImageLoadTracker.track(imageSource);
	setSymbol.src = imageSource;
	if (otherParams && otherParams == 'resetSetSymbol') {
		setSymbol.onload = function() {
			resetSetSymbol();
			setSymbol.onload = setSymbolEdited;
		};
	}
}
function setSymbolEdited() {
	card.setSymbolSource = getSavedSource(setSymbol);
	if (document.querySelector('#lockSetSymbolURL').checked) {
		localStorage.setItem('lockSetSymbolURL', card.setSymbolSource);
	}
	localStorage.setItem('set-symbol-source', document.querySelector('#set-symbol-source').value);
	card.setSymbolX = document.querySelector('#setSymbol-x').value / card.width;
	card.setSymbolY = document.querySelector('#setSymbol-y').value / card.height;
	card.setSymbolZoom = document.querySelector('#setSymbol-zoom').value / 100;
	drawCard();
}
function resetSetSymbol() {
	if (card.setSymbolBounds == undefined) {
		return;
	}
	document.querySelector('#setSymbol-x').value = Math.round(scaleX(card.setSymbolBounds.x));
	document.querySelector('#setSymbol-y').value = Math.round(scaleY(card.setSymbolBounds.y));
	var setSymbolZoom;
	if (setSymbol.width / setSymbol.height > scaleWidth(card.setSymbolBounds.width) / scaleHeight(card.setSymbolBounds.height)) {
		setSymbolZoom = (scaleWidth(card.setSymbolBounds.width) / setSymbol.width * 100).toFixed(1);
	} else {
		setSymbolZoom = (scaleHeight(card.setSymbolBounds.height) / setSymbol.height * 100).toFixed(1);
	}
	document.querySelector('#setSymbol-zoom').value = setSymbolZoom;
	if (card.setSymbolBounds.horizontal == 'center') {
		document.querySelector('#setSymbol-x').value = Math.round(scaleX(card.setSymbolBounds.x) - (setSymbol.width * setSymbolZoom / 100) / 2 - scaleWidth(card.marginX));
	} else if (card.setSymbolBounds.horizontal == 'right') {
		document.querySelector('#setSymbol-x').value = Math.round(scaleX(card.setSymbolBounds.x) - (setSymbol.width * setSymbolZoom / 100) - scaleWidth(card.marginX));
	}
	if (card.setSymbolBounds.vertical == 'center') {
		document.querySelector('#setSymbol-y').value = Math.round(scaleY(card.setSymbolBounds.y) - (setSymbol.height * setSymbolZoom / 100) / 2 - scaleHeight(card.marginY));
	} else if (card.setSymbolBounds.vertical == 'bottom') {
		document.querySelector('#setSymbol-y').value = Math.round(scaleY(card.setSymbolBounds.y) - (setSymbol.height * setSymbolZoom / 100) - scaleHeight(card.marginY));
	}
	setSymbolEdited();
}
function fetchSetSymbol() {
	var setCode = document.querySelector('#set-symbol-code').value.toLowerCase() || 'cmd';
	if (document.querySelector('#lockSetSymbolCode').checked) {
		localStorage.setItem('lockSetSymbolCode', setCode);
	}
	var setRarity = document.querySelector('#set-symbol-rarity').value.toLowerCase().replace('uncommon', 'u').replace('common', 'c').replace('rare', 'r').replace('mythic', 'm') || 'c';
	if (['a22', 'a23', 'j22', 'hlw'].includes(setCode.toLowerCase())) {
		uploadSetSymbol(fixUri(`/img/setSymbols/custom/${setCode.toLowerCase()}-${setRarity}.png`), 'resetSetSymbol');
	} else if (['cc', 'logan', 'joe'].includes(setCode.toLowerCase())) {
		uploadSetSymbol(fixUri(`/img/setSymbols/custom/${setCode.toLowerCase()}-${setRarity}.svg`), 'resetSetSymbol');
	} else if (document.querySelector("#set-symbol-source").value == 'gatherer') {
		if (setSymbolAliases.has(setCode.toLowerCase())) setCode = setSymbolAliases.get(setCode.toLowerCase());
		uploadSetSymbol('http://gatherer.wizards.com/Handlers/Image.ashx?type=symbol&set=' + setCode + '&size=large&rarity=' + setRarity, 'resetSetSymbol');
    } else if (document.querySelector("#set-symbol-source").value == 'hexproof') {
        if (setSymbolAliases.has(setCode.toLowerCase())) setCode = setSymbolAliases.get(setCode.toLowerCase());
        var hexproofUrl = 'https://api.hexproof.io/symbols/set/' + setCode + '/' + setRarity;
        // Use CORS proxy for hexproof.io
        if (params.get('noproxy') == null) {
            hexproofUrl = 'https://corsproxy.io/?url=' + encodeURIComponent(hexproofUrl);
        }
        uploadSetSymbol(hexproofUrl, 'resetSetSymbol');
	} else {
		var extension = 'svg';
		if (['xxxx'].includes(setCode.toLowerCase())) {
			extension = 'png';
		}
		if (setSymbolAliases.has(setCode.toLowerCase())) setCode = setSymbolAliases.get(setCode.toLowerCase());
		uploadSetSymbol(fixUri(`/img/setSymbols/official/${setCode.toLowerCase()}-${setRarity}.` + extension), 'resetSetSymbol');
	}
}
function lockSetSymbolCode() {
	var savedValue = '';
	if (document.querySelector('#lockSetSymbolCode').checked) {
		savedValue = document.querySelector('#set-symbol-code').value;
	}
	localStorage.setItem('lockSetSymbolCode', savedValue);
}
function lockSetSymbolURL() {
	var savedValue = '';
	if (document.querySelector('#lockSetSymbolURL').checked) {
		savedValue = card.setSymbolSource;
	}
	localStorage.setItem('lockSetSymbolURL', savedValue);
}
//WATERMARK TAB
function uploadWatermark(imageSource, otherParams) {
	ImageLoadTracker.track(imageSource);
	watermark.src = imageSource;
	if (otherParams && otherParams == 'resetWatermark') {
		watermark.onload = function() {
			resetWatermark();
			watermark.onload = watermarkEdited;
		};
	}
}
function watermarkLeftColor(c) {
	card.watermarkLeft = c;
	watermarkEdited();
}
function watermarkRightColor(c) {
	card.watermarkRight = c;
	watermarkEdited();
}
function watermarkEdited() {
	card.watermarkSource = getSavedSource(watermark);
	card.watermarkX = document.querySelector('#watermark-x').value / card.width;
	card.watermarkY = document.querySelector('#watermark-y').value / card.height;
	card.watermarkZoom = document.querySelector('#watermark-zoom').value / 100;
	if (card.watermarkLeft == "none" && document.querySelector('#watermark-left').value != "none") {
		card.watermarkLeft = document.querySelector('#watermark-left').value;
	}
	// card.watermarkLeft = document.querySelector('#watermark-left').value;
	// card.watermarkRight =  document.querySelector('#watermark-right').value;
	card.watermarkOpacity = document.querySelector('#watermark-opacity').value / 100;
	watermarkContext.globalCompositeOperation = 'source-over';
	watermarkContext.globalAlpha = 1;
	watermarkContext.clearRect(0, 0, watermarkCanvas.width, watermarkCanvas.height);
	if (card.watermarkLeft != 'none' && !card.watermarkSource.includes('/blank.png') && card.watermarkZoom > 0) {
		if (card.watermarkRight != 'none') {
			watermarkContext.drawImage(right, scaleX(0), scaleY(0), scaleWidth(1), scaleHeight(1));
			watermarkContext.globalCompositeOperation = 'source-in';
			if (card.watermarkRight == 'default') {
				watermarkContext.drawImage(watermark, scaleX(card.watermarkX), scaleY(card.watermarkY), watermark.width * card.watermarkZoom, watermark.height * card.watermarkZoom);
			} else {
				watermarkContext.fillStyle = card.watermarkRight;
				watermarkContext.fillRect(0, 0, watermarkCanvas.width, watermarkCanvas.height);
			}
			watermarkContext.globalCompositeOperation = 'destination-over';
		}
		if (card.watermarkLeft == 'default') {
			watermarkContext.drawImage(watermark, scaleX(card.watermarkX), scaleY(card.watermarkY), watermark.width * card.watermarkZoom, watermark.height * card.watermarkZoom);
		} else {
			watermarkContext.fillStyle = card.watermarkLeft;
			watermarkContext.fillRect(0, 0, watermarkCanvas.width, watermarkCanvas.height);
		}
		watermarkContext.globalCompositeOperation = 'destination-in';
		watermarkContext.drawImage(watermark, scaleX(card.watermarkX), scaleY(card.watermarkY), watermark.width * card.watermarkZoom, watermark.height * card.watermarkZoom);
		watermarkContext.globalAlpha = card.watermarkOpacity;
		watermarkContext.fillRect(0, 0, watermarkCanvas.width, watermarkCanvas.height);
	}
	drawCard();
}
function resetWatermark() {
	var watermarkZoom;
	if (watermark.width / watermark.height > scaleWidth(card.watermarkBounds.width) / scaleHeight(card.watermarkBounds.height)) {
		watermarkZoom = (scaleWidth(card.watermarkBounds.width) / watermark.width * 100).toFixed(1);
	} else {
		watermarkZoom = (scaleHeight(card.watermarkBounds.height) / watermark.height * 100).toFixed(1);
	}
	document.querySelector('#watermark-zoom').value = watermarkZoom;
	document.querySelector('#watermark-x').value = Math.round(scaleX(card.watermarkBounds.x) - watermark.width * watermarkZoom / 200 - scaleWidth(card.marginX));
	document.querySelector('#watermark-y').value = Math.round(scaleY(card.watermarkBounds.y) - watermark.height * watermarkZoom / 200 - scaleHeight(card.marginY));
	watermarkEdited();
}
//svg cropper
function getSetSymbolWatermark(url, targetImage = watermark) {
	if (!url.includes('/')) {
		url = 'https://cdn.jsdelivr.net/npm/keyrune/svg/' + url + '.svg';
	}
	xhttp = new XMLHttpRequest();
	xhttp.open('GET', url, true);
	xhttp.overrideMimeType('image/svg+xml');
	xhttp.onload = function(event) {
		if (this.readyState == 4 && this.status == 200) {
		    var svg = document.body.appendChild(xhttp.responseXML.documentElement);
		    var box = svg.getBBox(svg);
			svg.setAttribute('viewBox', [box.x, box.y, box.width, box.height].join(' '));
			svg.setAttribute('width', box.width);
			svg.setAttribute('height', box.height);
			uploadWatermark('data:image/svg+xml,' + encodeURIComponent(svg.outerHTML), 'resetWatermark');
			svg.remove();
		} else if (this.status == 404) {
			throw new Error('Improper Set Code');
		}
	}
	xhttp.send();
}
//Bottom Info Tab
async function loadBottomInfo(textObjects = []) {
	await bottomInfoContext.clearRect(0, 0, bottomInfoCanvas.width, bottomInfoCanvas.height);
	card.bottomInfo = null;
	card.bottomInfo = textObjects;
	await bottomInfoEdited();
	bottomInfoEdited();
}
async function bottomInfoEdited() {
	await bottomInfoContext.clearRect(0, 0, bottomInfoCanvas.width, bottomInfoCanvas.height);
	card.infoNumber = document.querySelector('#info-number').value;
	card.infoRarity = document.querySelector('#info-rarity').value;
	card.infoSet = document.querySelector('#info-set').value;
	card.infoLanguage = document.querySelector('#info-language').value;
	card.infoArtist = document.querySelector('#info-artist').value;
	card.infoYear = document.querySelector('#info-year').value;
	card.infoNote = document.querySelector('#info-note').value;

	if (document.querySelector('#enableCollectorInfo').checked) {
		for (var textObject of Object.entries(card.bottomInfo)) {
			if (["NOT FOR SALE", "Wizards of the Coast", "CardConjurer.com", "cardconjurer.com"].some(v => textObject[1].text.includes(v))) {
				continue;
			} else {
				textObject[1].name = textObject[0];
				await writeText(textObject[1], bottomInfoContext);
			}
			continue;
		}
	}

	drawCard();
}
async function serialInfoEdited() {
	card.serialNumber = document.querySelector('#serial-number').value;
	card.serialTotal = document.querySelector('#serial-total').value;
	card.serialX = document.querySelector('#serial-x').value;
	card.serialY = document.querySelector('#serial-y').value;
	card.serialScale = document.querySelector('#serial-scale').value;

	drawCard();
}

async function resetSerial() {
	card.serialX = scaleX(172/2010);
	card.serialY = scaleY(1383/2814);
	card.serialScale = 1.0;

	document.querySelector('#serial-x').value = card.serialX;
	document.querySelector('#serial-y').value = card.serialY;
	document.querySelector('#serial-scale').value = card.serialScale;

	drawCard();
}

function artistEdited(value) {
	document.querySelector('#art-artist').value = value;
	document.querySelector('#info-artist').value = value;
	bottomInfoEdited();
}
//The artist of an imported card or art. If the artist is locked, that one is used instead
function importArtist(value) {
	artistEdited(localStorage.getItem('lockArtist') || value);
}
//Remembers the current artist while it's locked (an empty one doesn't keep an import from filling it in)
function lockArtist() {
	if (document.querySelector('#lockArtist').checked) {
		localStorage.setItem('lockArtist', document.querySelector('#art-artist').value);
	} else {
		localStorage.removeItem('lockArtist');
	}
}
function toggleStarDot() {
	for (var key of Object.keys(card.bottomInfo)) {
		var text = card.bottomInfo[key].text
		if (text.includes('*')) {
			card.bottomInfo[key].text = text.replace('*', ' \u2022 ');
		} else {
			card.bottomInfo[key].text = text.replace(' \u2022 ', '*');
		}
	}
	defaultCollector.starDot = !defaultCollector.starDot;
	bottomInfoEdited();
}
function enableNewCollectorInfoStyle() {
	localStorage.setItem('enableNewCollectorStyle', document.querySelector('#enableNewCollectorStyle').checked);
	setBottomInfoStyle();
	bottomInfoEdited();
}
function enableCollectorInfo() {
	localStorage.setItem('enableCollectorInfo', document.querySelector('#enableCollectorInfo').checked);
	bottomInfoEdited();
}
function setDownloadPrintName(value) {
	localStorage.setItem('downloadPrintName', value);
}
function enableImportCollectorInfo() {
	localStorage.setItem('enableImportCollectorInfo', document.querySelector('#enableImportCollectorInfo').checked);
}
function setAutoFrame() {
	var value = document.querySelector('#autoFrame').value;
	localStorage.setItem('autoFrame', value);
	updateAutoFrameLists();

	if (value !== 'false') {
		document.querySelector('#autoLoadFrameVersion').checked = true;
		localStorage.setItem('autoLoadFrameVersion', 'true');
	}

	autoFrame();
}
//"Edit list": the automatic frames that are hidden from the list (and from the one of the batch import) are saved by
//their values, so that new ones are shown. The options are removed, as Safari ignores hidden ones.
var autoFrameOptions = Array.from(document.querySelectorAll('#autoFrame > option'), option => option.cloneNode(true));
function getHiddenAutoFrames() {
	return JSON.parse(localStorage.getItem('hiddenAutoFrames') || '[]').filter(value => autoFrameOptions.some(option => !option.disabled && option.value == value));
}
function setHiddenAutoFrames(values) {
	localStorage.setItem('hiddenAutoFrames', JSON.stringify(values));
	updateAutoFrameLists();
}
//A hidden frame stays in the list while it is selected, otherwise the card would get another frame
function updateAutoFrameList(select, selected = select.value) {
	var hidden = getHiddenAutoFrames();
	var options = autoFrameOptions.filter(option => option.disabled || option.value == selected || !hidden.includes(option.value));
	//headings without frames
	options = options.filter((option, i) => !option.disabled || (options[i + 1] && !options[i + 1].disabled));
	select.replaceChildren(...options.map(option => option.cloneNode(true)));
	select.value = selected;
}
function updateAutoFrameLists() {
	updateAutoFrameList(document.querySelector('#autoFrame'));
	updateAutoFrameList(document.querySelector('#batch-frame'));
	var hidden = getHiddenAutoFrames();
	var open = !document.querySelector('#auto-frame-editor').classList.contains('hidden');
	document.querySelector('#auto-frame-edit').textContent = open ? 'Done' : 'Edit list' + (hidden.length ? ` (${hidden.length} hidden)` : '');
	document.querySelector('#auto-frame-show-all').disabled = !hidden.length;
	document.querySelectorAll('#auto-frame-choices input').forEach(input => {input.checked = !hidden.includes(input.value);});
}
function toggleAutoFrameEditor() {
	var choices = document.querySelector('#auto-frame-choices');
	if (!choices.children.length) {
		var grid;
		autoFrameOptions.filter(option => option.value != 'false').forEach(option => {
			if (option.disabled || !grid) {
				var heading = document.createElement('h5');
				heading.className = 'input-description';
				heading.textContent = option.disabled ? option.textContent : 'General';
				grid = document.createElement('div');
				grid.className = 'input-grid margin-bottom';
				choices.append(heading, grid);
			}
			if (!option.disabled) {
				var label = document.createElement('label');
				label.className = 'checkbox-container input';
				label.textContent = option.textContent;
				var input = document.createElement('input');
				input.type = 'checkbox';
				input.value = option.value;
				input.onchange = () => setHiddenAutoFrames(getHiddenAutoFrames().filter(value => value != input.value).concat(input.checked ? [] : input.value));
				var checkmark = document.createElement('span');
				checkmark.className = 'checkmark';
				label.append(input, checkmark);
				grid.append(label);
			}
		});
	}
	var open = !document.querySelector('#auto-frame-editor').classList.toggle('hidden');
	document.querySelector('#auto-frame-edit').setAttribute('aria-expanded', open);
	updateAutoFrameLists();
}
function showAllAutoFrames() {
	setHiddenAutoFrames([]);
}
//Builds the chosen frame again, as if it had just been chosen (for example for a card that was loaded)
function applyAutoFrame() {
	if (document.querySelector('#autoFrame').value == 'false') {
		notify('Choose a frame under "Automatically update frame" first.', 5);
		return;
	}
	autoFramePack = null; //the card may have another layout than the last automatic frame
	setAutoFrame();
}
//"Frame color": card.frameColors are the chosen colors ([] for colorless), without it they are detected automatically
function toggleFrameColor(color) {
	var colors = card.frameColors || [];
	if (color == 'auto') {
		delete card.frameColors;
	} else if (color == 'C') {
		card.frameColors = [];
	} else {
		colors = ['W', 'U', 'B', 'R', 'G'].filter(other => colors.includes(other) != (other == color));
		if (colors.length) {
			card.frameColors = colors;
		} else {
			delete card.frameColors;
		}
	}
	showFrameColors();
	autoFrame();
}
function showFrameColors() {
	document.querySelectorAll('#frame-colors button').forEach(button => {
		var color = button.dataset.color;
		var selected = !card.frameColors ? color == 'auto' : (card.frameColors.length ? card.frameColors.includes(color) : color == 'C');
		button.classList.toggle('selected', selected);
		button.setAttribute('aria-pressed', selected);
	});
}
function setAutoFrameMargin() {
	localStorage.setItem('autoFrameMargin', document.querySelector('#autoFrameMargin').checked);
	document.querySelector('#batch-margin').checked = document.querySelector('#autoFrameMargin').checked;
	autoFrame();
}
function setAutofit() {
	localStorage.setItem('autoFit', document.querySelector('#art-update-autofit').checked);
}
function setPreserveArtPosition() {
	localStorage.setItem('preserveArtPosition', document.querySelector('#art-preserve-position').checked);
}
function setArtWheelZoom() {
	localStorage.setItem('artWheelZoom', document.querySelector('#art-wheel-zoom').checked);
}
function removeDefaultCollector() {
	defaultCollector = {}; //{number: year, rarity:'P', setCode:'MTG', lang:'EN', starDot:false};
	localStorage.removeItem('defaultCollector'); //localStorage.setItem('defaultCollector', JSON.stringify(defaultCollector));
}
function setDefaultCollector() {
	starDot = defaultCollector.starDot;
	defaultCollector = {
		number: document.querySelector('#info-number').value,
		rarity: document.querySelector('#info-rarity').value,
		setCode: document.querySelector('#info-set').value,
		lang: document.querySelector('#info-language').value,
		note: document.querySelector('#info-note').value,
		starDot: starDot
	};
	localStorage.setItem('defaultCollector', JSON.stringify(defaultCollector));
}
function drawSetSymbol(cardContext, setSymbol, bounds) {
    if (!bounds) return;
    
    const symbolWidth = setSymbol.width * card.setSymbolZoom;
    const symbolHeight = setSymbol.height * card.setSymbolZoom; 
    const x = scaleX(card.setSymbolX);
    const y = scaleY(card.setSymbolY);

    if (bounds.outlineWidth && bounds.outlineWidth > 0) {
        // Create temp canvas for outlined symbol
        const tempCanvas = document.createElement('canvas');
        const tempCtx = tempCanvas.getContext('2d');
        
        // Scale the outline width the same way text outlines are scaled
        const outlineWidth = scaleHeight(bounds.outlineWidth);
        const margin = outlineWidth * 2;
        tempCanvas.width = symbolWidth + margin;
        tempCanvas.height = symbolHeight + margin;
        
        // Setup stroke style (similar to text outline system)
        tempCtx.strokeStyle = bounds.outlineColor || 'black';
        tempCtx.lineWidth = outlineWidth;
        tempCtx.lineJoin = bounds.lineJoin || 'round';
        tempCtx.lineCap = bounds.lineCap || 'round';
        
        // First pass: Draw outline by stroking the symbol multiple times in a circle pattern
        const outlineSteps = Math.max(8, Math.ceil(outlineWidth * 2));
        for (let i = 0; i < outlineSteps; i++) {
            const angle = (i / outlineSteps) * Math.PI * 2;
            const offsetX = Math.cos(angle) * (outlineWidth / 2);
            const offsetY = Math.sin(angle) * (outlineWidth / 2);
            
            tempCtx.globalCompositeOperation = 'source-over';
            tempCtx.drawImage(setSymbol, 
                outlineWidth + offsetX, 
                outlineWidth + offsetY, 
                symbolWidth, 
                symbolHeight);
            
            // Apply the outline color
            tempCtx.globalCompositeOperation = 'source-in';
            tempCtx.fillStyle = bounds.outlineColor || 'black';
            tempCtx.fillRect(0, 0, tempCanvas.width, tempCanvas.height);
            tempCtx.globalCompositeOperation = 'destination-over';
        }
        
        // Second pass: Draw the original symbol on top
        tempCtx.globalCompositeOperation = 'source-over';
        tempCtx.drawImage(setSymbol, outlineWidth, outlineWidth, symbolWidth, symbolHeight);

        // Draw to main canvas
        cardContext.drawImage(tempCanvas, 
            x - outlineWidth, 
            y - outlineWidth,
            tempCanvas.width,
            tempCanvas.height);
    } else {
        // Draw main symbol without outline (simple path)
        cardContext.drawImage(setSymbol, x, y, symbolWidth, symbolHeight);
    }
}
//DRAWING THE CARD (putting it all together)
function drawCard() {
	// reset
	cardContext.globalCompositeOperation = 'source-over';
	cardContext.clearRect(0, 0, cardCanvas.width, cardCanvas.height);
	// art
	drawArtWithBackground();
	// frame elements
	if (card.version.includes('planeswalker') && typeof planeswalkerPreFrameCanvas !== "undefined") {
		cardContext.drawImage(planeswalkerPreFrameCanvas, 0, 0, cardCanvas.width, cardCanvas.height);
	}
	cardContext.drawImage(frameCanvas, 0, 0, cardCanvas.width, cardCanvas.height);
	if (card.version.toLowerCase().includes('planeswalker') && typeof planeswalkerPostFrameCanvas !== "undefined") {
		cardContext.drawImage(planeswalkerPostFrameCanvas, 0, 0, cardCanvas.width, cardCanvas.height);
	} else if (card.version.toLowerCase().includes('planeswalker') && typeof planeswalkerCanvas !== "undefined") {
		cardContext.drawImage(planeswalkerCanvas, 0, 0, cardCanvas.width, cardCanvas.height);
	} else if (card.version.toLowerCase().includes('station') && typeof stationPreFrameCanvas !== "undefined") {
		cardContext.drawImage(stationPreFrameCanvas, 0, 0, cardCanvas.width, cardCanvas.height);
	}
	if (card.version.toLowerCase().includes('station') && typeof stationPostFrameCanvas !== "undefined") {
		cardContext.drawImage(stationPostFrameCanvas, 0, 0, cardCanvas.width, cardCanvas.height);
	} else if (card.version.toLowerCase().includes('qrcode') && typeof qrCodeCanvas !== "undefined") {
		cardContext.drawImage(qrCodeCanvas, 0, 0, cardCanvas.width, cardCanvas.height);
	} // REMOVE/DELETE PLANESWALKERCANVAS AFTER A FEW WEEKS
	// art painted over the frame
	drawArtBrush('frame');
	// guidelines
	if (document.querySelector('#show-guidelines').checked) {
		cardContext.drawImage(guidelinesCanvas, scaleX(card.marginX) / 2, scaleY(card.marginY) / 2, cardCanvas.width, cardCanvas.height);
	}
	// watermark
	cardContext.drawImage(watermarkCanvas, 0, 0, cardCanvas.width, cardCanvas.height);
	// custom elements for sagas, classes, and dungeons
	if (card.version.toLowerCase().includes('saga') && typeof sagaCanvas !== "undefined") {
		cardContext.drawImage(sagaCanvas, 0, 0, cardCanvas.width, cardCanvas.height);
	} else if (card.version.includes('class') && !card.version.includes('classic') && typeof classCanvas !== "undefined") {
		cardContext.drawImage(classCanvas, 0, 0, cardCanvas.width, cardCanvas.height);
	} else if (card.version.toLowerCase().includes('dungeon') && typeof dungeonCanvas !== "undefined") {
		cardContext.drawImage(dungeonCanvas, 0, 0, cardCanvas.width, cardCanvas.height);
	}
	// text
	cardContext.drawImage(textCanvas, 0, 0, cardCanvas.width, cardCanvas.height);
	// set symbol
	if (card.setSymbolBounds) {
		drawSetSymbol(cardContext, setSymbol, card.setSymbolBounds); 
	}
	// serial
	if (card.serialNumber || card.serialTotal) {
		var x = parseInt(card.serialX) || 172;
		var y = parseInt(card.serialY) || 1383;
		var scale = parseFloat(card.serialScale) || 1.0;

		cardContext.drawImage(serial, scaleX(x/2010), scaleY(y/2814), scaleWidth(464/2010) * scale, scaleHeight(143/2814) * scale);

		var number = {
			name:"Number",
			text: '{kerning3}' + card.serialNumber || '',
			x: (x+(30 * scale))/2010,
			y: (y+(52 * scale))/2814,
			width: (190 * scale)/2010,
			height: (55 * scale)/2814,
			oneLine: true,
			font: 'gothambold',
			color: 'white',
			size: (55 * scale)/2010,
			align: 'center'
		};

		var total = {
			name:"Number",
			text: '{kerning3}' + card.serialTotal || '',
			x: (x+(251 * scale))/2010,
			y: (y+(52 * scale))/2814,
			width: (190 * scale)/2010,
			height: (55 * scale)/2814,
			oneLine: true,
			font: 'gothambold',
			color: 'white',
			size: (55 * scale)/2010,
			align: 'center'
		};

		writeText(number, cardContext);
		writeText(total, cardContext);
	}
	// bottom info
	if (card.bottomInfoTranslate) {
		cardContext.save();
		cardContext.rotate(Math.PI / 180 * (card.bottomInfoRotate || 0));
		cardContext.translate(card.bottomInfoTranslate.x || 0, card.bottomInfoTranslate.y || 0);
		cardContext.drawImage(bottomInfoCanvas, 0, 0, cardCanvas.width * (card.bottomInfoZoom || 1), cardCanvas.height * (card.bottomInfoZoom || 1));
		cardContext.restore();
	} else {
		cardContext.drawImage(bottomInfoCanvas, 0, 0, cardCanvas.width, cardCanvas.height);
	}

	// art painted over the text
	drawArtBrush('text');

	// cutout the corners
	cardContext.globalCompositeOperation = 'destination-out';
	if (!card.noCorners && (card.marginX == 0 && card.marginY == 0)) {
		var w = card.version.startsWith('battle') ? 2100 : getStandardWidth();

		cardContext.drawImage(corner, 0, 0, scaleWidth(59/w), scaleWidth(59/w));
		cardContext.rotate(Math.PI / 2);
		cardContext.drawImage(corner, 0, -card.width, scaleWidth(59/w), scaleWidth(59/w));
		cardContext.rotate(Math.PI / 2);
		cardContext.drawImage(corner, -card.width, -card.height, scaleWidth(59/w), scaleWidth(59/w));
		cardContext.rotate(Math.PI / 2);
		cardContext.drawImage(corner, -card.height, 0, scaleWidth(59/w), scaleWidth(59/w));
		cardContext.rotate(Math.PI / 2);
	}
	// show preview
	drawPreview();

	if (window.cardDrawingPromiseResolver) {
        window.cardDrawingPromiseResolver();
        window.cardDrawingPromiseResolver = null;
	}
}
//DOWNLOADING
function isArtistMissing() {
	return card.infoArtist.replace(/ /g, '') == '' && !card.artSource.includes('/img/blank.png') && !card.artZoom == 0;
}
function downloadCard(alt = false, jpeg = false, name = getDownloadName()) {
	if (isArtistMissing()) {
		notify('You must credit an artist before downloading!', 5);
	} else {
		// Prep file information
		var imageDataURL;
		var imageName = name;
		if (jpeg) {
			imageDataURL = cardCanvas.toDataURL('image/jpeg', 0.8);
			imageName = imageName + '.jpg';
		} else {
			imageDataURL = cardCanvas.toDataURL('image/png');
			imageName = imageName + '.png';
		}
		// Download image
		if (alt) {
			const newWindow = window.open('about:blank');
			setTimeout(function(){
				newWindow.document.body.appendChild(newWindow.document.createElement('img')).src = imageDataURL;
				newWindow.document.querySelector('img').style = 'max-height: 100vh; max-width: 100vw;';
				newWindow.document.body.style = 'padding: 0; margin: 0; text-align: center; background-color: #888;';
				newWindow.document.title = imageName;
			}, 0);
		} else {
			const downloadElement = document.createElement('a');
			downloadElement.download = imageName;
			downloadElement.target = '_blank';
			downloadElement.href = imageDataURL;
			document.body.appendChild(downloadElement);
			downloadElement.click();
			downloadElement.remove();
		}
	}
}
async function bulkDownloadZip() {
    // 1. Initial checks for libraries and saved cards.
    if (typeof JSZip === 'undefined') {
        notify('Required library (JSZip) has not loaded yet. Please wait a moment and try again.', 5);
        return;
    }
    const cardKeys = await cardStorage.keys();
    if (cardKeys.length === 0) {
        notify('No saved cards found to download.', 3);
        return;
    }

    let fileHandle = null;
    let useStreaming = false;

    // 2. Trigger the file picker immediately to capture the user gesture.
    if (window.showSaveFilePicker) {
        try {
            notify('Please choose a location to save your ZIP file.', 15);
            fileHandle = await window.showSaveFilePicker({
                suggestedName: 'CardConjurer_Bulk.zip',
                types: [{
                    description: 'ZIP file',
                    accept: { 'application/zip': ['.zip'] },
                }],
            });
            useStreaming = true;
        } catch (err) {
            // This error occurs if the user clicks "Cancel" in the save dialog.
            if (err.name === 'AbortError') {
                notify('Save operation cancelled.', 3);
                return; // Exit the function entirely if the user cancels.
            }
            // If another error occurs, fall back to the in-memory method.
            console.error("Could not get file handle, falling back to in-memory method:", err);
        }
    }

    // 3. Save the current state and prepare the zip object.
    notify(`Preparing to process ${cardKeys.length} cards...`, 10);
    const zip = new JSZip();
    const cardToSave = JSON.parse(JSON.stringify(card));
    cardToSave.frames.forEach(frame => {
        delete frame.image;
        frame.masks.forEach(mask => delete mask.image);
    });

    // 4. Loop through each saved card to render and add it to the zip object.
    for (const [index, key] of cardKeys.entries()) {
        try {
			notify(`Processing card ${index + 1} of ${cardKeys.length}: ${key}`, 1);

            ImageLoadTracker.start();
            FontLoadTracker.start();
            await loadCard(key);
            drawText();
            
            const imagePromise = ImageLoadTracker.waitForAll();
            const fontPromise = FontLoadTracker.waitForAll();
            await Promise.all([imagePromise, fontPromise]);
            
            await new Promise(resolve => setTimeout(resolve, 50));
            drawCard();
            
            const imageName = getDownloadName() + '.png';
            const imageData = cardCanvas.toDataURL('image/png').split(',')[1];
            
            zip.file(imageName, imageData, { base64: true });
            console.log(`Zipped: ${imageName}`);

        } catch (error) {
            console.error(`Failed to process and zip card "${key}":`, error);
            notify(`Skipping card "${key}" due to an error.`, 3);
        } finally {
            ImageLoadTracker.stop();
            FontLoadTracker.stop();
        }
    }

    // 5. Generate and save the ZIP file using the appropriate method.
    try {
        if (useStreaming && fileHandle) {
            // Ideal Path: Manually pump the JSZip stream to the WritableStream.
            notify('Saving ZIP file to disk...', 10);
            const writable = await fileHandle.createWritable();

            await new Promise((resolve, reject) => {
                const stream = zip.generateInternalStream({ type: 'uint8array', streamFiles: true });
                
                stream
                    .on('data', (chunk) => { writable.write(chunk).catch(reject); })
                    .on('end', () => { writable.close().then(resolve).catch(reject); })
                    .on('error', (err) => { reject(err); })
                    .resume();
            });
            notify('ZIP file saved successfully!', 5);

        } else {
            // Fallback Path: For browsers without streaming support.
            notify('Streaming not supported. Building ZIP in memory... This may be slow or fail.', 10);
            const content = await zip.generateAsync({ type: 'blob' });
            
            const downloadElement = document.createElement('a');
            downloadElement.href = URL.createObjectURL(content);
            downloadElement.download = 'CardConjurer_Bulk.zip';
            document.body.appendChild(downloadElement);
            downloadElement.click();
            document.body.removeChild(downloadElement);
        }
    } catch (err) {
        console.error('Failed to generate or save ZIP file:', err);
        notify('An error occurred while saving the ZIP file.', 5);
    }
    
    // 6. Restore the user's original card state.
    await loadCard('Your card', cardToSave);
    console.log('Bulk download process finished. User state restored.');
}
//IMPORT/SAVE TAB
function importCard(cardObject, selectedIndex = 0, localArt = null) {
	console.log('Import card called with:', cardObject); // Log initial import data
	scryfallCard = cardObject;
	const importIndex = document.querySelector('#import-index');
	importIndex.innerHTML = null;
	var optionIndex = 0;
	cardObject.forEach(card => {
		if (card.type_line && card.type_line != 'Card') {
			var option = document.createElement('option');
			var name = card.printed_name || card.name;
			if (card.flavor_name) {
				name += " (" + card.flavor_name +")";
			} else if (card.printed_name) {
				name += " (" + card.name + ")";
			}
			var title = `${name} `;
			if (document.querySelector('#importAllPrints').checked) {
				title += `(${card.set.toUpperCase()} #${card.collector_number})`;
			} else {
				title += `(${card.type_line})`
			}
			option.innerHTML = title;
			option.value = optionIndex;
			importIndex.appendChild(option);
		}
		optionIndex ++;
	});
	if (selectedIndex > 0) {
		importIndex.value = selectedIndex;
	}
	importedLocalArt = localArt ? {...localArt, index:importIndex.value} : null;
	changeCardIndex();
}

async function pasteCardText() {
	try {
    const text = await navigator.clipboard.readText();
    console.log(text);
    const card = scryfallCardFromText(text);
    importCard([card]);
  } catch (err) {
    console.error('Failed to read clipboard text: ', err);
    notify('Clipboard access failed. Did you click the button?');
  }
}

function scryfallCardFromText(text) {
	var lines = text.trim().split("\n");

	if (lines.count == 0) {
  		return {};
	}

	lines = lines.map(item => item.trim()).filter(item => item != "");

  	var name = lines.shift();
  	var manaCost;
  	var manaCostStartIndex = name.indexOf("{");
  	if (manaCostStartIndex > 0) {
  	  manaCost = name.substring(manaCostStartIndex).trim();
  	  name = name.substring(0, manaCostStartIndex).trim();
  	}

 	 var cardObject = {
 	   "name": name,
 	   "lang": "en"
 	 };

 	 if (manaCost !== undefined) {
  	  cardObject.mana_cost = manaCost;
 	 }

  	if (lines.count == 0) {
  	  return cardObject;
  	}

 	 cardObject.type_line = lines.shift().trim();

  if (lines.count == 0) {
    return cardObject;
  }

  var regex = /[0-9+\-*]+\/[0-9+*]+/
  var match = lines[lines.length-1].match(regex);
  if (match) {
    var pt = match[0].split("/");
    cardObject.power = pt[0];
    cardObject.toughness = pt[1];
    lines.pop();
  }

  if (lines.count == 0) {
    return cardObject;
  }

  cardObject.oracle_text = lines.join("\n");

  return cardObject;
}

function parseSagaAbilities(text) {
  const stepsMap = {};

  // Remove reminder text
  const abilityText = text.replace(/^\(.*?\)\s*/, '');

  // Match "I — ability" or "I, II — ability"
  const regex = /([IVX, ]+)\s+—\s+([^]+?)(?=(?:\n[IVX, ]+\s+—|$))/g;

  let match;
  while ((match = regex.exec(abilityText)) !== null) {
    const stepsRaw = match[1].split(',').map(s => s.trim());
    const ability = match[2].trim();

    for (const step of stepsRaw) {
      stepsMap[step] = ability;
    }
  }

  // Lore step order
  const loreOrder = Array.from({ length: 24 }, (_, i) => romanNumeral(i + 1));

  // Track deduplicated abilities in order with count of steps
  const abilityMap = new Map();

  for (const step of loreOrder) {
    const ability = stepsMap[step];
    if (!ability) continue;

    if (abilityMap.has(ability)) {
      abilityMap.get(ability).steps += 1;
    } else {
      abilityMap.set(ability, { ability, steps: 1 });
    }
  }

  return Array.from(abilityMap.values());
}

function extractSagaReminderText(text) {
  const match = text.match(/^\([^)]*\)/);
  return match ? match[0] : null;
}

function parseClassAbilities(text) {
    const lines = text.split('\n'); // Split text into lines
    const abilities = [];
    let reminderText = '';
    let currentLevel = 1;

    // Check if the first line is reminder text
    if (lines[0].startsWith('(')) {
            reminderText = lines.shift(); // Extract reminder text
    }

    // Process each line
    for (let i = 0; i < lines.length; i++) {
            const line = lines[i].trim();

            // Check for "{cost}: Level X" format
            const levelMatch = line.match(/^(\{.*?\}):\s*Level \d+/); // Match cost and level
            if (levelMatch) {
                    const cost = `${levelMatch[1]}:`; // Extract cost (e.g., "{G}")
                    const ability = lines[i + 1]?.trim() || ''; // Get the next line as ability text
                    abilities.push({ cost, ability });
                    i++; // Skip the next line since it's already processed
                    currentLevel++;
            } else if (abilities.length === 0) {
                    // Handle the first level's ability text without "Level" heading
                    abilities.push({ cost: '', ability: line });
            } else if (line) {
                    // Another line of the same level
                    abilities[abilities.length - 1].ability += '\n' + line;
            }
    }

    // Prepend reminder text to the first ability if it exists
    if (reminderText && abilities.length > 0) {
            abilities[0].ability = `${reminderText}{lns}{bar}{lns}${abilities[0].ability}`;
    }

    return abilities;
}

//What a modal DFC tells about its other face: the card type (short, as there is little room), and the mana cost (or a land's mana ability)
function getFlipsideText(type, mana, rules) {
	const manaAbility = (rules || '').split('\n').find(line => /\{T\}.*\{[WUBRGC]\}/.test(line));
	return {type:(type || '').split(' — ')[0].replace(/\b(Legendary|Basic|Snow) /g, ''), reminder:mana || manaAbility || rules || ''};
}
//Finds the other face of an imported card face (a search can return the faces of several cards)
function getOtherFace(face) {
	const others = scryfallCard.filter(other => other.object === 'card_face' && other.name !== face.name);
	return others.find(other => face.card_id && other.card_id === face.card_id) || others[0];
}
//Fills in the flipside texts of an imported modal DFC, whatever the frame version is called.
//They are also remembered, so a frame that is loaded after the import gets them too (and none of a previous card).
function importFlipsideText(cardToImport, langFontCode) {
	let flipside = {type:'', reminder:''};
	if (cardToImport.layout === 'modal_dfc') {
		const back = cardToImport.card_faces ? cardToImport.card_faces[1] : getOtherFace(cardToImport);
		if (back) {
			flipside = getFlipsideText(back.type_line, back.mana_cost, back.oracle_text);
			flipside.type = langFontCode + flipside.type;
			flipside.reminder = langFontCode + flipside.reminder;
		}
	}
	savedTextContents.flipsideType = flipside.type;
	savedTextContents.flipSideReminder = flipside.reminder;
	if (card.text?.flipsideType && card.text?.flipSideReminder) {
		card.text.flipsideType.text = flipside.type;
		card.text.flipSideReminder.text = flipside.reminder;
	}
}
//Both halves of a card in one frame: the second rules text gets the same formatting as the first. The rule about
//playing both halves (fuse) or unlocking doors (rooms) is the last line of both, and has its own text box.
function tidyTwoPartText(face) {
	const other = getOtherFace(face);
	if (!other) {return;}
	const split = text => (text || '').split('\n');
	const lines = [split(face.oracle_text), split(other.oracle_text)];
	const shared = lines[0][lines[0].length - 1];
	const format = text => curlyQuotes(text).replace(/\([^)]+\)/g, '{i}$&{/i}').replace(/• /g, '• {indent}');
	const flavor = item => item.flavor_text ? '{flavor}' + curlyQuotes(item.flavor_text.replace('\n', '{lns}')) : '';
	if (/^(fuse|room)Borderless$/.test(card.version) && shared.includes('(') && shared == lines[1][lines[1].length - 1]) {
		card.text.reminder.text = format(shared);
		lines.forEach(list => list.pop());
		card.text.rules.text = format(lines[0].join('\n')) + flavor(face);
	}
	card.text.rules2.text = format(lines[1].join('\n')) + flavor(other);
}
//Divides the height of the text box among the levels of a class, by the length of their texts
function fitClassLevels(texts) {
	const weights = texts.map(text => text.length + 60);
	const total = weights.reduce((sum, weight) => sum + weight, 0);
	const available = 0.8368 - card.text.level0c.y - (texts.length - 1) * 0.0481;
	[0, 1, 2, 3].forEach(i => document.querySelector('#class-height-' + i).value = i < texts.length ? Math.floor(scaleHeight(available * weights[i] / total)) : 0);
	classEdited();
}
//The abilities of a saga creature that come after its last chapter have their own text box
function splitSagaCreatureText(text) {
	const lines = text.split('\n');
	const lastChapter = lines.map(line => /^[IVX, ]+ — /.test(line)).lastIndexOf(true);
	const isOther = (line, i) => lastChapter != -1 && i > lastChapter && !line.startsWith('•');
	return {chapters:lines.filter((line, i) => !isOther(line, i)).join('\n'), others:lines.filter(isOther).join('\n')};
}
function parseMultiFacedCards(card) {
    let [frontFace, backFace] = card.card_faces ?? []
    
    if (card.object === "card_face") {
        // Battle cards: find faces from scryfallCard array
        frontFace = card;
        backFace = getOtherFace(card);
    }
    
    if (!frontFace || !backFace) {
        console.error('Could not find both faces for multi-faced card');
        return null;
    }
    
    // Single processing logic for both types
    const faces = {
        front: {
            name: frontFace.name || '',
            type: frontFace.type_line || '',
            rules: frontFace.oracle_text || '',
            mana: frontFace.mana_cost || '',
            pt: frontFace.power ? `${frontFace.power}/${frontFace.toughness}` : '',
            defense: frontFace.defense || '',
            flavor: frontFace.flavor_text || ''
        },
        back: {
            name: backFace.name || '',
            type: backFace.type_line || '',
            rules: backFace.oracle_text || '',
            mana: backFace.mana_cost || '',
            pt: backFace.power ? `${backFace.power}/${backFace.toughness}` : '',
            defense: backFace.defense || '',
            flavor: backFace.flavor_text || ''
        }
    };
    
    return faces;
}

function parseLevelerCard(card) {
    if (card.layout !== 'leveler' || !card.oracle_text) {
        console.error('Not a valid leveler card');
        return null;
    }

    const oracleText = card.oracle_text;
    
    // Parse the oracle text sections
    const sections = oracleText.split('\n');
    
    // Find level up cost (first line)
    const levelUpMatch = sections[0].match(/Level up (.+?) \((.+?)\)/);
    const levelUpCost = levelUpMatch ? levelUpMatch[1] : '';
    const levelUpReminder = levelUpMatch ? levelUpMatch[2] : '';
    
    // Find level ranges and their content
    const levelSections = [];
    let currentSection = null;
    
    for (let i = 1; i < sections.length; i++) {
        const line = sections[i];
        
        // Check if this line defines a level range
        const levelMatch = line.match(/^LEVEL (.+)$/);
        if (levelMatch) {
            if (currentSection) {
                levelSections.push(currentSection);
            }
            currentSection = {
                levelRange: levelMatch[1],
                content: []
            };
        } else if (currentSection && line.trim()) {
            currentSection.content.push(line);
        }
    }
    
    // Add the last section if it exists
    if (currentSection) {
        levelSections.push(currentSection);
    }
    
    // Extract data for each level
    const parsedData = {
        layout: 'leveler', // Add this line for consistency
        name: card.name || '',
        type: card.type_line || '',
        mana: card.mana_cost || '',
        basePT: card.power && card.toughness ? `${card.power}/${card.toughness}` : '',
        levelUpCost: levelUpCost,
        levelUpText: `Level up ${levelUpCost} {i}(${levelUpReminder}){/i}`,
        levels: []
    };
    
    // Process each level section
    levelSections.forEach(section => {
        const levelData = {
            range: section.levelRange,
            pt: '',
            abilities: []
        };
        
        // Look for P/T in the content (usually looks like "2/3")
        const ptMatch = section.content.find(line => /^\d+\/\d+$/.test(line.trim()));
        if (ptMatch) {
            levelData.pt = ptMatch.trim();
            // Remove P/T from abilities
            levelData.abilities = section.content.filter(line => line.trim() !== ptMatch.trim());
        } else {
            levelData.abilities = section.content;
        }
        
        // Join abilities into a single text block
        levelData.rulesText = levelData.abilities.join('\n');
        
        parsedData.levels.push(levelData);
    });
    
    return parsedData;
}

function parsePrototypeLayout(card) {
    if (card.layout !== 'prototype' || !card.oracle_text) {
        console.error('Not a valid prototype card');
        return null;
    }

    const oracleText = card.oracle_text;
    
    // Match the entire prototype line: "Prototype {1}{U}{U} — 2/1 (reminder text)"
    const prototypeMatch = oracleText.match(/^Prototype (.+?) — (\d+)\/(\d+) \((.+?)\)/);
    
    if (!prototypeMatch) {
        console.error('Could not parse prototype information');
        return null;
    }
    
    const prototypeCost = prototypeMatch[1];
    const prototypePower = prototypeMatch[2];
    const prototypeToughness = prototypeMatch[3];
    const prototypeReminder = prototypeMatch[4];
    
    // Split by newlines and remove the first line (which contains the prototype)
    const lines = oracleText.split('\n');
    const mainRules = lines.slice(1).join('\n').trim();
    
    return {
        layout: 'prototype',
        name: card.name || '',
        type: card.type_line || '',
        mana: card.mana_cost || '',
        basePT: card.power && card.toughness ? `${card.power}/${card.toughness}` : '',
        rules: mainRules,
        prototype: {
            cost: prototypeCost,
            pt: `${prototypePower}/${prototypeToughness}`,
            reminderText: `Prototype ${prototypeCost} — ${prototypePower}/${prototypeToughness} {i}(${prototypeReminder}){/i}`
        }
    };
}

function parseMutateLayout(card) {
    if (card.layout !== 'mutate' || !card.oracle_text) {
        console.error('Not a valid mutate card');
        return null;
    }

    const oracleText = card.oracle_text;
    
    // Match the mutate line: "Mutate {3}{B} (reminder text)"
    const mutateMatch = oracleText.match(/^Mutate (.+?) \((.+?)\)/);
    
    if (!mutateMatch) {
        console.error('Could not parse mutate information');
        return null;
    }
    
    const mutateCost = mutateMatch[1];
    const mutateReminder = mutateMatch[2];
    
    // Split by newlines and remove the first line (which contains the mutate)
    const lines = oracleText.split('\n');
    const mainRules = lines.slice(1).join('\n').trim();
    
    return {
        layout: 'mutate',
        name: card.name || '',
        type: card.type_line || '',
        mana: card.mana_cost || '',
        basePT: card.power && card.toughness ? `${card.power}/${card.toughness}` : '',
        rules: mainRules,
        mutate: {
            cost: mutateCost,
            reminderText: `Mutate ${mutateCost} {i}(${mutateReminder}){/i}`
        }
    };
}

function parseVanguardLayout(card) {
    if (card.layout !== 'vanguard' || !card.oracle_text) {
        console.error('Not a valid vanguard card');
        return null;
    }

    return {
        layout: 'vanguard',
        name: card.name || '',
        type: card.type_line || '',
        rules: card.oracle_text || '',
        flavor: card.flavor_text || '',
        handModifier: card.hand_modifier || '',
        lifeModifier: card.life_modifier || ''
    };
}

function parseRollAbilities(text) {
    // Check if this is a roll card
    if (!text.toLowerCase().includes('roll a d20')) {
        return null;
    }

    let modifiedText = text;
    const lines = text.split('\n');
    
    // Skip the first line ("Roll a d20.")
    for (let i = 1; i < lines.length; i++) {
        const line = lines[i].trim();
        
        // Match patterns like "1—9 | ability" or "20 | ability"
        const rollMatch = line.match(/^(\d+(?:—\d+)?)\s*\|\s*(.+)$/);
        if (rollMatch) {
            const range = rollMatch[1];
            const ability = rollMatch[2];
            
            // Replace the line with the roll tag format
            const newLine = `{roll${range}} ${ability}`;
            modifiedText = modifiedText.replace(line, newLine);
        }
    }
    
    return modifiedText;
}

//A line like "8+ | Flying" only exists on station cards
function isStationText(text) {
	return /^\s*(?:\{i\})?\d+\+\s*\|/m.test(text || '');
}
//Splits a station card's rules text into the text before the station abilities (its last line is the station
//ability itself) and the abilities, which can have more than one line
function parseStationCard(oracleText) {
	if (!isStationText(oracleText)) {
		return null;
	}
	const before = [];
	const stationAbilities = [];
	oracleText.replace(/\r/g, '').split('\n').forEach(line => {
		const match = line.match(/^\s*(\{i\})?(\d+\+)\s*\|\s*(.*)$/);
		if (match) {
			stationAbilities.push({number:match[2], text:(match[1] || '') + match[3].trim()});
		} else if (stationAbilities.length) {
			stationAbilities[stationAbilities.length - 1].text += '\n' + line.trim();
		} else {
			before.push(line.trim());
		}
	});
	const lines = before.filter(line => line);
	const reminder = lines.length && (lines[lines.length - 1].startsWith('Station') || lines[lines.length - 1].includes('(')) ? lines.pop() : '';
	return {preStationText:lines.join('\n'), reminderText:reminder, stationAbilities:stationAbilities};
}

//The face that was just imported, until the auto frame runs for it (see prideImportAgain)
var pendingImportFace = null;
function changeCardIndex() {
	let cardToImport = scryfallCard[document.querySelector('#import-index').value];
	// On frames with text boxes for both, the spell always belongs in the second ones, also when it's the one that was chosen
	if (card.text?.title2 && (['adventure', 'omen', 'prepare'].includes(cardToImport.layout) && /adventure|omen|prepare/i.test(card.version) || ['split', 'flip'].includes(cardToImport.layout) && /^(split|fuse|room|aftermath|flip)Borderless$/.test(card.version))) {
		const otherFace = getOtherFace(cardToImport);
		if (otherFace && scryfallCard.indexOf(otherFace) < scryfallCard.indexOf(cardToImport)) {
			cardToImport = otherFace;
		}
	}
	pendingImportFace = cardToImport;
	//the chosen frame color belongs to the previous card (but the import can be repeated for the same one)
	if (card.importedName != cardToImport.name) {
		delete card.frameColors;
		showFrameColors();
	}
	card.importedName = cardToImport.name;
	// Add debug logging for card Layout detection
	console.log('Card layout:', cardToImport.layout);
	console.log('Card version:', card.version);

	if (cardToImport.set == "plst") {
		var components = cardToImport.collector_number.split('-');
		cardToImport.set = components[0];
		cardToImport.collector_number = components[1];
	}
	// Clear all existing text fields to prevent old data from persisting BUT preserve Multi Face reminder text if we're using a Multi Face frame
	var savedFuseReminderText = '';
	var savedDescriptiveTexts = {};
	if (card.text && card.text.reminder && card.version === 'fuse' || card.version === 'room') {
		savedFuseReminderText = card.text.reminder.text;
	}
	// Save descriptive texts for vanguard
	if (card.text) {
		// Save static descriptive texts that shouldn't be overwritten
		const descriptiveFields = ['left', 'right'];
		descriptiveFields.forEach(field => {
			if (card.text[field] && card.text[field].text) {
				savedDescriptiveTexts[field] = card.text[field].text;
			}
		});
	
		// Clear all text fields
		Object.keys(card.text).forEach(key => {
			card.text[key].text = '';
		});
		// Also forget the spell of a previous adventure or prepare card, or it would return with the next frame that has room for it
		['title2', 'type2', 'rules2', 'mana2', 'pt2', 'rules3', 'pt3', 'level2', 'level3', 'levelup', 'prototype', 'mutate', 'case', 'reminder', ...[0, 1, 2, 3].flatMap(i => ['ability' + i, ...['a', 'b', 'c'].map(part => 'level' + i + part)])].forEach(key => savedTextContents[key] = '');
		
		// Restore descriptive texts
		Object.keys(savedDescriptiveTexts).forEach(field => {
			if (card.text[field]) {
				card.text[field].text = savedDescriptiveTexts[field];
			}
		});
	}

	// Update reminder text from imported card if available
	var importedReminderText = '';
	if (cardToImport.oracle_text) {
		// Extract reminder text from oracle text (text in parentheses)
		var reminderMatch = cardToImport.oracle_text.match(/\([^)]+\)/);
		if (reminderMatch) {
			importedReminderText = reminderMatch[0];
		}
	}

	// Restore reminder text: use imported if available, otherwise use saved
	if (card.text && card.text.reminder && (card.version === 'fuse' || card.version === 'room')) {
		card.text.reminder.text = importedReminderText || savedFuseReminderText;
	}
		
	//text
	var langFontCode = "";
	if (cardToImport.lang == "ph") {langFontCode = "{fontphyrexian}"}
	importFlipsideText(cardToImport, langFontCode);
	// Handle Multi Faced Card Layouts
	const multiFacedVersions = ['flip', 'split', 'fuse', 'aftermath', 'adventure', 'omen', 'room', 'battle', 'transform', 'modal', 'prepare'];
	const isMultiFacedVersion = multiFacedVersions.some(keyword => card.version.toLowerCase().includes(keyword));
	if (['flip', 'modal_dfc', 'transform', 'split', 'adventure', 'omen', 'prepare'].includes(cardToImport.layout) && isMultiFacedVersion) {
		const flipData = parseMultiFacedCards(cardToImport);
		if (!flipData) {
			console.error('Failed to parse Multi Faced card data');
			return;
		}
	
		// Add artist info
		if (cardToImport.artist) {
			importArtist(cardToImport.artist);
		}
	
		// Handle art loading 
		if (cardToImport.image_uris?.art_crop) {
			uploadArt(cardToImport.image_uris.art_crop, 'autoFit');
		}
	
		// Handle set symbol
		if (!document.querySelector('#lockSetSymbolCode').checked) {
			document.querySelector('#set-symbol-code').value = cardToImport.set;
			document.querySelector('#set-symbol-rarity').value = cardToImport.rarity.slice(0, 1);
			if (!document.querySelector('#lockSetSymbolURL').checked) {
			fetchSetSymbol();
			}
		}
	
		// Multi Faced card handling
		// Update text fields based on card version
		//Front Face (standard handling for all multi-faced cards)
		if (card.text?.title && card.text?.mana) {
			card.text.title.text = langFontCode + flipData.front.name;
			card.text.type.text = langFontCode + flipData.front.type; 
			card.text.rules.text = langFontCode + flipData.front.rules;
			if (flipData.front.flavor) {
				card.text.rules.text += '{flavor}' + curlyQuotes(flipData.front.flavor.replace('\n', '{lns}'));
			}
			card.text.mana.text = flipData.front.mana || '';
			
			// Handle PT vs Defense based on card version
			if (card.version.startsWith('battle')) {
				// For battles, only the defense field is unique
				if (card.text.defense) {
					card.text.defense.text = flipData.front.defense || '';
				}
			} else {
				// For other multi-faced cards, use standard PT
				if (card.text.pt) {
					card.text.pt.text = flipData.front.pt || '';
				}
			}
		}

		//Back Face (standard handling; MDFC frames have flipside texts instead, see importFlipsideText)
		if (!(cardToImport.layout === 'modal_dfc' && card.text?.flipsideType && card.text?.flipSideReminder) && card.text?.title2 && card.text?.mana2) {
			card.text.title2.text = langFontCode + flipData.back.name;
			// Skip importing back type for room cards AND battle cards
			if (card.text.type2 && !cardToImport.type_line?.toLowerCase().includes('room')) {
				card.text.type2.text = langFontCode + flipData.back.type;
			}
			card.text.rules2.text = langFontCode + flipData.back.rules;
			if (flipData.back.flavor) {
				card.text.rules2.text += '{flavor}' + curlyQuotes(flipData.back.flavor.replace('\n', '{lns}'));
			}
			card.text.mana2.text = flipData.back.mana || '';
			if (card.text.pt2) {
				card.text.pt2.text = flipData.back.pt || '';
			}
		}
		
		// Handle pt2 for battle and transform front faces (cards without title2/mana2)
		if ((card.version.startsWith('battle') || card.version.includes('transform') || card.version.includes('Transform')) && card.text?.pt2) {
			card.text.pt2.text = flipData.back.pt || '';
		}

		if ((card.version.includes('transform') || card.version.includes('Transform')) && card.text?.reminder && flipData.back.pt) {
			card.text.reminder.text = flipData.back.pt;
		}
	
		textEdited();
	}

	// Handle Unique Layouts (Leveler, Prototype, Mutate, and Vanguard)
	else if (['leveler', 'prototype', 'mutate', 'vanguard'].includes(cardToImport.layout) && card.version.replace('Borderless', '') == cardToImport.layout) {
		let uniqueData;
		
		if (cardToImport.layout === 'leveler') {
			uniqueData = parseLevelerCard(cardToImport);
		} else if (cardToImport.layout === 'prototype') {
			uniqueData = parsePrototypeLayout(cardToImport);
		} else if (cardToImport.layout === 'mutate') {
			uniqueData = parseMutateLayout(cardToImport);
		} else if (cardToImport.layout === 'vanguard') {
			uniqueData = parseVanguardLayout(cardToImport);
		}

		// Add artist info
		if (cardToImport.artist) {
			importArtist(cardToImport.artist);
		}

		// Handle art loading 
		if (cardToImport.image_uris?.art_crop) {
			uploadArt(cardToImport.image_uris.art_crop, 'autoFit');
		}

		// Handle set symbol
		if (!document.querySelector('#lockSetSymbolCode').checked) {
			document.querySelector('#set-symbol-code').value = cardToImport.set;
			document.querySelector('#set-symbol-rarity').value = cardToImport.rarity.slice(0, 1);
			if (!document.querySelector('#lockSetSymbolURL').checked) {
				fetchSetSymbol();
			}
		}

		// Populate text fields based on layout
		if (card.text?.title) {
			card.text.title.text = langFontCode + uniqueData.name;
			card.text.type.text = langFontCode + uniqueData.type;
			card.text.mana.text = uniqueData.mana;
			
			// Base P/T
			if (card.text.pt) {
				card.text.pt.text = uniqueData.basePT;
			}
			
			if (uniqueData.layout === 'leveler') {
				card.text.levelup.text = langFontCode + uniqueData.levelUpText;
				
				// Level 1-2 data
				if (uniqueData.levels[0]) {
					const level1Data = uniqueData.levels[0];
					if (card.text.level2) {
						card.text.level2.text = `LEVEL\n{fontsize${scaleHeight(0.0162)}}${level1Data.range}`;
					}
					if (card.text.rules2) {
						card.text.rules2.text = langFontCode + level1Data.rulesText;
					}
					if (card.text.pt2) {
						card.text.pt2.text = level1Data.pt;
					}
				}
				
				// Level 3+ data
				if (uniqueData.levels[1]) {
					const level2Data = uniqueData.levels[1];
					if (card.text.level3) {
						card.text.level3.text = `LEVEL\n{fontsize${scaleHeight(0.0162)}}${level2Data.range}`;
					}
					if (card.text.rules3) {
						card.text.rules3.text = langFontCode + level2Data.rulesText;
					}
					if (card.text.pt3) {
						card.text.pt3.text = level2Data.pt;
					}
				}
			} else if (uniqueData.layout === 'prototype') {
				if (card.text.rules2) {
					card.text.rules2.text = langFontCode + uniqueData.rules;
				}
				if (card.text.prototype) {
					card.text.prototype.text = langFontCode + uniqueData.prototype.reminderText;
				}
				if (card.text.mana2) {
					card.text.mana2.text = uniqueData.prototype.cost;
				}
				if (card.text.pt2) {
					card.text.pt2.text = uniqueData.prototype.pt;
				}
			} else if (uniqueData.layout === 'mutate') {
				if (card.text.rules2) {
					card.text.rules2.text = langFontCode + uniqueData.rules;
				}
				if (card.text.mutate) {
					card.text.mutate.text = langFontCode + uniqueData.mutate.reminderText;
				}
			} else if (uniqueData.layout === 'vanguard') {
				if (card.text.ability) {
					card.text.ability.text = langFontCode + uniqueData.rules;
				}
				if (card.text.flavor) {
					card.text.flavor.text = langFontCode + uniqueData.flavor;
				}
				if (card.text.leftval) {
					card.text.leftval.text = uniqueData.handModifier;
				}
				if (card.text.rightval) {
					card.text.rightval.text = uniqueData.lifeModifier;
				}
			}
		}

		textEdited();
	}

else if (card.version.includes('station') && isStationText(cardToImport.oracle_text) && typeof fillStationText == 'function') {
	card.text.pt.text = cardToImport.power && cardToImport.toughness ? langFontCode + cardToImport.power + '/' + cardToImport.toughness : '';
	fillStationText(cardToImport.oracle_text, langFontCode);
}

	var name = cardToImport.printed_name || cardToImport.name || '';
	if (name.startsWith('A-')) { name = name.replace('A-', '{alchemy}'); }

	if (card.text.title) {
		if (card.version == 'wanted') {
			var subtitle = '';
			var index = name.indexOf(', ');

			if (index > 0) {
			  card.text.subtitle.text = langFontCode + curlyQuotes(name.substring(index+2));
			  card.text.title.text = langFontCode + curlyQuotes(name.substring(0, index+1));
			} else {
				card.text.title.text = langFontCode + curlyQuotes(name);
				card.text.subtitle.text = '';
			}
		} else {
			card.text.title.text = langFontCode + curlyQuotes(name);
		}
	}

	if (card.text.nickname) {card.text.nickname.text = cardToImport.flavor_name || '';}
	if (card.text.mana) {card.text.mana.text = cardToImport.mana_cost || '';}
	if (card.text.type) {card.text.type.text = langFontCode + cardToImport.type_line || '';}

	var italicExemptions = ['Boast', 'Cycling', 'Visit', 'Prize', 'I', 'II', 'III', 'IV', 'I, II', 'II, III', 'III, IV', 'I, II, III', 'II, III, IV', 'I, II, III, IV', '• Khans', '• Dragons', '• Mirran', '• Phyrexian', 'Prototype', 'Companion', 'To solve', 'Solved'];
	var italicExemptions = ['Boast', 'Cycling', 'Visit', 'Prize', 'I', 'II', 'III', 'IV', 'I, II', 'II, III', 'III, IV', 'I, II, III', 'II, III, IV', 'I, II, III, IV', '• Khans', '• Dragons', '• Mirran', '• Phyrexian', 'Prototype', 'Companion', 'To solve', 'Solved'];
	if (cardToImport.oracle_text) {
		const hasRoll = cardToImport.oracle_text.toLowerCase().includes('roll a d20');		
		const hasNumberedAbilities = /\d+(?:—\d+)?\s*\|\s*.+/.test(cardToImport.oracle_text);		
		const rollText = parseRollAbilities(cardToImport.oracle_text);
		if (rollText) {
			// Use the modified text with roll tags for further processing
			var rulesText = rollText.replace(/(?:\((?:.*?)\)|[^"\n]+(?= — ))/g, function(a){
				if (italicExemptions.includes(a) || (cardToImport.keywords && cardToImport.keywords.indexOf('Spree') != -1 && a.startsWith('+'))) {return a;}
				return '{i}' + a + '{/i}';
			});
		} else {
			// Regular processing for non-roll cards
			var rulesText = (cardToImport.oracle_text || '').replace(/(?:\((?:.*?)\)|[^"\n]+(?= — ))/g, function(a){
				if (italicExemptions.includes(a) || (cardToImport.keywords && cardToImport.keywords.indexOf('Spree') != -1 && a.startsWith('+'))) {return a;}
				return '{i}' + a + '{/i}';
			});
		}
		// Handle loyalty ability brackets - separate from roll handling, applies to ALL cards
		const isCleaveSpell = rulesText.toLowerCase().includes('cleave') || 
							 (cardToImport.keywords && cardToImport.keywords.includes('Cleave'));
		
		if (!isCleaveSpell) {
		// Replace loyalty ability brackets [+1], [-2], etc. with curly brackets
		// Also convert em dash (−) to regular hyphen (-)
		rulesText = rulesText.replace(/\[([+\-−]\d+|0)\]/g, function(match, number) {
			if (number === '0') {
				number = '+0';
			}
			return '{' + number.replace('\u2212', '-') + '}';
		});
	}
	} else {
		var rulesText = '';
	}
	rulesText = curlyQuotes(rulesText).replace(/{Q}/g, '{untap}').replace(/{\u221E}/g, "{inf}").replace(/• /g, '• {indent}');
	rulesText = rulesText.replace('(If this card is your chosen companion, you may put it into your hand from outside the game for {3} any time you could cast a sorcery.)', '(If this card is your chosen companion, you may put it into your hand from outside the game for {3} as a sorcery.)')

	if (card.text.rules) {
		if (card.version == 'pokemon') {
			if (cardToImport.type_line.toLowerCase().includes('creature')) {
				card.text.rules.text = langFontCode + rulesText;
				card.text.rulesnoncreature.text = '';

				card.text.middleStatTitle.text = 'power';
				card.text.rightStatTitle.text = 'toughness';

			} else if (cardToImport.type_line.toLowerCase().includes('planeswalker')) {
				card.text.rules.text = langFontCode + rulesText;
				card.text.rulesnoncreature.text = '';

				card.text.pt.text = '{' + (cardToImport.loyalty || '' + '}');

				card.text.middleStatTitle.text = '';
				card.text.rightStatTitle.text = 'loyalty';
			} else if (cardToImport.type_line.toLowerCase().includes('battle')) {
				card.text.rules.text = langFontCode + rulesText;
				card.text.rulesnoncreature.text = '';

				card.text.pt.text = '{' + (cardToImport.defense || '' + '}');

				card.text.middleStatTitle.text = '';
				card.text.rightStatTitle.text = 'defense';
			} else {
				card.text.rulesnoncreature.text = langFontCode + rulesText;
				card.text.rules.text = '';

				card.text.middleStatTitle.text = '';
				card.text.rightStatTitle.text = '';
			}

		} else {
			card.text.rules.text = langFontCode + rulesText;
		}

		if (cardToImport.flavor_text) {
			var flavorText = cardToImport.flavor_text;
			var flavorTextCounter = 1;
			while (flavorText.includes('*') || flavorText.includes('"')) {
				if (flavorTextCounter % 2) {
					flavorText = flavorText.replace('*', '{/i}');
					flavorText = flavorText.replace('"', '\u201c');
				} else {
					flavorText = flavorText.replace('*', '{i}');
					flavorText = flavorText.replace('"', '\u201d');
				}
				flavorTextCounter ++;
			}

			if (card.version == 'pokemon') {
				if (cardToImport.type_line.toLowerCase().includes('creature')) {
					card.text.rules.text += '{flavor}';
					card.text.rules.text += curlyQuotes(flavorText.replace('\n', '{lns}'));
				} else {
					card.text.rules.text += '{flavor}';
					card.text.rulesnoncreature.text += curlyQuotes(flavorText.replace('\n', '{lns}'));
				}

			} else {
				card.text.rules.text += '{flavor}';
				card.text.rules.text += curlyQuotes(flavorText.replace('\n', '{lns}'));
			}


		}
	} else if (card.text.case) {
		savedTextContents.rules = langFontCode + rulesText; //for a frame with a normal text box that is loaded later
		rulesText = rulesText.replace(/(\r\n|\r|\n)/g, '//{bar}//');
		card.text.case.text = langFontCode + rulesText;
	} else if (!card.version.includes('station')) {
		savedTextContents.rules = langFontCode + rulesText + (cardToImport.flavor_text ? '{flavor}' + curlyQuotes(cardToImport.flavor_text.replace(/\*/g, '').replace('\n', '{lns}')) : '');
	}
	if (/Borderless$/.test(card.version) && card.text.title2 && card.text.rules2) {
		tidyTwoPartText(cardToImport);
	}
	if (!card.text.pt) {
		savedTextContents.pt = cardToImport.power && cardToImport.toughness ? cardToImport.power + '/' + cardToImport.toughness : '';
	}

	if (card.text.pt) {
		if (card.version == 'invocation') {
			card.text.pt.text = cardToImport.power + '\n' + cardToImport.toughness || '';
		} else if (card.version == 'pokemon') {
			card.text.middleStat.text = '{' + (cardToImport.power || '') + '}';
			card.text.pt.text = '{' + (cardToImport.toughness || '') + '}';

			if (card.text.middleStat && card.text.middleStat.text == '{}') {card.text.middleStat.text = '';}
		} else {
			card.text.pt.text = cardToImport.power + '/' + cardToImport.toughness || '';
		}
	}
	if (card.text.pt && card.text.pt.text == undefined + '/' + undefined) {card.text.pt.text = '';}
	if (card.text.pt && card.text.pt.text == undefined + '\n' + undefined) {card.text.pt.text = '';}
	if (card.text.pt && card.text.pt.text == '{}') {card.text.pt.text = '';}
	if (card.version.includes('planeswalker')) {
		card.text.loyalty.text = cardToImport.loyalty || '';
		var planeswalkerAbilities = cardToImport.oracle_text.split('\n');
		// Replace loyalty ability brackets [+1], [-2], etc. with curly brackets for each ability
		planeswalkerAbilities = planeswalkerAbilities.map(ability => {
			return ability.replace(/\[([+\-−]\d+)\]/g, function(match, number) {
				return '{' + number.replace('\u2212', '-') + '}';
			});
		});
		while (planeswalkerAbilities.length > 4) {
			var newAbility = planeswalkerAbilities[planeswalkerAbilities.length - 2] + '\n' + planeswalkerAbilities.pop();
			planeswalkerAbilities[planeswalkerAbilities.length - 1] = newAbility;
		}
		for (var i = 0; i < 4; i ++) {
			if (planeswalkerAbilities[i]) {
				var planeswalkerAbility = planeswalkerAbilities[i].replace(': ', 'splitstring').split('splitstring');
				if (!planeswalkerAbility[1]) {
					planeswalkerAbility = ['', planeswalkerAbility[0]];
				}
				card.text['ability' + i].text = planeswalkerAbility[1].replace('(', '{i}(').replace(')', '){/i}');
				if (card.version.includes('Tall') || card.version == 'planeswalkerCompleated') {
					document.querySelector('#planeswalker-height-' + i).value = Math.round(scaleHeight(0.3572) / planeswalkerAbilities.length);
				} else if (card.version == 'planeswalkerNeoSamurai') {
					document.querySelector('#planeswalker-height-' + i).value = Math.floor(scaleHeight(0.257) / planeswalkerAbilities.length);
				} else {
					document.querySelector('#planeswalker-height-' + i).value = Math.round(scaleHeight(0.2915) / planeswalkerAbilities.length);
				}
				document.querySelector('#planeswalker-cost-' + i).value = planeswalkerAbility[0].replace('\u2212', '-');
			} else {
				card.text['ability' + i].text = '';
				document.querySelector('#planeswalker-height-' + i).value = 0;
			}
		}
		card.planeswalker.centered = false;
		planeswalkerEdited();
		balancePlaneswalkerAbilities();
	} else if (card.version.includes('saga')) {
		let sagaText = cardToImport.oracle_text;
		if (card.text.rules2) {
			const parts = splitSagaCreatureText(sagaText);
			sagaText = parts.chapters;
			card.text.rules2.text = langFontCode + curlyQuotes(parts.others).replace(/\([^)]+\)/g, '{i}$&{/i}') + (cardToImport.flavor_text ? '{flavor}' + curlyQuotes(cardToImport.flavor_text.replace('\n', '{lns}')) : '');
		}
		const abilities = parseSagaAbilities(sagaText);
		for (let i = 0; i < abilities.length; i++) {
			card.text[`ability${i}`].text = abilities[i].ability.replace('(', '{i}(').replace(')', '){/i}');
		}
		const sagaReminder = extractSagaReminderText(cardToImport.oracle_text);
		card.text.reminder.text = sagaReminder ? `{i}${sagaReminder}{/i}` : '';
		card.saga = {...card.saga, abilities: abilities.map(a => a.steps).concat(Array.from({ length: 4 - abilities.length}, () => 0)), count: abilities.length};
		updateAbilityHeights()
	} else if (card.version.toLowerCase().includes('class') && !card.version.includes('classicshifted') && typeof classCanvas !== "undefined") {
		if (card.text.flavor) {
			// future support classes with flavor text
			card.text.flavor.text = cardToImport.flavor_text || '';
		}
		const abilities = parseClassAbilities(cardToImport.oracle_text);
		for (let i = 0; i < abilities.length; i++) {
			const { cost, ability } = abilities[i];
			if (cost) {
				card.text[`level${i}a`].text = abilities[i].cost.replace('\u2212', '-');
			}
			if (i !== 0) {
				card.text[`level${i}b`].text = `Level ${i + 1}`;
			}
			card.text[`level${i}c`].text = ability.replace('(', '{i}(').replace(')', '){/i}');
		}
		card.class = {...card.class, abilities: abilities.map(a => a.cost).concat(Array.from({ length: 4 - abilities.length}, () => '')), count: abilities.length};
		if (card.version == 'classBorderless') {
			fitClassLevels(abilities.map(a => a.ability));
		}
	} else if (card.version.includes('battle')) {
		card.text.defense.text = cardToImport.defense || '';
	}
	document.querySelector('#text-editor').value = card.text[Object.keys(card.text)[selectedTextIndex]].text;
	document.querySelector('#text-editor-font-size').value = 0;
	//font size
	Object.keys(card.text).forEach(key => {
			card.text[key].fontSize = 0;
		});
	textEdited();
	//collector's info
	if (localStorage.getItem('enableImportCollectorInfo') == 'true') {
		document.querySelector('#info-number').value = cardToImport.collector_number || "";
		document.querySelector('#info-rarity').value = (cardToImport.rarity || "")[0].toUpperCase();
		document.querySelector('#info-set').value = (cardToImport.set || "").toUpperCase();
		document.querySelector('#info-language').value = (cardToImport.lang || "").toUpperCase();
		var setXhttp = new XMLHttpRequest();
		setXhttp.onreadystatechange = function() {
			if (this.readyState == 4 && this.status == 200) {
				var setObject = JSON.parse(this.responseText)
				if (document.querySelector('#enableNewCollectorStyle').checked) {
					var number = document.querySelector('#info-number').value;

					while (number.length < 4) {
						number = '0' + number;
					}

					document.querySelector('#info-number').value = number;

					bottomInfoEdited();
				} else if (setObject.printed_size) {
					var number = document.querySelector('#info-number').value;

					while (number.length < 3) {
						number = '0' + number;
					}

					var printedSize = setObject.printed_size;
					while (printedSize.length < 3) {
						printedSize = '0' + printedSize;
					}

					if (parseInt(number) <= parseInt(printedSize)) {
						document.querySelector('#info-number').value = number + "/" + printedSize;
					} else {
						document.querySelector('#info-number').value = number;
					}


					bottomInfoEdited();
				}
			}
		}
		setXhttp.open('GET', "https://api.scryfall.com/sets/" + cardToImport.set, true);
		try {
			setXhttp.send();
		} catch {
			console.log('Scryfall API search failed.')
		}
	}
	//for the name of the downloaded image
	card.importedPrint = cardToImport.set && cardToImport.collector_number ? {name:cardToImport.name, title:getPlainTitle(), set:cardToImport.set, number:cardToImport.collector_number} : null;
	//art
	document.querySelector('#art-name').value = cardToImport.name;
	fetchScryfallData(cardToImport.name, artFromScryfall, 'art');
	importedArtFound = !!getImportedLocalArt();
	if (importedArtFound) {
		loadImportedLocalArt();
	} else if (document.querySelector('#importAllPrints').checked) {
		document.querySelector('#art-index').value = document.querySelector('#import-index').value;
		changeArtIndex();
	}
	//set symbol
	if (!document.querySelector('#lockSetSymbolCode').checked) {
		document.querySelector('#set-symbol-code').value = cardToImport.set;
	}
	document.querySelector('#set-symbol-rarity').value = cardToImport.rarity.slice(0, 1);
	if (!document.querySelector('#lockSetSymbolURL').checked) {
		fetchSetSymbol();
	}
}
async function loadAvailableCards() {
	savedCardKeys = await cardStorage.keys();
	showSavedCards();
}
var savedCardKeys = [];
//Lists the saved cards whose names contain every word of the search, and keeps the selected one selected
function showSavedCards() {
	var simplify = text => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
	var words = simplify(document.querySelector('#saved-card-search').value).split(/\s+/).filter(word => word);
	var keys = savedCardKeys.filter(key => words.every(word => simplify(key).includes(word)));
	if (document.querySelector('#saved-card-sort').value == 'date') {
		var dates = cardStorage.savedDates();
		keys.sort((a, b) => (dates[b] || 0) - (dates[a] || 0) || a.localeCompare(b));
	} else {
		keys.sort((a, b) => a.localeCompare(b, undefined, {numeric:true}));
	}
	var list = document.querySelector('#load-card-options');
	var selectedKey = list.value;
	list.replaceChildren(...keys.map(key => new Option(key, key)));
	list.value = keys.includes(selectedKey) ? selectedKey : '';
	document.querySelector('#saved-card-count').textContent = !savedCardKeys.length ? 'No saved cards yet' : (words.length ? keys.length + ' of ' : '') + savedCardKeys.length + ' saved card' + (savedCardKeys.length == 1 ? '' : 's');
}
function setSavedCardSort(value) {
	localStorage.setItem('savedCardSort', value);
	showSavedCards();
}
function importChanged() {
	var unique = document.querySelector('#importAllPrints').checked ? 'prints' : '';
	importCardByText(document.querySelector("#import-name").value, unique);
}
async function saveCard(saveFromFile) {
	var cardKeys = await cardStorage.keys();
	var cardKey, cardToSave;
	if (saveFromFile) {
		cardKey = saveFromFile.key;
	} else {
		cardKey = getCardName();
	}
	if (!saveFromFile) {
		cardKey = prompt('Enter the name you would like to save your card under:', cardKey);
		if (!cardKey) {return null;}
	}
	cardKey = cardKey.trim();
	if (cardKeys.includes(cardKey)) {
		if (!confirm('Would you like to overwrite your card previously saved as "' + cardKey + '"?\n(Clicking "cancel" will affix a version number)')) {
			var originalCardKey = cardKey;
			var cardKeyNumber = 1;
			while (cardKeys.includes(cardKey)) {
				cardKey = originalCardKey + ' (' + cardKeyNumber + ')';
				cardKeyNumber ++;
			}
		}
	}
	if (saveFromFile) {
		cardToSave = saveFromFile.data;
	} else {
		cardToSave = JSON.parse(JSON.stringify(card));
		cardToSave.frames.forEach(frame => {
			delete frame.image;
			frame.masks.forEach(mask => delete mask.image);
		});
	}
	try {
		await cardStorage.set(cardKey, cardToSave);
		await loadAvailableCards();
		return cardKey;
	} catch (error) {
		console.error(error);
		notify('Your card has failed to save. Most likely there is not enough free space left on your disk for the browser.<br><br>To make room, you can download all saved cards as a file and then delete the ones you do not need.');
		return null;
	}
}
//Loads a saved card, or the card data passed as `cardData`
async function loadCard(selectedCardKey, cardData) {
	//read the card before the current one is cleared
	var loadedCard = cardData || await cardStorage.get(selectedCardKey);
	if (!loadedCard) {
		notify(selectedCardKey + ' failed to load.', 5);
		return;
	}
	//clear the draggable frames
	document.querySelector('#frame-list').innerHTML = null;
	//clear the existing card, then replace it with the new JSON
	card = {};
	card = loadedCard;
	showFrameColors();
	rotatePreview();
	//if the card was loaded properly...
	if (card) {
		//load values from card into html inputs
		document.querySelector('#info-number').value = card.infoNumber;
		document.querySelector('#info-rarity').value = card.infoRarity;
		document.querySelector('#info-set').value = card.infoSet;
		document.querySelector('#info-language').value = card.infoLanguage;
		document.querySelector('#info-note').value = card.infoNote;
		document.querySelector('#info-year').value = card.infoYear || date.getFullYear();
		artistEdited(card.infoArtist);
		document.querySelector('#text-editor').value = card.text[Object.keys(card.text)[selectedTextIndex]].text;
		document.querySelector('#text-editor-font-size').value = card.text[Object.keys(card.text)[selectedTextIndex]].fontSize || 0;
		loadTextOptions(card.text);
		document.querySelector('#art-x').value = scaleX(card.artX) - scaleWidth(card.marginX);
		document.querySelector('#art-y').value = scaleY(card.artY) - scaleHeight(card.marginY);
		document.querySelector('#art-zoom').value = card.artZoom * 100;
		document.querySelector('#art-rotate').value = card.artRotate || 0;
		resetArtTools();
		uploadArt(card.artSource);
		resetArtBrush();
		document.querySelector('#setSymbol-x').value = scaleX(card.setSymbolX) - scaleWidth(card.marginX);
		document.querySelector('#setSymbol-y').value = scaleY(card.setSymbolY) - scaleHeight(card.marginY);
		document.querySelector('#setSymbol-zoom').value = card.setSymbolZoom * 100;
		uploadSetSymbol(card.setSymbolSource);
		document.querySelector('#watermark-x').value = scaleX(card.watermarkX) - scaleWidth(card.marginX);
		document.querySelector('#watermark-y').value = scaleY(card.watermarkY) - scaleHeight(card.marginY);
		document.querySelector('#watermark-zoom').value = card.watermarkZoom * 100;
		// document.querySelector('#watermark-left').value = card.watermarkLeft;
		// document.querySelector('#watermark-right').value = card.watermarkRight;
		document.querySelector('#watermark-opacity').value = card.watermarkOpacity * 100;
		document.getElementById("rounded-corners").checked = !card.noCorners;
		uploadWatermark(card.watermarkSource);
		document.querySelector('#serial-number').value = card.serialNumber;
		document.querySelector('#serial-total').value = card.serialTotal;
		document.querySelector('#serial-x').value = card.serialX;
		document.querySelector('#serial-y').value = card.serialY;
		document.querySelector('#serial-scale').value = card.serialScale;
		serialInfoEdited();

		card.frames.reverse();
		await card.frames.forEach(item => addFrame([], item));
		card.frames.reverse();
		if (card.onload) {
			await loadScript(card.onload);
		}
		card.manaSymbols.forEach(item => loadScript(item));
		//canvases
		var canvasesResized = false;
		canvasList.forEach(name => {
			if (window[name + 'Canvas'].width != card.width * (1 + card.marginX) || window[name + 'Canvas'].height != card.height * (1 + card.marginY)) {
				sizeCanvas(name);
				canvasesResized = true;
			}
		});
		if (canvasesResized) {
			//resizing cleared what these layouts had drawn (as in loadMarginVersion)
			var loadedVersion = card.version || '';
			if (loadedVersion.toLowerCase().includes('planeswalker') && typeof planeswalkerEdited == 'function' && card.planeswalker) {
				planeswalkerEdited();
			} else if (loadedVersion.toLowerCase().includes('saga') && typeof sagaEdited == 'function' && card.saga) {
				sagaEdited();
			} else if (loadedVersion.includes('class') && !loadedVersion.includes('classic') && typeof classEdited == 'function') {
				classEdited();
			} else if (loadedVersion.includes('station') && typeof stationEdited == 'function' && card.station) {
				stationEdited();
			}
			drawTextBuffer();
			drawFrames();
			bottomInfoEdited();
			watermarkEdited();
		}
	} else {
		notify(selectedCardKey + ' failed to load.', 5)
	}
}
async function deleteCard() {
	var keyToDelete = document.querySelector('#load-card-options').value;
	if (keyToDelete) {
		await cardStorage.delete([keyToDelete]);
		await loadAvailableCards();
	}
}
async function deleteSavedCards() {
	if (confirm('WARNING:\n\nALL of your saved cards will be deleted! If you would like to save these cards, please make sure you have downloaded them first. There is no way to undo this.\n\n(Press "OK" to delete your cards)')) {
		await cardStorage.delete(await cardStorage.keys());
		await loadAvailableCards();
	}
}
async function downloadSavedCards() {
	var cardKeys = await cardStorage.keys();
	if (cardKeys.length) {
		//one line per card: with many large images, the whole file can be too long for a single text
		var fileParts = [];
		for (var item of cardKeys) {
			fileParts.push(fileParts.length ? ',\n' : '[\n', new Blob([JSON.stringify({key:item, data:await cardStorage.get(item)})]));
		}
		fileParts.push('\n]');
		var download = document.createElement('a');
		download.href = URL.createObjectURL(new Blob(fileParts, {type:'text'}));
		download.download = 'saved-cards.cardconjurer';
		document.body.appendChild(download);
		await download.click();
		download.remove();
	}
}
async function uploadSavedCards(event) {
	var file = event.target.files[0];
	if (!file) {return;}
	try {
		if (file.size < 100000000) {
			for (var item of JSON.parse(await file.text())) {
				if (!await saveCard(item)) {return;}
			}
			return;
		}
		//too large to read at once: downloadSavedCards writes one card per line
		var reader = file.stream().pipeThrough(new TextDecoderStream()).getReader();
		var lineParts = [];
		var saveLine = async () => {
			var line = lineParts.join('').trim().replace(/,$/, '');
			lineParts = [];
			return ['', '[', ']'].includes(line) || await saveCard(JSON.parse(line));
		};
		for (var chunk = await reader.read(); !chunk.done; chunk = await reader.read()) {
			var pieces = chunk.value.split('\n');
			for (var i = 0; i < pieces.length; i ++) {
				if (i > 0 && !await saveLine()) {return;}
				lineParts.push(pieces[i]);
			}
		}
		await saveLine();
	} catch (error) {
		console.error(error);
		notify('This file of saved cards could not be read completely.', 5);
	}
}
//TUTORIAL TAB
function loadTutorialVideo() {
	var video = document.querySelector('.video > iframe');
	if (video.src == '') {
		video.src = 'https://www.youtube-nocookie.com/embed/e4tnOiub41g?rel=0';
	}
}
// GUIDELINES
function drawNewGuidelines() {
	// clear
	guidelinesContext.clearRect(0, 0, guidelinesCanvas.width, guidelinesCanvas.height);
	// set opacity
	guidelinesContext.globalAlpha = 0.25;
	// textboxes
	guidelinesContext.fillStyle = 'blue';
	Object.entries(card.text).forEach(item => {
		guidelinesContext.fillRect(scaleX(item[1].x || 0), scaleY(item[1].y || 0), scaleWidth(item[1].width || 1), scaleHeight(item[1].height || 1));
	});
	// art
	guidelinesContext.fillStyle = 'green';
	guidelinesContext.fillRect(scaleX(card.artBounds.x), scaleY(card.artBounds.y), scaleWidth(card.artBounds.width), scaleHeight(card.artBounds.height));
	// watermark
	guidelinesContext.fillStyle = 'yellow';
	var watermarkWidth = scaleWidth(card.watermarkBounds.width);
	var watermarkHeight = scaleHeight(card.watermarkBounds.height);
	guidelinesContext.fillRect(scaleX(card.watermarkBounds.x) - watermarkWidth / 2, scaleY(card.watermarkBounds.y) - watermarkHeight / 2, watermarkWidth, watermarkHeight);
	// set symbol
	var setSymbolX = scaleX(card.setSymbolBounds.x);
	var setSymbolY = scaleY(card.setSymbolBounds.y);
	var setSymbolWidth = scaleWidth(card.setSymbolBounds.width);
	var setSymbolHeight = scaleHeight(card.setSymbolBounds.height);
	if (card.setSymbolBounds.vertical == 'center') {
		setSymbolY -= setSymbolHeight / 2;
	} else if (card.setSymbolBounds.vertical == 'bottom') {
		setSymbolY -= setSymbolHeight;
	}
	if (card.setSymbolBounds.horizontal == 'center') {
		setSymbolX -= setSymbolWidth / 2;
	} else if (card.setSymbolBounds.horizontal == 'right') {
		setSymbolX -= setSymbolWidth;
	}
	guidelinesContext.fillStyle = 'red';
	guidelinesContext.fillRect(setSymbolX, setSymbolY, setSymbolWidth, setSymbolHeight);
	// grid
	guidelinesContext.globalAlpha = 1;
	guidelinesContext.beginPath();
	guidelinesContext.strokeStyle = 'gray';
	guidelinesContext.lineWidth = 1;
	const boxPadding = 25;
	for (var x = 0; x <= card.width; x += boxPadding) {
		guidelinesContext.moveTo(x, 0);
		guidelinesContext.lineTo(x, card.height);
	}
	for (var y = 0; y <= card.height; y += boxPadding) {
		guidelinesContext.moveTo(0, y);
		guidelinesContext.lineTo(card.width, y);
	}
	guidelinesContext.stroke();
	//center lines
	guidelinesContext.beginPath();
	guidelinesContext.strokeStyle = 'black';
	guidelinesContext.lineWidth = 3;
	guidelinesContext.moveTo(card.width / 2, 0);
	guidelinesContext.lineTo(card.width / 2, card.height);
	guidelinesContext.moveTo(0, card.height / 2);
	guidelinesContext.lineTo(card.width, card.height / 2);
	guidelinesContext.stroke();
	//draw to card
	drawCard();
}
//HIGHLIGHT TRANSPARENCIES
function toggleCardBackgroundColor(highlight) {
	if (highlight) {
		previewCanvas.style["background-color"] = "#ff007fff";
	} else {
		previewCanvas.style["background-color"] = "#0000";
	}
}
//Rounded Corners
function setRoundedCorners(value) {
	card.noCorners = !value;
	drawCard();
}
//Various loaders
function imageURL(url, destination, otherParams) {
	var imageurl = url;
	// If an image URL does not have HTTP in it, assume it's a local file in the repo local_art directory.
	if (!url.includes('http')) {
		imageurl = '/local_art/' + url;
	} else if (params.get('noproxy') != '') {
		//CORS PROXY LINKS
		//Previously: https://cors.bridged.cc/
		imageurl = 'https://corsproxy.io/?url=' + encodeURIComponent(url);
	}
	destination(imageurl, otherParams);
}
async function imageLocal(event, destination, otherParams) {
	var reader = new FileReader();
	reader.onload = function () {
		destination(reader.result, otherParams);
	}
	reader.onerror = function () {
		destination('/img/blank.png', otherParams);
	}
	await reader.readAsDataURL(event.target.files[0]);
}
//Browsers may keep using old copies of the scripts after an update. Raise this number, and the ones in creator/index.html,
//index.html and globalHTML/header.html, when scripts or styles change
var scriptVersion = 35;
function loadScript(scriptPath) {
	return new Promise((resolve, reject) => {
	var script = document.createElement('script');
	script.setAttribute('type', 'text/javascript');
	script.onload = resolve;
	script.onerror = function(){
		notify('A script failed to load, likely due to an update. Please reload your page. Sorry for the inconvenience.');
		reject();
	}
	script.setAttribute('src', scriptPath + (scriptPath.startsWith('/') ? '?v=' + scriptVersion : ''));
	document.querySelectorAll('head')[0].appendChild(script);
	});
}
// Stretchable SVGs
function stretchSVG(frameObject) {
	xhr = new XMLHttpRequest();
	xhr.open('GET', fixUri(frameObject.src), true);
	xhr.overrideMimeType('image/svg+xml');
	xhr.onload = function(e) {
		if (this.readyState == 4 && this.status == 200) {
			frameObject.image.src = 'data:image/svg+xml;charset=utf-8,' + stretchSVGReal((new XMLSerializer).serializeToString(this.responseXML.documentElement), frameObject);
		}
	}
	xhr.send();
}
function stretchSVGReal(data, frameObject) {
	var returnData = data;
	frameObject.stretch.forEach(stretch => {
		const change = stretch.change;
		const targets = stretch.targets;
		const name = stretch.name;
		const oldData = returnData.split(name + '" d="')[1].split('" style=')[0];
		var newData = '';
		const listData = oldData.split(/(?=[clmz])/gi);
		for (i = 0; i < listData.length; i ++) {
			const item = listData[i];
			if (targets.includes(i) || targets.includes(-i)) {
				let sign = 1;
				if (i != 0 && targets.includes(-i)) {sign = -1};
				if (item[0] == 'C' || item[0] == 'c') {
					newCoords = [];
					item.slice(1).split(' ').forEach(pair => {
						coords = pair.split(',');
						newCoords.push((scaleWidth(change[0]) * sign + parseFloat(coords[0])) + ',' + (scaleHeight(change[1]) * sign + parseFloat(coords[1])));
					});
					newData += item[0] + newCoords.join(' ');
				} else {
					const coords = item.slice(1).split(/[, ]/);
					newData += item[0] + (scaleWidth(change[0]) * sign + parseFloat(coords[0])) + ',' + (scaleHeight(change[1]) * sign + parseFloat(coords[1]))
				}
			} else {
				newData += item;
			}
		}
		returnData = returnData.replace(oldData, newData);
	});
	return returnData;
}
function processScryfallCard(card, responseCards) {
	if ('card_faces' in card) {
		card.card_faces.forEach(face => {
			face.card_id = card.id; // tells which faces belong together
			face.card_type_line = card.type_line; // in English and with both halves, like the keywords
			face.card_keywords = card.keywords;
			face.set = card.set;
			face.rarity = card.rarity;
			face.collector_number = card.collector_number;
			face.lang = card.lang;
			face.illustration_id = face.illustration_id || card.illustration_id;
      face.layout = card.layout; // Add layout from parent card
      face.frame_effects = face.frame_effects || card.frame_effects; // e.g. sunmoondfc, for the transform icons
			if (card.lang != 'en' || face.printed_name) {
				face.oracle_text = face.printed_text || face.oracle_text;
				face.name = face.printed_name || face.name;
				face.type_line = face.printed_type_line || face.type_line;
			}
			responseCards.push(face);
			if (!face.image_uris) {
				face.image_uris = card.image_uris;
			}
		});
	} else {
		if (card.lang != 'en' || card.printed_name) {
			card.oracle_text = card.printed_text || card.oracle_text;
			card.name = card.printed_name || card.name;
			card.type_line = card.printed_type_line || card.type_line;
		}
		// Ensure layout is set even for single-faced cards
		if (!card.layout) {
			card.layout = 'normal';
		}
		responseCards.push(card);
	}
}

function fetchScryfallCardByID(scryfallID, callback = console.log) {
	var xhttp = new XMLHttpRequest();
	xhttp.onreadystatechange = function() {
		if (this.readyState == 4 && this.status == 200) {
			responseCards = [];
			importedCards = [JSON.parse(this.responseText)];
			importedCards.forEach(card => {
				processScryfallCard(card, responseCards);
			});
			callback(responseCards);
		} else if (this.readyState == 4 && this.status == 404 && !unique && cardName != '') {
			notify(`No card found for "${cardName}" in ${cardLanguageSelect.options[cardLanguageSelect.selectedIndex].text}.`, 5);
		}
	}
	xhttp.open('GET', 'https://api.scryfall.com/cards/' + scryfallID, true);
	try {
		xhttp.send();
	} catch {
		console.log('Scryfall API search failed.')
	}
}

function fetchScryfallCardByCodeNumber(code, number, callback = console.log) {
	var xhttp = new XMLHttpRequest();
	xhttp.onreadystatechange = function() {
		if (this.readyState == 4 && this.status == 200) {
			responseCards = [];
			importedCards = [JSON.parse(this.responseText)];
			importedCards.forEach(card => {
				processScryfallCard(card, responseCards);
			});
			callback(responseCards);
		} else if (this.readyState == 4 && this.status == 404 && !unique && cardName != '') {
			notify('No card found for ' + code + ' #' + number, 5);
		}
	}
	xhttp.open('GET', 'https://api.scryfall.com/cards/' + code + '/' + number, true);
	try {
		xhttp.send();
	} catch {
		console.log('Scryfall API search failed.')
	}
}

//Reads a file name such as "War Room [CMR] {361} (Milivoj Ceran).png", or a deck list line such as "1 War Room (CMR) 361".
//Any other text is a card name.
function parseCardText(text) {
	text = text.trim();
	const withoutExtension = text.replace(/\.(png|jpe?g|webp|avif|bmp|gif|svg|tiff?|psd)$/i, '').trim();
	const isFile = withoutExtension != text;
	const deckLine = withoutExtension.match(/^(?:\d{1,3}x?\s+)?(.+?)\s+\((\w{2,6})\)\s+([\w★†-]*\d[\w★†-]*)(?:\s|$)/i);
	if (deckLine) {
		return {name:deckLine[1], set:deckLine[2].toLowerCase(), number:deckLine[3].replace(/^0+(?=\d)/, '')};
	}
	const set = withoutExtension.match(/\[(\w{2,6})\]/);
	const number = withoutExtension.match(/\{#?([^{}\s]+)\}/);
	var name = withoutExtension;
	if (set || number) {
		name = name.replace(/\s*[\[{].*$/, '');
	}
	if (set || number || isFile) {
		//the artist; a name that has parentheses itself is still found by its beginning
		name = name.replace(/\s*\([^)]*\)\s*$/, '');
	}
	return {name:name.trim() || (set && number ? '' : text), set:set ? set[1].toLowerCase() : '', number:number ? number[1].replace(/^0+(?=\d)/, '') : ''};
}
//File names can't have all characters, so only letters and digits are compared
function simplifyCardName(name) {
	return (name || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/æ/gi, 'ae').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
}
//Imports the exact printing if the text has a set code and collector number, otherwise searches for the name.
//Resolves to whether a card was imported
var importTextCount = 0;
async function importCardByText(text, unique = '') {
	const request = ++ importTextCount;
	const {name, set, number} = parseCardText(text);
	const localArt = await findLocalArt(text);
	if (request != importTextCount) {
		return false;
	}
	const importLatest = (cards, index) => {
		if (request != importTextCount) {return false;}
		importCard(cards, index, localArt);
		return true;
	};
	const search = (cardName, callback, filter = '') => new Promise((resolve, reject) => {
		fetchScryfallData(cardName, cards => {
			try {
				resolve(callback(cards));
			} catch (error) {
				reject(error);
			}
		}, unique, filter, () => resolve(false));
	});
	if (!set || !number) {
		return search(name, importLatest, set ? '%20set%3D' + set : '');
	}
	const printing = set.toUpperCase() + ' #' + number;
	const language = document.querySelector('#import-language').value;
	const url = 'https://api.scryfall.com/cards/' + encodeURIComponent(set) + '/' + encodeURIComponent(number);
	var card = null;
	try {
		var response = await fetch(url + '/' + language);
		if (response.status == 404 && language != 'en') {
			response = await fetch(url);
			if (response.ok && request == importTextCount) {
				notify(printing + ' is not available in the selected language.', 5);
			}
		}
		card = response.ok ? await response.json() : null;
	} catch (error) {
		console.log('Scryfall API search failed.', error);
	}
	if (request != importTextCount) {
		return false; //something else was entered in the meantime
	}
	//a wrong number would give a different card: then the name counts
	const wanted = simplifyCardName(name);
	const names = card ? [card.name, card.printed_name, card.flavor_name].concat((card.card_faces || []).flatMap(face => [face.name, face.printed_name, face.flavor_name])).filter(Boolean) : [];
	if (!card || !names.some(item => simplifyCardName(item).startsWith(wanted))) {
		notify((card ? printing + ' is "' + card.name + '", not "' + name + '".' : 'No card found for ' + printing + '.') + (name ? ' Searching by name instead.' : ''), 5);
		return name ? search(name, importLatest) : false;
	}
	const searchName = card.card_faces ? card.card_faces[0].name : card.name;
	//the name can be the one of the back side
	const faceIndex = Math.max(0, (card.card_faces || []).findIndex(face => [face.name, face.printed_name, face.flavor_name].some(item => item && simplifyCardName(item) == wanted)));
	const cards = [];
	processScryfallCard(card, cards);
	if (!unique) {
		importLatest(cards, faceIndex);
		if (card.lang != language) {
			artFromScryfall([cards[faceIndex]]); //the search for its art only finds cards in the selected language
		}
		return true;
	}
	//all printings are wanted as options: list them, with this one selected
	return search(searchName, prints => {
		const index = prints.findIndex(item => item.set == card.set && item.collector_number == card.collector_number);
		if (index >= 0) {
			return importLatest(prints, index + faceIndex);
		}
		return importLatest([...cards, ...prints], faceIndex);
	});
}

//SCRYFALL STUFF MAY BE CHANGED IN THE FUTURE
function fetchScryfallData(cardName, callback = console.log, unique = '', filter = '', failed = () => {}) {
	var xhttp = new XMLHttpRequest();
	xhttp.onreadystatechange = function() {
		if (this.readyState == 4 && this.status == 200) {
			responseCards = [];
			importedCards = JSON.parse(this.responseText).data;
			importedCards.forEach(card => {
				processScryfallCard(card, responseCards);
			});
			callback(responseCards);
		} else if (this.readyState == 4 && this.status == 404 && !unique && cardName != '') {
			notify(`No cards found for "${cardName}" in ${cardLanguageSelect.options[cardLanguageSelect.selectedIndex].text}.`, 5);
		}
		if (this.readyState == 4 && this.status != 200) {failed();}
	}
	cardLanguageSelect = document.querySelector('#import-language');
	var cardLanguage = `lang%3D${cardLanguageSelect.value}`;
	var uniqueArt = '';
	if (unique) {
		uniqueArt = '&unique=' + unique;
	}
	var url = `https://api.scryfall.com/cards/search?order=released&include_extras=true${uniqueArt}&q=name%3D${cardName.replace(/ /g, '_')}%20${cardLanguage}${filter}`;
	xhttp.open('GET', url, true);
	try {
		xhttp.send();
	} catch {
		console.log('Scryfall API search failed.')
	}
}

function toggleTextTag(tag) {
	var element = document.getElementById('text-editor');

	var text = element.value;

	var start = element.selectionStart;
	var end = element.selectionEnd;
	var selection = text.substring(start, end);

	var openTag = '{' + tag + '}';
	var closeTag = '{/' + tag + '}';

	var prefix = text.substring(0, start);
	var suffix = text.substring(end);

	if (prefix.endsWith(openTag) && suffix.startsWith(closeTag)) {
		prefix = prefix.substring(0, prefix.length-openTag.length);
		suffix = suffix.substring(closeTag.length);
	} else if (selection.startsWith(openTag) && selection.endsWith(closeTag)) {
		selection = selection.substring(openTag.length, selection.length-closeTag.length);
	} else {
		selection = openTag + selection + closeTag;
	}

	element.value = prefix + selection + suffix;

	textEdited();
}

function toggleHighRes() {
	localStorage.setItem('high-res', document.querySelector('#high-res').checked);
	drawCard();
}

// INITIALIZATION

// auto load frame version (user defaults)
if (!localStorage.getItem('autoLoadFrameVersion')) {
	localStorage.setItem('autoLoadFrameVersion', document.querySelector('#autoLoadFrameVersion').checked);
}
document.querySelector('#autoLoadFrameVersion').checked = 'true' == localStorage.getItem('autoLoadFrameVersion');
// document.querySelector('#high-res').checked = 'true' == localStorage.getItem('high-res');

// collector info (user defaults)
var defaultCollector = JSON.parse(localStorage.getItem('defaultCollector') || '{}');
if ('number' in defaultCollector) {
	document.querySelector('#info-number').value = defaultCollector.number;
	document.querySelector('#info-note').value = defaultCollector.note;
	document.querySelector('#info-rarity').value = defaultCollector.rarity;
	document.querySelector('#info-set').value = defaultCollector.setCode;
	document.querySelector('#info-language').value = defaultCollector.lang;
	if (defaultCollector.starDot) {setTimeout(function(){defaultCollector.starDot = false; toggleStarDot();}, 500);}
} else {
	document.querySelector('#info-number').value = date.getFullYear();
}
if (!localStorage.getItem('enableImportCollectorInfo')) {
	localStorage.setItem('enableImportCollectorInfo', 'false');
} else {
	document.querySelector('#enableImportCollectorInfo').checked = (localStorage.getItem('enableImportCollectorInfo') == 'true');
}
document.querySelector('#downloadPrintName').checked = localStorage.getItem('downloadPrintName') == 'true';
document.querySelector('#planeswalkerSameSize').checked = localStorage.getItem('planeswalkerSameSize') == 'true';
if (!localStorage.getItem('enableNewCollectorStyle')) {
	localStorage.setItem('enableNewCollectorStyle', 'false');
} else {
	document.querySelector('#enableNewCollectorStyle').checked = (localStorage.getItem('enableNewCollectorStyle') == 'true');
}
if (!localStorage.getItem('enableCollectorInfo')) {
	localStorage.setItem('enableCollectorInfo', 'true');
} else {
	document.querySelector('#enableCollectorInfo').checked = (localStorage.getItem('enableCollectorInfo') == 'true');
}
//The margin used to be part of some options
if (/Margin$|^Pride\w+PrideBorder$/.test(localStorage.getItem('autoFrame')) && localStorage.getItem('autoFrameMargin') === null) {
	localStorage.setItem('autoFrameMargin', 'true');
	localStorage.setItem('autoFrame', localStorage.getItem('autoFrame').replace(/Margin$/, ''));
}
if (localStorage.getItem('autoFrameMargin') === null) {
	localStorage.setItem('autoFrameMargin', 'false'); //otherwise the next visit would turn it on for the options above
}
document.querySelector('#autoFrameMargin').checked = localStorage.getItem('autoFrameMargin') == 'true';
if (!localStorage.getItem('autoFrame')) {
	localStorage.setItem('autoFrame', 'false');
} else {
	document.querySelector('#autoFrame').value = localStorage.getItem('autoFrame');
	if (document.querySelector('#autoFrame').selectedIndex == -1) {
		// the saved option no longer exists
		document.querySelector('#autoFrame').value = 'false';
		localStorage.setItem('autoFrame', 'false');
	}
}
updateAutoFrameLists();
if (!localStorage.getItem('autoframe-always-nyx')) {
	localStorage.setItem('autoframe-always-nyx', 'false');
}
document.querySelector('#autoframe-always-nyx').checked = localStorage.getItem('autoframe-always-nyx');
if (!localStorage.getItem('autoFit')) {
	localStorage.setItem('autoFit', 'true');
} else {
	document.querySelector('#art-update-autofit').checked = localStorage.getItem('autoFit') == 'true';
}
document.querySelector('#art-preserve-position').checked = localStorage.getItem('preserveArtPosition') == 'true';
document.querySelector('#art-wheel-zoom').checked = localStorage.getItem('artWheelZoom') != 'false';

// lock artist (user defaults)
document.querySelector('#lockArtist').checked = localStorage.getItem('lockArtist') !== null;
if (localStorage.getItem('lockArtist')) {
	document.querySelector('#art-artist').value = document.querySelector('#info-artist').value = localStorage.getItem('lockArtist');
}

// lock set symbol code (user defaults)
if (!localStorage.getItem('lockSetSymbolCode')) {
	localStorage.setItem('lockSetSymbolCode', '');
}
if (localStorage.getItem('set-symbol-source')) {
	document.querySelector('#set-symbol-source').value = localStorage.getItem('set-symbol-source');
}
document.querySelector('#lockSetSymbolCode').checked = '' != localStorage.getItem('lockSetSymbolCode');
if (document.querySelector('#lockSetSymbolCode').checked) {
	document.querySelector('#set-symbol-code').value = localStorage.getItem('lockSetSymbolCode');
	fetchSetSymbol();
}

// lock set symbol url (user defaults)
if (!localStorage.getItem('lockSetSymbolURL')) {
	localStorage.setItem('lockSetSymbolURL', '');
}
document.querySelector('#lockSetSymbolURL').checked = '' != localStorage.getItem('lockSetSymbolURL');
if (document.querySelector('#lockSetSymbolURL').checked) {
	setSymbol.src = localStorage.getItem('lockSetSymbolURL');
}

//bind inputs together
bindInputs('#frame-editor-hsl-hue', '#frame-editor-hsl-hue-slider');
bindInputs('#frame-editor-hsl-saturation', '#frame-editor-hsl-saturation-slider');
bindInputs('#frame-editor-hsl-lightness', '#frame-editor-hsl-lightness-slider');
bindInputs('#show-guidelines', '#show-guidelines-2', true);

// Load / init whatever
loadScript('/js/frames/groupStandard-3.js');
loadScript('https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js');
document.querySelector('#saved-card-sort').value = localStorage.getItem('savedCardSort') == 'date' ? 'date' : 'name';
loadAvailableCards();
initDraggableArt();
