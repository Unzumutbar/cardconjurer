//Mystical Archive (STA) frame for transforming cards
//Create objects for common properties across available frames
var masks = [{src:'/img/frames/mysticalArchive/pinline.svg', name:'Pinline'}, {src:'/img/frames/mysticalArchive/pinlineRight.svg', name:'Pinline (Right)'}, {src:'/img/frames/mysticalArchive/border.png', name:'Border'}];
var ptBounds = {x:1135/1500, y:1848/2100, width:317/1500, height:159/2100};
var crownBounds = {x:0, y:0, width:1, height:97/2100};
var badgeBounds = {x:30/1500, y:76/2100, width:200/1500, height:170/2100};
var iconBounds = {x:0.0594, y:0.0505, width:0.0734, height:0.0524};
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
	card.version = 'mysticalArchiveTransform';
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
		rules: {name:'Rules Text', text:'', x:0.0934, y:0.6303, width:0.8134, height:0.2875, size:0.0362},
		pt: {name:'Power/Toughness', text:'', x:0.7928, y:0.902, width:0.1367, height:0.0372, size:0.0372, font:'belerenbsc', oneLine:true, align:'center'},
		pt2: {name:'Reverse PT', text:'', x:0.086, y:0.842, width:0.82, height:0.0362, size:0.0291, oneLine:true, color:'#444', align:'right', font:'belerenbsc'}
	});
}
//loads available frames
loadFramePack();
