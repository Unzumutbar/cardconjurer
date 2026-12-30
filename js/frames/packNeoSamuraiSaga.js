//Samurai (NEO) frame for Sagas
//Create objects for common properties across available frames
var masks = [{src:'/img/frames/neo/samurai/saga/maskRules.png', name:'Rules & Accents'}];
var crownBounds = {x:0.0294, y:0.0162, width:0.942, height:0.0753};
var badgeBounds = {x:30/1500, y:108/2100, width:200/1500, height:170/2100};
//defines available frames
availableFrames = [
	{name:'White Frame', src:'/img/frames/neo/samurai/saga/w.png', masks:masks},
	{name:'Blue Frame', src:'/img/frames/neo/samurai/saga/u.png', masks:masks},
	{name:'Black Frame', src:'/img/frames/neo/samurai/saga/b.png', masks:masks},
	{name:'Red Frame', src:'/img/frames/neo/samurai/saga/r.png', masks:masks},
	{name:'Green Frame', src:'/img/frames/neo/samurai/saga/g.png', masks:masks},
	{name:'Multicolored Frame', src:'/img/frames/neo/samurai/saga/m.png', masks:masks},
	{name:'Artifact Frame', src:'/img/frames/neo/samurai/saga/a.png', masks:masks},
	{name:'Land Frame', src:'/img/frames/neo/samurai/saga/l.png', masks:masks},
	{name:'Colorless Frame', src:'/img/frames/neo/samurai/saga/c.png', masks:masks},
	{name:'White Legend Crown', src:'/img/frames/neo/samurai/crown/w.png', bounds:crownBounds},
	{name:'Blue Legend Crown', src:'/img/frames/neo/samurai/crown/u.png', bounds:crownBounds},
	{name:'Black Legend Crown', src:'/img/frames/neo/samurai/crown/b.png', bounds:crownBounds},
	{name:'Red Legend Crown', src:'/img/frames/neo/samurai/crown/r.png', bounds:crownBounds},
	{name:'Green Legend Crown', src:'/img/frames/neo/samurai/crown/g.png', bounds:crownBounds},
	{name:'Multicolored Legend Crown', src:'/img/frames/neo/samurai/crown/m.png', bounds:crownBounds},
	{name:'Artifact Legend Crown', src:'/img/frames/neo/samurai/crown/a.png', bounds:crownBounds},
	{name:'Land Legend Crown', src:'/img/frames/neo/samurai/crown/l.png', bounds:crownBounds},
	{name:'Colorless Legend Crown', src:'/img/frames/neo/samurai/crown/c.png', bounds:crownBounds},
	{name:'Transform Badge', src:'/img/frames/m15/prideDFC/transformWhite.png', bounds:badgeBounds},
	{name:'Modal Badge (Front)', src:'/img/frames/m15/prideDFC/modalFrontWhite.png', bounds:badgeBounds},
	{name:'Modal Badge (Back)', src:'/img/frames/m15/prideDFC/modalBackWhite.png', bounds:badgeBounds}
];
//disables/enables the "Load Frame Version" button
document.querySelector('#loadFrameVersion').disabled = false;
//defines process for loading this version, if applicable
document.querySelector('#loadFrameVersion').onclick = async function() {
	//resets things so that every frame doesn't have to
	await resetCardIrregularities();
	//sets card version
	card.version = 'sagaNeoSamurai';
	card.onload = '/js/frames/versionSaga.js';
	//art bounds
	card.artBounds = {x:761/1500, y:264/2100, width:679/1500, height:1500/2100};
	autoFitArt();
	//set symbol bounds
	card.setSymbolBounds = {x:0.916, y:0.8739, width:0.12, height:0.0381, vertical:'center', horizontal: 'right'};
	resetSetSymbol();
	//watermark bounds
	card.watermarkBounds = {x:0.3027, y:0.4748, width:0.3547, height:0.6767};
	resetWatermark();
	//text
	loadTextOptions({
		mana: {name:'Mana Cost', text:'', y:0.0777, width:0.9292, height:71/2100, oneLine:true, size:71/1638, align:'right', shadowX:-0.001, shadowY:0.0029, manaCost:true, manaSpacing:0},
		title: {name:'Title', text:'', x:0.0854, y:0.0686, width:0.8292, height:0.0543, oneLine:true, font:'belerenb', size:0.0381, color:'white'},
		type: {name:'Type', text:'', x:0.0854, y:0.8481, width:0.765, height:0.0543, oneLine:true, font:'belerenb', size:0.0324, color:'white'},
		ability0: {name:'Ability 1', text:'', x:0.1334, y:0.2896, width:0.35, height:0.1786, size:0.0305, color:'white'},
		ability1: {name:'Ability 2', text:'', x:0.1334, y:0, width:0.35, height:0.1786, size:0.0305, color:'white'},
		ability2: {name:'Ability 3', text:'', x:0.1334, y:0, width:0.35, height:0.1786, size:0.0305, color:'white'},
		ability3: {name:'Ability 4', text:'', x:0.1334, y:0, width:0.35, height:0, size:0.0305, color:'white'},
		reminder: {name:'Reminder Text', text:'{i}(As this Saga enters and after your draw step, add a lore counter. Sacrifice after III.)', x:0.1154, y:0.1310, width:0.368, height:0.1560, size:0.03, color:'white'}
	});
	//after the text boxes exist: it lays out the chapters
	await loadScript('/js/frames/versionSaga.js');
}
//loads available frames
loadFramePack();
