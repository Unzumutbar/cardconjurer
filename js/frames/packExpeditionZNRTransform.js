//ZNR Expeditions (2020) frame for transforming cards
//Create objects for common properties across available frames
var masks = [{src:'/img/frames/expedition/znr/expeditionNewMaskPinline.png', name:'Pinline'}, {src:'/img/frames/m15/regular/m15MaskTitle.png', name:'Title'}, {src:'/img/frames/expedition/znr/expeditionNewMaskType.png', name:'Type'}, {src:'/img/frames/expedition/znr/expeditionNewMaskText.png', name:'Rules'}, {src:'/img/frames/expedition/znr/expeditionNewMaskFrame.png', name:'Frame'}, {src:'/img/frames/expedition/znr/expeditionNewMaskHedrons.png', name:'Hedrons'}, {src:'/img/frames/expedition/znr/expeditionNewMaskBorder.png', name:'Border'}];
var ptBounds = {x:0.7573, y:0.8848, width:0.188, height:0.0733};
var crownBounds = {x:0.0274, y:0.0191, width:0.9454, height:0.1667};
var badgeBounds = {x:30/1500, y:76/2100, width:200/1500, height:170/2100};
var iconBounds = {x:0.0594, y:0.0505, width:0.0734, height:0.0524};
//defines available frames
availableFrames = [
	{name:'White Frame', src:'/img/frames/expedition/znr/expeditionNewFrameW.png', masks:masks},
	{name:'Blue Frame', src:'/img/frames/expedition/znr/expeditionNewFrameU.png', masks:masks},
	{name:'Black Frame', src:'/img/frames/expedition/znr/expeditionNewFrameB.png', masks:masks},
	{name:'Red Frame', src:'/img/frames/expedition/znr/expeditionNewFrameR.png', masks:masks},
	{name:'Green Frame', src:'/img/frames/expedition/znr/expeditionNewFrameG.png', masks:masks},
	{name:'Multicolored Frame', src:'/img/frames/expedition/znr/expeditionNewFrameM.png', masks:masks},
	{name:'Land Frame', src:'/img/frames/expedition/znr/expeditionNewFrameL.png', masks:masks},
	{name:'Colorless Frame', src:'/img/frames/expedition/znr/expeditionNewFrameC.png', masks:masks},
	{name:'White Power/Toughness', src:'/img/frames/m15/regular/m15PTW.png', bounds:ptBounds},
	{name:'Blue Power/Toughness', src:'/img/frames/m15/regular/m15PTU.png', bounds:ptBounds},
	{name:'Black Power/Toughness', src:'/img/frames/m15/regular/m15PTB.png', bounds:ptBounds},
	{name:'Red Power/Toughness', src:'/img/frames/m15/regular/m15PTR.png', bounds:ptBounds},
	{name:'Green Power/Toughness', src:'/img/frames/m15/regular/m15PTG.png', bounds:ptBounds},
	{name:'Multicolored Power/Toughness', src:'/img/frames/m15/regular/m15PTM.png', bounds:ptBounds},
	{name:'Artifact Power/Toughness', src:'/img/frames/m15/regular/m15PTA.png', bounds:ptBounds},
	{name:'Colorless Power/Toughness', src:'/img/frames/m15/regular/m15PTC.png', bounds:ptBounds},
	{name:'White Legend Crown', src:'/img/frames/m15/crowns/m15CrownW.png', bounds:crownBounds},
	{name:'Blue Legend Crown', src:'/img/frames/m15/crowns/m15CrownU.png', bounds:crownBounds},
	{name:'Black Legend Crown', src:'/img/frames/m15/crowns/m15CrownB.png', bounds:crownBounds},
	{name:'Red Legend Crown', src:'/img/frames/m15/crowns/m15CrownR.png', bounds:crownBounds},
	{name:'Green Legend Crown', src:'/img/frames/m15/crowns/m15CrownG.png', bounds:crownBounds},
	{name:'Multicolored Legend Crown', src:'/img/frames/m15/crowns/m15CrownM.png', bounds:crownBounds},
	{name:'Artifact Legend Crown', src:'/img/frames/m15/crowns/m15CrownA.png', bounds:crownBounds},
	{name:'Land Legend Crown', src:'/img/frames/m15/crowns/m15CrownL.png', bounds:crownBounds},
	{name:'Colorless Legend Crown', src:'/img/frames/m15/crowns/m15CrownC.png', bounds:crownBounds},
	{name:'Legend Crown Border Cover (Place this under crown layer)', src:'/img/black.png', bounds:{x:0.0394, y:0.0277, width:0.9214, height:0.0177}},
	{name:'Default Icon (Front)', src:'/img/frames/m15/transform/icons/default.png', bounds:iconBounds},
	{name:'Down Arrow Icon (Back)', src:'/img/frames/m15/transform/icons/downArrow.png', bounds:iconBounds},
	{name:'Sun Icon (Front)', src:'/img/frames/m15/transform/icons/sun.svg', bounds:iconBounds},
	{name:'Moon Icon (Back)', src:'/img/frames/m15/transform/icons/moon.svg', bounds:iconBounds},
	{name:'Compass Icon (Front)', src:'/img/frames/m15/transform/icons/compass.svg', bounds:iconBounds},
	{name:'Land Icon (Back)', src:'/img/frames/m15/transform/icons/land.svg', bounds:iconBounds},
	{name:'Full Moon Icon (Front)', src:'/img/frames/m15/transform/icons/fullmoon.svg', bounds:iconBounds},
	{name:'Emrakul Icon (Back)', src:'/img/frames/m15/transform/icons/emrakul.svg', bounds:iconBounds},
	{name:'Spark Icon (Front)', src:'/img/frames/m15/transform/icons/spark.svg', bounds:iconBounds},
	{name:'Planeswalker Icon (Back)', src:'/img/frames/m15/transform/icons/planeswalker.svg', bounds:iconBounds},
	{name:'Closed Fan Icon (Front)', src:'/img/frames/m15/transform/icons/fanClosed.svg', bounds:iconBounds},
	{name:'Open Fan Icon (Back)', src:'/img/frames/m15/transform/icons/fanOpen.svg', bounds:iconBounds},
	{name:'Lesson Icon', src:'/img/frames/m15/transform/icons/lesson.svg', bounds:iconBounds},
	{name:'Hammer Icon', src:'/img/frames/m15/transform/icons/hammer.png', bounds:iconBounds},
	{name:'White Transform Badge (Place this under the icon)', src:'/img/frames/m15/showcaseDFC/transformW.png', bounds:badgeBounds},
	{name:'Blue Transform Badge (Place this under the icon)', src:'/img/frames/m15/showcaseDFC/transformU.png', bounds:badgeBounds},
	{name:'Black Transform Badge (Place this under the icon)', src:'/img/frames/m15/showcaseDFC/transformB.png', bounds:badgeBounds},
	{name:'Red Transform Badge (Place this under the icon)', src:'/img/frames/m15/showcaseDFC/transformR.png', bounds:badgeBounds},
	{name:'Green Transform Badge (Place this under the icon)', src:'/img/frames/m15/showcaseDFC/transformG.png', bounds:badgeBounds},
	{name:'Multicolored Transform Badge (Place this under the icon)', src:'/img/frames/m15/showcaseDFC/transformM.png', bounds:badgeBounds},
	{name:'Artifact Transform Badge (Place this under the icon)', src:'/img/frames/m15/showcaseDFC/transformA.png', bounds:badgeBounds},
	{name:'Land Transform Badge (Place this under the icon)', src:'/img/frames/m15/showcaseDFC/transformL.png', bounds:badgeBounds},
	{name:'Colorless Transform Badge (Place this under the icon)', src:'/img/frames/m15/showcaseDFC/transformC.png', bounds:badgeBounds}
];
//disables/enables the "Load Frame Version" button
document.querySelector('#loadFrameVersion').disabled = false;
//defines process for loading this version, if applicable
document.querySelector('#loadFrameVersion').onclick = async function() {
	//resets things so that every frame doesn't have to
	await resetCardIrregularities();
	//sets card version
	card.version = 'expeditionZNRTransform';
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
		pt: {name:'Power/Toughness', text:'', x:0.7928, y:0.902, width:0.1367, height:0.0372, size:0.0372, font:'belerenbsc', oneLine:true, align:'center'},
		pt2: {name:'Reverse PT', text:'', x:0.086, y:0.777, width:0.82, height:0.0362, size:0.0291, oneLine:true, color:'#444', align:'right', font:'belerenbsc'}
	});
}
//loads available frames
loadFramePack();
