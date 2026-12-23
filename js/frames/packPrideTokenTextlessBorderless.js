//Pride version of the Textless (Borderless) token, with the same layout
//Create objects for common properties across available frames
var masks = [{src:'/img/frames/token/tokenMaskTextlessPinline.png', name:'Pinline'}, {src:'/img/frames/m15/regular/m15MaskTitle.png', name:'Title'}, {src:'/img/frames/token/tokenMaskTextlessType.png', name:'Type'}, {src:'/img/frames/token/textless-borderless/maskBevel.png', name: 'Bevel'}];
var bounds = {x:0.7573, y:0.8848, width:0.188, height:0.0733};
//color identity pips at this frame's type line (the regular pips moved down 531/2100 with it);
//ogBounds makes the half/third masks move along with the pips
var pridePipFolder = '/img/frames/m15/ciPips/';
var pridePipMasks = [{src:pridePipFolder + 'firstHalf.svg', name:'First Half'}, {src:pridePipFolder + 'secondHalf.svg', name:'Second Half'}, {src:pridePipFolder + 'firstThird.svg', name:'First Third'}, {src:pridePipFolder + 'secondThird.svg', name:'Second Third'}, {src:pridePipFolder + 'thirdThird.svg', name:'Third Third'}];
var pridePipBounds = {x:0, y:531/2100, width:1, height:1};
var pridePipOgBounds = {x:0, y:0, width:1, height:1};
//defines available frames
availableFrames = [
	{name:'Pride Frame', src:'/img/frames/token/textless-borderless/pride.png', masks:masks},
	//card-colored title bars: solid cutouts of the Textless (Borderless) titles, to place over the Pride Frame
	{name:'White Frame, Title', src:'/img/frames/token/textless-borderless/title/w.png'},
	{name:'Blue Frame, Title', src:'/img/frames/token/textless-borderless/title/u.png'},
	{name:'Black Frame, Title', src:'/img/frames/token/textless-borderless/title/b.png'},
	{name:'Red Frame, Title', src:'/img/frames/token/textless-borderless/title/r.png'},
	{name:'Green Frame, Title', src:'/img/frames/token/textless-borderless/title/g.png'},
	{name:'Multicolored Frame, Title', src:'/img/frames/token/textless-borderless/title/m.png'},
	{name:'Artifact Frame, Title', src:'/img/frames/token/textless-borderless/title/a.png'},
	{name:'Land Frame, Title', src:'/img/frames/token/textless-borderless/title/l.png'},
	{name:'Colorless Frame, Title', src:'/img/frames/token/textless-borderless/title/c.png'},
	{name:'Snow Frame, Title', src:'/img/frames/token/textless-borderless/title/s.png'},
	{name:'Pride Power/Toughness', src:'/img/frames/m15/custom/m15PTPride.png', bounds:bounds},
	{name:'White Power/Toughness', src:'/img/frames/m15/regular/m15PTW.png', bounds:bounds},
	{name:'Blue Power/Toughness', src:'/img/frames/m15/regular/m15PTU.png', bounds:bounds},
	{name:'Black Power/Toughness', src:'/img/frames/m15/regular/m15PTB.png', bounds:bounds},
	{name:'Red Power/Toughness', src:'/img/frames/m15/regular/m15PTR.png', bounds:bounds},
	{name:'Green Power/Toughness', src:'/img/frames/m15/regular/m15PTG.png', bounds:bounds},
	{name:'Multicolored Power/Toughness', src:'/img/frames/m15/regular/m15PTM.png', bounds:bounds},
	{name:'Artifact Power/Toughness', src:'/img/frames/m15/regular/m15PTA.png', bounds:bounds},
	{name:'Colorless Power/Toughness', src:'/img/frames/m15/regular/m15PTC.png', bounds:bounds},
	{name:'Pride Legend Crown (Floating)', src:'/img/frames/m15/crowns/m15CrownPrideFloating.png', bounds:{x:0.0307, y:0.0191, width:0.9387, height:0.1024}},
	{name:'Legend Crown Outline (Place this under crown layer)', src:'/img/frames/m15/crowns/m15CrownFloatingOutline.png', bounds:{x:0.028, y:0.0172, width:0.944, height:0.1062}},
	{name:'White Pip', src:pridePipFolder + 'w.svg', masks:pridePipMasks, bounds:pridePipBounds, ogBounds:pridePipOgBounds, complementary:27},
	{name:'Blue Pip', src:pridePipFolder + 'u.svg', masks:pridePipMasks, bounds:pridePipBounds, ogBounds:pridePipOgBounds, complementary:27},
	{name:'Black Pip', src:pridePipFolder + 'b.svg', masks:pridePipMasks, bounds:pridePipBounds, ogBounds:pridePipOgBounds, complementary:27},
	{name:'Red Pip', src:pridePipFolder + 'r.svg', masks:pridePipMasks, bounds:pridePipBounds, ogBounds:pridePipOgBounds, complementary:27},
	{name:'Green Pip', src:pridePipFolder + 'g.svg', masks:pridePipMasks, bounds:pridePipBounds, ogBounds:pridePipOgBounds, complementary:27},
	{name:'Color Identity Pip Base', src:pridePipFolder + 'base.png', bounds:{x:0.0767, y:0.5748 + 531/2100, width:0.0467, height:0.0334}}
];
//disables/enables the "Load Frame Version" button
document.querySelector('#loadFrameVersion').disabled = false;
//defines process for loading this version, if applicable
document.querySelector('#loadFrameVersion').onclick = async function() {
	//resets things so that every frame doesn't have to
	await resetCardIrregularities();
	//sets card version
	card.version = 'tokenTextlessBorderless';
	//art bounds
	card.artBounds = {x:0, y:0, width:1, height:1};
	autoFitArt();
	//set symbol bounds
	card.setSymbolBounds = {x:0.9213, y:0.8439, width:0.12, height:0.0410, vertical:'center', horizontal: 'right'};
	resetSetSymbol();
	//watermark bounds
	card.watermarkBounds = {x:-1, y:-1, width:0.0007, height:0.0005};
	resetWatermark();
	//text
	loadTextOptions({
		mana: {name:'Mana Cost', text:'', y:0.0613, width:0.9292, height:71/2100, oneLine:true, size:71/1638, align:'right', shadowX:-0.001, shadowY:0.0029, manaCost:true, manaSpacing:0},
		title: {name:'Title', text:'', x:0.0854, y:0.0522, width:0.8292, height:0.0543, oneLine:true, font:'belerenbsc', size:0.0381, color:'white', align:'center'},
		type: {name:'Type', text:'', x:0.0854, y:0.8196, width:0.8292, height:0.0543, oneLine:true, font:'belerenb', size:0.0324},
		pt: {name:'Power/Toughness', text:'', x:0.7928, y:0.902, width:0.1367, height:0.0372, size:0.0372, font:'belerenbsc', oneLine:true, align:'center'}
	});
}
//loads available frames
loadFramePack();