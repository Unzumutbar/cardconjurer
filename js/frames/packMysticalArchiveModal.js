//Mystical Archive (STA) frame for modal double-faced cards
//Create objects for common properties across available frames
var masks = [{src:'/img/frames/mysticalArchive/pinline.svg', name:'Pinline'}, {src:'/img/frames/mysticalArchive/pinlineRight.svg', name:'Pinline (Right)'}, {src:'/img/frames/mysticalArchive/border.png', name:'Border'}];
var ptBounds = {x:1135/1500, y:1848/2100, width:317/1500, height:159/2100};
var crownBounds = {x:0, y:0, width:1, height:97/2100};
var badgeBounds = {x:30/1500, y:76/2100, width:200/1500, height:170/2100};
var flipsideBounds = {x:35/1500, y:1856/2100, width:680/1500, height:110/2100};
//defines available frames
availableFrames = [
	{name:'White Frame', src:'/img/frames/mysticalArchive/w.png', masks:masks},
	{name:'Blue Frame', src:'/img/frames/mysticalArchive/u.png', masks:masks},
	{name:'Black Frame', src:'/img/frames/mysticalArchive/b.png', masks:masks},
	{name:'Red Frame', src:'/img/frames/mysticalArchive/r.png', masks:masks},
	{name:'Green Frame', src:'/img/frames/mysticalArchive/g.png', masks:masks},
	{name:'Multicolored Frame', src:'/img/frames/mysticalArchive/m.png', masks:masks},
	{name:'Artifact Frame', src:'/img/frames/mysticalArchive/a.png', masks:masks},
	{name:'Land Frame', src:'/img/frames/mysticalArchive/c.png', masks:masks},
	{name:'White Power/Toughness', src:'/img/frames/mysticalArchive/pt/w.png', bounds:ptBounds},
	{name:'Blue Power/Toughness', src:'/img/frames/mysticalArchive/pt/u.png', bounds:ptBounds},
	{name:'Black Power/Toughness', src:'/img/frames/mysticalArchive/pt/b.png', bounds:ptBounds},
	{name:'Red Power/Toughness', src:'/img/frames/mysticalArchive/pt/r.png', bounds:ptBounds},
	{name:'Green Power/Toughness', src:'/img/frames/mysticalArchive/pt/g.png', bounds:ptBounds},
	{name:'Multicolored Power/Toughness', src:'/img/frames/mysticalArchive/pt/m.png', bounds:ptBounds},
	{name:'Artifact Power/Toughness', src:'/img/frames/mysticalArchive/pt/a.png', bounds:ptBounds},
	{name:'Land Power/Toughness', src:'/img/frames/mysticalArchive/pt/c.png', bounds:ptBounds},
	{name:'White Crown', src:'/img/frames/mysticalArchive/crowns/w.png', bounds:crownBounds},
	{name:'Blue Crown', src:'/img/frames/mysticalArchive/crowns/u.png', bounds:crownBounds},
	{name:'Black Crown', src:'/img/frames/mysticalArchive/crowns/b.png', bounds:crownBounds},
	{name:'Red Crown', src:'/img/frames/mysticalArchive/crowns/r.png', bounds:crownBounds},
	{name:'Green Crown', src:'/img/frames/mysticalArchive/crowns/g.png', bounds:crownBounds},
	{name:'Multicolored Crown', src:'/img/frames/mysticalArchive/crowns/m.png', bounds:crownBounds},
	{name:'Artifact Crown', src:'/img/frames/mysticalArchive/crowns/a.png', bounds:crownBounds},
	{name:'Land Crown', src:'/img/frames/mysticalArchive/crowns/c.png', bounds:crownBounds},
	{name:'White Modal Badge (Front)', src:'/img/frames/m15/showcaseDFC/modalFrontW.png', bounds:badgeBounds},
	{name:'Blue Modal Badge (Front)', src:'/img/frames/m15/showcaseDFC/modalFrontU.png', bounds:badgeBounds},
	{name:'Black Modal Badge (Front)', src:'/img/frames/m15/showcaseDFC/modalFrontB.png', bounds:badgeBounds},
	{name:'Red Modal Badge (Front)', src:'/img/frames/m15/showcaseDFC/modalFrontR.png', bounds:badgeBounds},
	{name:'Green Modal Badge (Front)', src:'/img/frames/m15/showcaseDFC/modalFrontG.png', bounds:badgeBounds},
	{name:'Multicolored Modal Badge (Front)', src:'/img/frames/m15/showcaseDFC/modalFrontM.png', bounds:badgeBounds},
	{name:'Artifact Modal Badge (Front)', src:'/img/frames/m15/showcaseDFC/modalFrontA.png', bounds:badgeBounds},
	{name:'Land Modal Badge (Front)', src:'/img/frames/m15/showcaseDFC/modalFrontL.png', bounds:badgeBounds},
	{name:'Colorless Modal Badge (Front)', src:'/img/frames/m15/showcaseDFC/modalFrontC.png', bounds:badgeBounds},
	{name:'White Modal Badge (Back)', src:'/img/frames/m15/showcaseDFC/modalBackW.png', bounds:badgeBounds},
	{name:'Blue Modal Badge (Back)', src:'/img/frames/m15/showcaseDFC/modalBackU.png', bounds:badgeBounds},
	{name:'Black Modal Badge (Back)', src:'/img/frames/m15/showcaseDFC/modalBackB.png', bounds:badgeBounds},
	{name:'Red Modal Badge (Back)', src:'/img/frames/m15/showcaseDFC/modalBackR.png', bounds:badgeBounds},
	{name:'Green Modal Badge (Back)', src:'/img/frames/m15/showcaseDFC/modalBackG.png', bounds:badgeBounds},
	{name:'Multicolored Modal Badge (Back)', src:'/img/frames/m15/showcaseDFC/modalBackM.png', bounds:badgeBounds},
	{name:'Artifact Modal Badge (Back)', src:'/img/frames/m15/showcaseDFC/modalBackA.png', bounds:badgeBounds},
	{name:'Land Modal Badge (Back)', src:'/img/frames/m15/showcaseDFC/modalBackL.png', bounds:badgeBounds},
	{name:'Colorless Modal Badge (Back)', src:'/img/frames/m15/showcaseDFC/modalBackC.png', bounds:badgeBounds},
	{name:'White Flipside Bar', src:'/img/frames/m15/prideDFC/flipsideW.png', bounds:flipsideBounds},
	{name:'Blue Flipside Bar', src:'/img/frames/m15/prideDFC/flipsideU.png', bounds:flipsideBounds},
	{name:'Black Flipside Bar', src:'/img/frames/m15/prideDFC/flipsideB.png', bounds:flipsideBounds},
	{name:'Red Flipside Bar', src:'/img/frames/m15/prideDFC/flipsideR.png', bounds:flipsideBounds},
	{name:'Green Flipside Bar', src:'/img/frames/m15/prideDFC/flipsideG.png', bounds:flipsideBounds},
	{name:'Multicolored Flipside Bar', src:'/img/frames/m15/prideDFC/flipsideM.png', bounds:flipsideBounds},
	{name:'Artifact Flipside Bar', src:'/img/frames/m15/prideDFC/flipsideA.png', bounds:flipsideBounds},
	{name:'Land Flipside Bar', src:'/img/frames/m15/prideDFC/flipsideL.png', bounds:flipsideBounds},
	{name:'Colorless Flipside Bar', src:'/img/frames/m15/prideDFC/flipsideC.png', bounds:flipsideBounds}
];
//disables/enables the "Load Frame Version" button
document.querySelector('#loadFrameVersion').disabled = false;
//defines process for loading this version, if applicable
document.querySelector('#loadFrameVersion').onclick = async function() {
	//resets things so that every frame doesn't have to
	await resetCardIrregularities();
	//sets card version
	card.version = 'mysticalArchiveModal';
	loadScript('/js/frames/manaSymbolsOutline.js');
	//art bounds
	card.artBounds = {x:0, y:0.1205, width:1, height:0.7539};
	autoFitArt();
	//set symbol bounds
	card.setSymbolBounds = {x:0.9213, y:0.5910, width:0.12, height:0.0410, vertical:'center', horizontal: 'right'};
	resetSetSymbol();
	//watermark bounds
	card.watermarkBounds = {x:0.5, y:0.7762, width:0.75, height:0.2305};
	resetWatermark();
	//text
	loadTextOptions({
		mana: {name:'Mana Cost', text:'', y:0.0613, width:0.9292, height:71/2100, oneLine:true, size:71/1638, align:'right', manaCost:true, manaSpacing:-0.0027, manaPrefix:'outline'},
		title: {name:'Title', text:'', x:0.16, y:0.0522, width:0.7546, height:0.0543, oneLine:true, font:'belerenb', size:0.0381},
		type: {name:'Type', text:'', x:0.0854, y:0.5664, width:0.8292, height:0.0543, oneLine:true, font:'belerenb', size:0.0324},
		rules: {name:'Rules Text', text:'', x:0.0934, y:0.6303, width:0.8134, height:0.2572, size:0.0362},
		flipsideType: {name:'Flipside Type', text:'', x:0.078, y:0.892, width:0.354, height:0.0391, size:0.0234, oneLine:true, font:'belerenb', color:'white'},
		flipSideReminder: {name:'Flipside Text', text:'', x:0.078, y:0.892, width:0.354, height:0.0391, size:0.0258, oneLine:true, align:'right', color:'white'},
		pt: {name:'Power/Toughness', text:'', x:0.7928, y:0.902, width:0.1367, height:0.0372, size:0.0372, font:'belerenbsc', oneLine:true, align:'center'}
	});
}
//loads available frames
loadFramePack();
