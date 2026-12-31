//Oil Slick (ONE) frame for full-art basic lands, laid out like the Edge of Eternities Basics
//Create objects for common properties across available frames
var masks = [{src:'/img/frames/textless/oilslick/masks/maskPinlines.png', name:'Pinlines'}, {src:'/img/frames/textless/oilslick/masks/maskSymbol.png', name:'Mana Symbol'}, {src:'/img/frames/textless/oilslick/masks/maskTitle.png', name:'Title'}, {src:'/img/frames/textless/oilslick/masks/maskNoBorder.png', name:'No Border'}, {src:'/img/frames/textless/oilslick/masks/maskBorder.png', name:'Border'}];
var masks2 = [{src:'/img/frames/textless/eoe/symbols/masks/maskLeft.png', name:'Left Half'}, {src:'/img/frames/textless/eoe/symbols/masks/maskRight.png', name:'Right Half'}];
//defines available frames
availableFrames = [
	{name:'White Frame', src:'/img/frames/textless/oilslick/w.png', masks:masks},
	{name:'Blue Frame', src:'/img/frames/textless/oilslick/u.png', masks:masks},
	{name:'Black Frame', src:'/img/frames/textless/oilslick/b.png', masks:masks},
	{name:'Red Frame', src:'/img/frames/textless/oilslick/r.png', masks:masks},
	{name:'Green Frame', src:'/img/frames/textless/oilslick/g.png', masks:masks},
	{name:'Multicolored Frame', src:'/img/frames/textless/oilslick/m.png', masks:masks},
	{name:'Colorless Frame', src:'/img/frames/textless/oilslick/a.png', masks:masks},
	{name:'Land Frame', src:'/img/frames/textless/oilslick/l.png', masks:masks},

	{name:'Plains Symbol', src:'/img/frames/textless/oilslick/symbols/plains.png', masks:masks2},
	{name:'Island Symbol', src:'/img/frames/textless/oilslick/symbols/island.png', masks:masks2},
	{name:'Swamp Symbol', src:'/img/frames/textless/oilslick/symbols/swamp.png', masks:masks2},
	{name:'Mountain Symbol', src:'/img/frames/textless/oilslick/symbols/mountain.png', masks:masks2},
	{name:'Forest Symbol', src:'/img/frames/textless/oilslick/symbols/forest.png', masks:masks2},
	{name:'Mythic Symbol', src:'/img/frames/textless/oilslick/symbols/mythic.png', masks:masks2},
	{name:'Colorless Symbol', src:'/img/frames/textless/oilslick/symbols/colorless.png', masks:masks2},
	{name:'Waste Symbol', src:'/img/frames/textless/oilslick/symbols/waste.png', masks:masks2}
];
//disables/enables the "Load Frame Version" button
document.querySelector('#loadFrameVersion').disabled = false;
//defines process for loading this version, if applicable
document.querySelector('#loadFrameVersion').onclick = async function() {
	//resets things so that every frame doesn't have to
	await resetCardIrregularities();
	//sets card version
	card.version = 'oilSlickBasics';
	//art bounds
	card.artBounds = {x:0, y:0, width:1, height:1974/2100};
	autoFitArt();
	//set symbol bounds
	card.setSymbolBounds = {x:0.9213, y:0.8739, width:0.12, height:0.0410, vertical:'center', horizontal: 'right'};
	resetSetSymbol();
	//watermark bounds
	card.watermarkBounds = {x:-1, y:-1, width:0.0007, height:0.0005};
	resetWatermark();
	//text
	loadTextOptions({
		title: {name:'Title', text:'', x:245/1500, y:0.8481, width:1400/2010, height:0.0543, align:'center', color:'#d4d5d6', outlineWidth:0.006, oneLine:true, font:'belerenb', size:0.0324}
	});
}
//loads available frames
loadFramePack();
