//Pride borderless saga: the bars, pinline and dark text box of Pride Borderless (Alt) in the saga layout,
//with a Pride chapter banner
var masks = [{src:'/img/frames/saga/prideBorderless/maskPinline.png', name:'Pinline'}, {src:'/img/frames/m15/regular/m15MaskTitle.png', name:'Title'}, {src:'/img/frames/saga/sagaMaskType.png', name:'Type'}, {src:'/img/frames/saga/sagaMaskBanner.png', name:'Banner'}, {src:'/img/frames/saga/sagaMaskText.png', name:'Text'}, {src:'/img/frames/saga/prideBorderless/maskNoBorder.png', name:'No Border'}, {src:'/img/frames/saga/prideBorderless/maskBorder.png', name:'Border'}];
//color identity pips at this frame's type line (the regular pips moved down 593/2100 with it);
//ogBounds makes the half/third masks move along with the pips
var pridePipFolder = '/img/frames/m15/ciPips/';
var pridePipMasks = [{src:pridePipFolder + 'firstHalf.svg', name:'First Half'}, {src:pridePipFolder + 'secondHalf.svg', name:'Second Half'}, {src:pridePipFolder + 'firstThird.svg', name:'First Third'}, {src:pridePipFolder + 'secondThird.svg', name:'Second Third'}, {src:pridePipFolder + 'thirdThird.svg', name:'Third Third'}];
var pridePipBounds = {x:0, y:593/2100, width:1, height:1};
var pridePipOgBounds = {x:0, y:0, width:1, height:1};
//defines available frames
availableFrames = [
	{name:'Pride Frame', src:'/img/frames/saga/prideBorderless/pride.png', masks:masks},
	{name:'Pride Frame (Pride Border)', src:'/img/frames/saga/prideBorderless/pridePrideBorder.png', masks:masks},
	{name:'Pride Legend Crown (Floating)', src:'/img/frames/m15/crowns/m15CrownPrideFloating.png', bounds:{x:0.0307, y:0.0191, width:0.9387, height:0.1024}},
	{name:'Legend Crown Outline (Place this under crown layer)', src:'/img/frames/m15/crowns/m15CrownFloatingOutline.png', bounds:{x:0.028, y:0.0172, width:0.944, height:0.1062}},
	{name:'White Pip', src:pridePipFolder + 'w.svg', masks:pridePipMasks, bounds:pridePipBounds, ogBounds:pridePipOgBounds, complementary:9},
	{name:'Blue Pip', src:pridePipFolder + 'u.svg', masks:pridePipMasks, bounds:pridePipBounds, ogBounds:pridePipOgBounds, complementary:9},
	{name:'Black Pip', src:pridePipFolder + 'b.svg', masks:pridePipMasks, bounds:pridePipBounds, ogBounds:pridePipOgBounds, complementary:9},
	{name:'Red Pip', src:pridePipFolder + 'r.svg', masks:pridePipMasks, bounds:pridePipBounds, ogBounds:pridePipOgBounds, complementary:9},
	{name:'Green Pip', src:pridePipFolder + 'g.svg', masks:pridePipMasks, bounds:pridePipBounds, ogBounds:pridePipOgBounds, complementary:9},
	{name:'Color Identity Pip Base', src:pridePipFolder + 'base.png', bounds:{x:0.0767, y:0.5748 + 593/2100, width:0.0467, height:0.0334}}
];
//disables/enables the "Load Frame Version" button
document.querySelector('#loadFrameVersion').disabled = false;
//defines process for loading this version, if applicable
document.querySelector('#loadFrameVersion').onclick = async function() {
	//resets things so that every frame doesn't have to
	await resetCardIrregularities();
	//sets card version
	card.version = 'sagaPrideBorderless';
	card.onload = '/js/frames/versionSaga.js';
	//art bounds (borderless: the art fills the card, also behind the text box)
	card.artBounds = {x:0, y:0, width:1, height:0.9224};
	autoFitArt();
	//set symbol bounds
	card.setSymbolBounds = {x:0.9213, y:0.8739, width:0.12, height:0.0381, vertical:'center', horizontal: 'right'};
	resetSetSymbol();
	//watermark bounds
	card.watermarkBounds = {x:0.3027, y:0.4748, width:0.3547, height:0.6767};
	resetWatermark();
	//text
	loadTextOptions({
		mana: {name:'Mana Cost', text:'', y:0.0613, width:0.9292, height:71/2100, oneLine:true, size:71/1638, align:'right', shadowX:-0.001, shadowY:0.0029, manaCost:true, manaSpacing:0},
		title: {name:'Title', text:'', x:0.0854, y:0.0522, width:0.8292, height:0.0543, oneLine:true, font:'belerenb', size:0.0381, color:'white'},
		type: {name:'Type', text:'', x:0.0854, y:0.8481, width:0.8292, height:0.0543, oneLine:true, font:'belerenb', size:0.0324, color:'white'},
		ability0: {name:'Ability 1', text:'', x:0.1334, y:0.2896, width:0.35, height:0.1786, size:0.0305, color:'white'},
		ability1: {name:'Ability 2', text:'', x:0.1334, y:0, width:0.35, height:0.1786, size:0.0305, color:'white'},
		ability2: {name:'Ability 3', text:'', x:0.1334, y:0, width:0.35, height:0.1786, size:0.0305, color:'white'},
		ability3: {name:'Ability 4', text:'', x:0.1334, y:0, width:0.35, height:0, size:0.0305, color:'white'},
		reminder: {name:'Reminder Text', text:'{i}(As this Saga enters and after your draw step, add a lore counter. Sacrifice after III.)', x:0.0867, y:0.1129, width:0.4, height:0.1772, size:0.03, color:'white'}
	});
	//after the text boxes exist: it lays out the chapters
	await loadScript('/js/frames/versionSaga.js');
}
//loads available frames
loadFramePack();