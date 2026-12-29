//Pride ZNR Expeditions (2020) frame for modal double-faced cards
//Create objects for common properties across available frames
var masks = [{src:'/img/frames/expedition/znr/expeditionNewMaskPinline.png', name:'Pinline'}, {src:'/img/frames/m15/regular/m15MaskTitle.png', name:'Title'}, {src:'/img/frames/expedition/znr/expeditionNewMaskType.png', name:'Type'}, {src:'/img/frames/expedition/znr/expeditionNewMaskText.png', name:'Rules'}, {src:'/img/frames/expedition/znr/expeditionNewMaskFrame.png', name:'Frame'}, {src:'/img/frames/expedition/znr/expeditionNewMaskHedrons.png', name:'Hedrons'}, {src:'/img/frames/expedition/znr/expeditionNewMaskBorder.png', name:'Border'}];
var ptBounds = {x:0.7573, y:0.8848, width:0.188, height:0.0733};
var titleBounds = {x:0, y:90/2100, width:1, height:146/2100};
var badgeBounds = {x:30/1500, y:76/2100, width:200/1500, height:170/2100};
var flipsideBounds = {x:35/1500, y:1856/2100, width:680/1500, height:110/2100};
//defines available frames
availableFrames = [
	{name:'Pride Frame', src:'/img/frames/expedition/znr/pride/pride.png', masks:masks},
	{name:'Pride Frame (Pride Border)', src:'/img/frames/expedition/znr/pride/pridePrideBorder.png', masks:masks},
	{name:'Modal Badge (Front)', src:'/img/frames/m15/prideDFC/modalFront.png', bounds:badgeBounds},
	{name:'Modal Badge (Back)', src:'/img/frames/m15/prideDFC/modalBack.png', bounds:badgeBounds},
	{name:'Pride Flipside Bar', src:'/img/frames/m15/prideDFC/flipsidePride.png', bounds:flipsideBounds},
	{name:'White Flipside Bar', src:'/img/frames/m15/prideDFC/flipsideW.png', bounds:flipsideBounds},
	{name:'Blue Flipside Bar', src:'/img/frames/m15/prideDFC/flipsideU.png', bounds:flipsideBounds},
	{name:'Black Flipside Bar', src:'/img/frames/m15/prideDFC/flipsideB.png', bounds:flipsideBounds},
	{name:'Red Flipside Bar', src:'/img/frames/m15/prideDFC/flipsideR.png', bounds:flipsideBounds},
	{name:'Green Flipside Bar', src:'/img/frames/m15/prideDFC/flipsideG.png', bounds:flipsideBounds},
	{name:'Multicolored Flipside Bar', src:'/img/frames/m15/prideDFC/flipsideM.png', bounds:flipsideBounds},
	{name:'Artifact Flipside Bar', src:'/img/frames/m15/prideDFC/flipsideA.png', bounds:flipsideBounds},
	{name:'Land Flipside Bar', src:'/img/frames/m15/prideDFC/flipsideL.png', bounds:flipsideBounds},
	{name:'Colorless Flipside Bar', src:'/img/frames/m15/prideDFC/flipsideC.png', bounds:flipsideBounds},
	{name:'Pride Power/Toughness', src:'/img/frames/m15/custom/m15PTPride.png', bounds:ptBounds},
	{name:'White Power/Toughness', src:'/img/frames/m15/regular/m15PTW.png', bounds:ptBounds},
	{name:'Blue Power/Toughness', src:'/img/frames/m15/regular/m15PTU.png', bounds:ptBounds},
	{name:'Black Power/Toughness', src:'/img/frames/m15/regular/m15PTB.png', bounds:ptBounds},
	{name:'Red Power/Toughness', src:'/img/frames/m15/regular/m15PTR.png', bounds:ptBounds},
	{name:'Green Power/Toughness', src:'/img/frames/m15/regular/m15PTG.png', bounds:ptBounds},
	{name:'Multicolored Power/Toughness', src:'/img/frames/m15/regular/m15PTM.png', bounds:ptBounds},
	{name:'Artifact Power/Toughness', src:'/img/frames/m15/regular/m15PTA.png', bounds:ptBounds},
	{name:'Colorless Power/Toughness', src:'/img/frames/m15/regular/m15PTC.png', bounds:ptBounds},
	{name:'Pride Legend Crown', src:'/img/frames/m15/crowns/m15CrownPride.png', bounds:{x:0.0274, y:0.0191, width:0.9454, height:0.1667}},
	{name:'Legend Crown Border Cover (Place this under crown layer)', src:'/img/black.png', bounds:{x:0.0394, y:0.0277, width:0.9214, height:0.0177}},
	{name:'Pride Legend Crown Border Cover (Place this under crown layer)', src:'/img/frames/m15/crowns/pridered.png', bounds:{x:0.0394, y:0.0277, width:0.9214, height:0.0177}},
	{name:'White Title', src:'/img/frames/expedition/znr/pride/titleW.png', bounds:titleBounds},
	{name:'Blue Title', src:'/img/frames/expedition/znr/pride/titleU.png', bounds:titleBounds},
	{name:'Black Title', src:'/img/frames/expedition/znr/pride/titleB.png', bounds:titleBounds},
	{name:'Red Title', src:'/img/frames/expedition/znr/pride/titleR.png', bounds:titleBounds},
	{name:'Green Title', src:'/img/frames/expedition/znr/pride/titleG.png', bounds:titleBounds},
	{name:'Multicolored Title', src:'/img/frames/expedition/znr/pride/titleM.png', bounds:titleBounds},
	{name:'Land Title', src:'/img/frames/expedition/znr/pride/titleL.png', bounds:titleBounds},
	{name:'Colorless Title', src:'/img/frames/expedition/znr/pride/titleC.png', bounds:titleBounds}
];
//disables/enables the "Load Frame Version" button
document.querySelector('#loadFrameVersion').disabled = false;
//defines process for loading this version, if applicable
document.querySelector('#loadFrameVersion').onclick = async function() {
	//resets things so that every frame doesn't have to
	await resetCardIrregularities();
	//sets card version
	card.version = 'prideModalExpeditionZNR';
	//art bounds
	card.artBounds = {x:0.04, y:0.0667, width:0.92, height:0.7491};
	autoFitArt();
	//set symbol bounds
	card.setSymbolBounds = {x:0.946, y:0.8439, width:0.12, height:0.0381, vertical:'center', horizontal: 'right'};
	resetSetSymbol();
	//watermark bounds
	card.watermarkBounds = {x:0.5, y:0.7762, width:0.75, height:0.2305};
	resetWatermark();
	//text
	loadTextOptions({
		mana: {name:'Mana Cost', text:'', y:0.0613, width:0.9292, height:71/2100, oneLine:true, size:71/1638, align:'right', shadowX:-0.001, shadowY:0.0029, manaCost:true, manaSpacing:0},
		title: {name:'Title', text:'', x:0.16, y:0.0522, width:0.7546, height:0.0543, oneLine:true, font:'belerenb', size:0.0381},
		type: {name:'Type', text:'', x:0.0854, y:0.8196, width:0.8292, height:0.0543, oneLine:true, font:'belerenb', size:0.0324},
		rules: {name:'Rules Text', text:'', x:0.1, y:0.5648, width:0.8, height:0.2505, size:0.0362},
		flipsideType: {name:'Flipside Type', text:'', x:0.078, y:0.892, width:0.354, height:0.0391, size:0.0234, oneLine:true, font:'belerenb', color:'white'},
		flipSideReminder: {name:'Flipside Text', text:'', x:0.078, y:0.892, width:0.354, height:0.0391, size:0.0258, oneLine:true, align:'right', color:'white'},
		pt: {name:'Power/Toughness', text:'', x:0.7928, y:0.902, width:0.1367, height:0.0372, size:0.0372, font:'belerenbsc', oneLine:true, align:'center'}
	});
}
//loads available frames
loadFramePack();
