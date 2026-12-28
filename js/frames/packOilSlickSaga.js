//Oil Slick (ONE) frame for Sagas
//Create objects for common properties across available frames
var masks = [{src:'/img/frames/m15/oilslick/saga/maskPinline.png', name:'Pinline'}, {src:'/img/frames/m15/oilslick/saga/maskBanner.png', name:'Banner'}];
var masks2 = [{src:'/img/frames/m15/oilslick/m15OilSlickCrownMaskPinline.png', name:'Pinline'}];
//defines available frames
availableFrames = [
	{name:'White Frame', src:'/img/frames/m15/oilslick/saga/w.png', masks:masks},
	{name:'Blue Frame', src:'/img/frames/m15/oilslick/saga/u.png', masks:masks},
	{name:'Black Frame', src:'/img/frames/m15/oilslick/saga/b.png', masks:masks},
	{name:'Red Frame', src:'/img/frames/m15/oilslick/saga/r.png', masks:masks},
	{name:'Green Frame', src:'/img/frames/m15/oilslick/saga/g.png', masks:masks},
	{name:'Multicolored Frame', src:'/img/frames/m15/oilslick/saga/m.png', masks:masks},
	{name:'Artifact Frame', src:'/img/frames/m15/oilslick/saga/a.png', masks:masks},
	{name:'Land Frame', src:'/img/frames/m15/oilslick/saga/l.png', masks:masks},
	{name:'White Legendary Crown', src:'/img/frames/m15/oilslick/wCrown.png', masks:masks2, complementary:16},
	{name:'Blue Legendary Crown', src:'/img/frames/m15/oilslick/uCrown.png', masks:masks2, complementary:16},
	{name:'Black Legendary Crown', src:'/img/frames/m15/oilslick/bCrown.png', masks:masks2, complementary:16},
	{name:'Red Legendary Crown', src:'/img/frames/m15/oilslick/rCrown.png', masks:masks2, complementary:16},
	{name:'Green Legendary Crown', src:'/img/frames/m15/oilslick/gCrown.png', masks:masks2, complementary:16},
	{name:'Multicolored Legendary Crown', src:'/img/frames/m15/oilslick/mCrown.png', masks:masks2, complementary:16},
	{name:'Artifact Legendary Crown', src:'/img/frames/m15/oilslick/aCrown.png', masks:masks2, complementary:16},
	{name:'Colorless Legendary Crown', src:'/img/frames/m15/oilslick/cCrown.png', masks:masks2, complementary:16},
	{name:'Legendary Crown Cutout', src:'/img/frames/m15/oilslick/crownCutout.png', erase:true}
];
//disables/enables the "Load Frame Version" button
document.querySelector('#loadFrameVersion').disabled = false;
//defines process for loading this version, if applicable
document.querySelector('#loadFrameVersion').onclick = async function() {
	//resets things so that every frame doesn't have to
	await resetCardIrregularities();
	//sets card version
	card.version = 'sagaOilSlick';
	card.onload = '/js/frames/versionSaga.js';
	loadScript('/js/frames/manaSymbolsOilSlick.js');
	//art bounds
	card.artBounds = {x:0, y:0, width:1, height:1974/2100};
	autoFitArt();
	//set symbol bounds
	card.setSymbolBounds = {x:0.9213, y:0.8739, width:0.12, height:0.0381, vertical:'center', horizontal: 'right'};
	resetSetSymbol();
	//watermark bounds
	card.watermarkBounds = {x:0.3027, y:0.4748, width:0.3547, height:0.6767};
	resetWatermark();
	//text
	loadTextOptions({
		mana: {name:'Mana Cost', text:'', y:141/2100, width:0.9292, height:71/2100, oneLine:true, size:71/1638, align:'right', manaCost:true, manaSpacing:0, manaPrefix:'oilslick'},
		title: {name:'Title', text:'', x:0.0854, y:0.0522, width:0.8292, height:0.0543, oneLine:true, font:'belerenb', size:0.0381, color:'#d4d5d6', shadowX:0.0014, outlineWidth:0.006},
		type: {name:'Type', text:'', x:0.0854, y:0.8481, width:0.8292, height:0.0543, oneLine:true, font:'belerenb', size:0.0324, color:'#d4d5d6', outlineWidth:0.006},
		ability0: {name:'Ability 1', text:'', x:0.1334, y:0.2896, width:0.35, height:0.1786, size:0.0305, color:'#d4d5d6', outlineWidth:0.006, manaPrefix:'oilslick'},
		ability1: {name:'Ability 2', text:'', x:0.1334, y:0, width:0.35, height:0.1786, size:0.0305, color:'#d4d5d6', outlineWidth:0.006, manaPrefix:'oilslick'},
		ability2: {name:'Ability 3', text:'', x:0.1334, y:0, width:0.35, height:0.1786, size:0.0305, color:'#d4d5d6', outlineWidth:0.006, manaPrefix:'oilslick'},
		ability3: {name:'Ability 4', text:'', x:0.1334, y:0, width:0.35, height:0, size:0.0305, color:'#d4d5d6', outlineWidth:0.006, manaPrefix:'oilslick'},
		reminder: {name:'Reminder Text', text:'{i}(As this Saga enters and after your draw step, add a lore counter. Sacrifice after III.)', x:0.0867, y:0.1253, width:0.4, height:0.1648, size:0.03, color:'#d4d5d6', outlineWidth:0.006, manaPrefix:'oilslick'}
	});
	//after the text boxes exist: it lays out the chapters
	await loadScript('/js/frames/versionSaga.js');
}
//loads available frames
loadFramePack();