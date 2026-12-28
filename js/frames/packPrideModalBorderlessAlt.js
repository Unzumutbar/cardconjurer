//Pride Borderless (Alt) frame for modal double-faced cards
//Create objects for common properties across available frames
var masks = [{src:'/img/frames/m15/genericShowcase/m15GenericShowcaseMaskPinline.png', name:'Pinline'}, {src:'/img/frames/m15/regular/m15MaskTitle.png', name:'Title'}, {src:'/img/frames/m15/regular/m15MaskType.png', name:'Type'}, {src:'/img/frames/m15/regular/m15MaskRules.png', name:'Rules'}, {src:'/img/frames/m15/borderless/masks/maskNoBorder.png', name:'No Border'}, {src:'/img/frames/m15/regular/m15MaskBorder.png', name:'Border'}];
var bounds = {x:1146/1500, y:1861/2100, width:274/1500, height:140/2100};
//modal icon, and the bar for the other face
var badgeBounds = {x:30/1500, y:76/2100, width:200/1500, height:170/2100};
var flipsideBounds = {x:35/1500, y:1856/2100, width:680/1500, height:110/2100};
//defines available frames
availableFrames = [
	{name:'Pride Frame', src:'/img/frames/m15/borderless/m15GenericShowcaseFramePride.png', masks:masks},
	{name:'Pride Frame (Pride Border)', src:'/img/frames/m15/borderless/m15GenericShowcaseFramePridePrideBorder.png', masks:masks},
	{name:'Pride Power/Toughness', src:'/img/frames/m15/borderless/pt/pride.png', bounds:bounds},
	{name:'Pride Legend Crown (Floating)', src:'/img/frames/m15/crowns/m15CrownPrideFloating.png', bounds:{x:0.0307, y:0.0191, width:0.9387, height:0.1024}},
	{name:'Legend Crown Outline (Place this under crown layer)', src:'/img/frames/m15/crowns/m15CrownFloatingOutline.png', bounds:{x:0.028, y:0.0172, width:0.944, height:0.1062}},
	{name:'Pride Inner Crown (Nyx)', src:'/img/frames/m15/innerCrowns/m15InnerCrownPrideNyx.png', bounds:{x:0.164, y:0.0239, width:0.672, height:0.0239}},
	{name:'Modal Badge (Front)', src:'/img/frames/m15/prideDFC/modalFront.png', bounds:badgeBounds, complementary:20},
	{name:'Modal Badge (Front) (Over a Legend Crown)', src:'/img/frames/m15/prideDFC/modalFront.png', bounds:badgeBounds},
	{name:'Modal Badge (Back)', src:'/img/frames/m15/prideDFC/modalBack.png', bounds:badgeBounds, complementary:20},
	{name:'Modal Badge (Back) (Over a Legend Crown)', src:'/img/frames/m15/prideDFC/modalBack.png', bounds:badgeBounds},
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
	{name:'Badge Cutout (Place this under the badge)', src:'/img/black.png', bounds:{x:60/1500, y:78/2100, width:84/1500, height:167/2100}, erase:true}
];
//disables/enables the "Load Frame Version" button
document.querySelector('#loadFrameVersion').disabled = false;
//defines process for loading this version, if applicable
document.querySelector('#loadFrameVersion').onclick = async function() {
	//resets things so that every frame doesn't have to
	await resetCardIrregularities();
	//sets card version
	card.version = 'prideModalBorderlessAlt';
	//art bounds
	card.artBounds = {x:0, y:0, width:1, height:0.9224};
	autoFitArt();
	//set symbol bounds
	card.setSymbolBounds = {x:0.9213, y:0.5910, width:0.12, height:0.0410, vertical:'center', horizontal: 'right'};
	resetSetSymbol();
	//watermark bounds
	card.watermarkBounds = {x:0.5, y:0.7762, width:0.75, height:0.2305};
	resetWatermark();
	//text
	loadTextOptions({
		mana: {name:'Mana Cost', text:'', y:0.0613, width:0.9292, height:71/2100, oneLine:true, size:71/1638, align:'right', shadowX:-0.001, shadowY:0.0029, manaCost:true, manaSpacing:0},
		title: {name:'Title', text:'', x:0.16, y:0.0522, width:0.7546, height:0.0543, oneLine:true, font:'belerenb', size:0.0381, color:'white'},
		type: {name:'Type', text:'', x:0.0854, y:0.5664, width:0.8292, height:0.0543, oneLine:true, font:'belerenb', size:0.0324, color:'white'},
		rules: {name:'Rules Text', text:'', x:0.086, y:0.6303, width:0.828, height:0.2572, size:0.0362, color:'white'},
		flipsideType: {name:'Flipside Type', text:'', x:0.078, y:0.892, width:0.354, height:0.0391, size:0.0234, oneLine:true, font:'belerenb', color:'white'},
		flipSideReminder: {name:'Flipside Text', text:'', x:0.078, y:0.892, width:0.354, height:0.0391, size:0.0258, oneLine:true, align:'right', color:'white'},
		pt: {name:'Power/Toughness', text:'', x:0.7928, y:0.902, width:0.1367, height:0.0372, size:0.0372, font:'belerenbsc', oneLine:true, align:'center', color:'white'}
	});
}
//loads available frames
loadFramePack();