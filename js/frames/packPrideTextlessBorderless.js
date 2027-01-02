//Pride version of Borderless (Alt) without a text box: the type line is at the bottom, where the text box ends
var prideTextlessFolder = '/img/frames/m15/borderless/prideTextless/';
var prideTextlessAltFolder = '/img/frames/token/textless-borderless/prideAlt/'; //colored bars, shared with the textless token
//Create objects for common properties across available frames
var masks = [{src:prideTextlessFolder + 'maskPinline.png', name:'Pinline'}, {src:'/img/frames/m15/regular/m15MaskTitle.png', name:'Title'}, {src:prideTextlessFolder + 'maskType.png', name:'Type'}, {src:prideTextlessFolder + 'maskBorder.png', name:'Border'}];
//the P/T box is above the type line
var bounds = {x:1146/1500, y:1675/2100, width:274/1500, height:140/2100};
//the type line is 102/2100 lower than on the textless token
var prideTextlessTypeBounds = {x:0, y:102/2100, width:1, height:1};
var pridePipFolder = '/img/frames/m15/ciPips/';
var pridePipMasks = [{src:pridePipFolder + 'firstHalf.svg', name:'First Half'}, {src:pridePipFolder + 'secondHalf.svg', name:'Second Half'}, {src:pridePipFolder + 'firstThird.svg', name:'First Third'}, {src:pridePipFolder + 'secondThird.svg', name:'Second Third'}, {src:pridePipFolder + 'thirdThird.svg', name:'Third Third'}];
var pridePipBounds = {x:0, y:634/2100, width:1, height:1};
var pridePipOgBounds = {x:0, y:0, width:1, height:1};
//defines available frames
availableFrames = [
	{name:'Pride Frame (Pride Border)', src:prideTextlessFolder + 'pridePrideBorder.png', masks:masks},
	{name:'Pride Frame', src:prideTextlessFolder + 'pride.png', masks:masks},
	{name:'White Frame, Title', src:prideTextlessAltFolder + 'titleW.png', complementary:'Title Cutout'},
	{name:'Blue Frame, Title', src:prideTextlessAltFolder + 'titleU.png', complementary:'Title Cutout'},
	{name:'Black Frame, Title', src:prideTextlessAltFolder + 'titleB.png', complementary:'Title Cutout'},
	{name:'Red Frame, Title', src:prideTextlessAltFolder + 'titleR.png', complementary:'Title Cutout'},
	{name:'Green Frame, Title', src:prideTextlessAltFolder + 'titleG.png', complementary:'Title Cutout'},
	{name:'Multicolored Frame, Title', src:prideTextlessAltFolder + 'titleM.png', complementary:'Title Cutout'},
	{name:'Artifact Frame, Title', src:prideTextlessAltFolder + 'titleA.png', complementary:'Title Cutout'},
	{name:'Land Frame, Title', src:prideTextlessAltFolder + 'titleL.png', complementary:'Title Cutout'},
	{name:'Colorless Frame, Title', src:prideTextlessAltFolder + 'titleC.png', complementary:'Title Cutout'},
	{name:'White Frame, Type', src:prideTextlessAltFolder + 'typeW.png', bounds:prideTextlessTypeBounds, complementary:'Type Cutout'},
	{name:'Blue Frame, Type', src:prideTextlessAltFolder + 'typeU.png', bounds:prideTextlessTypeBounds, complementary:'Type Cutout'},
	{name:'Black Frame, Type', src:prideTextlessAltFolder + 'typeB.png', bounds:prideTextlessTypeBounds, complementary:'Type Cutout'},
	{name:'Red Frame, Type', src:prideTextlessAltFolder + 'typeR.png', bounds:prideTextlessTypeBounds, complementary:'Type Cutout'},
	{name:'Green Frame, Type', src:prideTextlessAltFolder + 'typeG.png', bounds:prideTextlessTypeBounds, complementary:'Type Cutout'},
	{name:'Multicolored Frame, Type', src:prideTextlessAltFolder + 'typeM.png', bounds:prideTextlessTypeBounds, complementary:'Type Cutout'},
	{name:'Artifact Frame, Type', src:prideTextlessAltFolder + 'typeA.png', bounds:prideTextlessTypeBounds, complementary:'Type Cutout'},
	{name:'Land Frame, Type', src:prideTextlessAltFolder + 'typeL.png', bounds:prideTextlessTypeBounds, complementary:'Type Cutout'},
	{name:'Colorless Frame, Type', src:prideTextlessAltFolder + 'typeC.png', bounds:prideTextlessTypeBounds, complementary:'Type Cutout'},
	{name:'Title Cutout', src:prideTextlessAltFolder + 'titleCutout.png', erase:true},
	{name:'Type Cutout', src:prideTextlessAltFolder + 'typeCutout.png', bounds:prideTextlessTypeBounds, erase:true},
	{name:'Pride Power/Toughness', src:'/img/frames/m15/borderless/pt/pride.png', bounds:bounds},
	{name:'White Power/Toughness', src:'/img/frames/m15/borderless/pt/w.png', bounds:bounds},
	{name:'Blue Power/Toughness', src:'/img/frames/m15/borderless/pt/u.png', bounds:bounds},
	{name:'Black Power/Toughness', src:'/img/frames/m15/borderless/pt/b.png', bounds:bounds},
	{name:'Red Power/Toughness', src:'/img/frames/m15/borderless/pt/r.png', bounds:bounds},
	{name:'Green Power/Toughness', src:'/img/frames/m15/borderless/pt/g.png', bounds:bounds},
	{name:'Multicolored Power/Toughness', src:'/img/frames/m15/borderless/pt/m.png', bounds:bounds},
	{name:'Artifact Power/Toughness', src:'/img/frames/m15/borderless/pt/a.png', bounds:bounds},
	{name:'Colorless Power/Toughness', src:'/img/frames/m15/borderless/pt/l.png', bounds:bounds},
	{name:'Vehicle Power/Toughness', src:'/img/frames/m15/borderless/pt/v.png', bounds:bounds},
	{name:'Pride Legend Crown (Floating)', src:'/img/frames/m15/crowns/m15CrownPrideFloating.png', bounds:{x:0.0307, y:0.0191, width:0.9387, height:0.1024}},
	{name:'Legend Crown Outline (Place this under crown layer)', src:'/img/frames/m15/crowns/m15CrownFloatingOutline.png', bounds:{x:0.028, y:0.0172, width:0.944, height:0.1062}},
	{name:'White Pip', src:pridePipFolder + 'w.svg', masks:pridePipMasks, bounds:pridePipBounds, ogBounds:pridePipOgBounds, complementary:'Color Identity Pip Base'},
	{name:'Blue Pip', src:pridePipFolder + 'u.svg', masks:pridePipMasks, bounds:pridePipBounds, ogBounds:pridePipOgBounds, complementary:'Color Identity Pip Base'},
	{name:'Black Pip', src:pridePipFolder + 'b.svg', masks:pridePipMasks, bounds:pridePipBounds, ogBounds:pridePipOgBounds, complementary:'Color Identity Pip Base'},
	{name:'Red Pip', src:pridePipFolder + 'r.svg', masks:pridePipMasks, bounds:pridePipBounds, ogBounds:pridePipOgBounds, complementary:'Color Identity Pip Base'},
	{name:'Green Pip', src:pridePipFolder + 'g.svg', masks:pridePipMasks, bounds:pridePipBounds, ogBounds:pridePipOgBounds, complementary:'Color Identity Pip Base'},
	{name:'Color Identity Pip Base', src:pridePipFolder + 'base.png', bounds:{x:0.0767, y:0.5748 + 634/2100, width:0.0467, height:0.0334}}
];
//disables/enables the "Load Frame Version" button
document.querySelector('#loadFrameVersion').disabled = false;
//defines process for loading this version, if applicable
document.querySelector('#loadFrameVersion').onclick = async function() {
	//resets things so that every frame doesn't have to
	await resetCardIrregularities();
	//sets card version
	card.version = 'prideTextlessBorderless';
	//art bounds
	card.artBounds = {x:0, y:0, width:1, height:0.9224};
	autoFitArt();
	//set symbol bounds
	card.setSymbolBounds = {x:0.9213, y:0.8929, width:0.12, height:0.0410, vertical:'center', horizontal: 'right'};
	resetSetSymbol();
	//watermark bounds
	card.watermarkBounds = {x:-1, y:-1, width:0.0007, height:0.0005};
	resetWatermark();
	//text
	loadTextOptions({
		mana: {name:'Mana Cost', text:'', y:0.0613, width:0.9292, height:71/2100, oneLine:true, size:71/1638, align:'right', shadowX:-0.001, shadowY:0.0029, manaCost:true, manaSpacing:0},
		title: {name:'Title', text:'', x:0.0854, y:0.0522, width:0.8292, height:0.0543, oneLine:true, font:'belerenb', size:0.0381, color:'white'},
		type: {name:'Type', text:'', x:0.0854, y:0.8683, width:0.8292, height:0.0543, oneLine:true, font:'belerenb', size:0.0324, color:'white'},
		pt: {name:'Power/Toughness', text:'', x:0.7928, y:0.8134, width:0.1367, height:0.0372, size:0.0372, font:'belerenbsc', oneLine:true, align:'center', color:'white'}
	});
}
//loads available frames
loadFramePack();