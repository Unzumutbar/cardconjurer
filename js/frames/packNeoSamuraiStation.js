//Samurai (NEO) frame for station cards
//Create objects for common properties across available frames
var masks = [{src:'/img/frames/neo/samurai/frame.svg', name:'Frame'}, {src:'/img/frames/neo/samurai/frame2.svg', name:'Rules & Accents'}];
var crownBounds = {x:0.0294, y:0.0162, width:0.942, height:0.0753};
//defines available frames
availableFrames = [
	{name:'White Frame', src:'/img/frames/neo/samurai/w.png', masks:masks},
	{name:'Blue Frame', src:'/img/frames/neo/samurai/u.png', masks:masks},
	{name:'Black Frame', src:'/img/frames/neo/samurai/b.png', masks:masks},
	{name:'Red Frame', src:'/img/frames/neo/samurai/r.png', masks:masks},
	{name:'Green Frame', src:'/img/frames/neo/samurai/g.png', masks:masks},
	{name:'Multicolored Frame', src:'/img/frames/neo/samurai/m.png', masks:masks},
	{name:'Land Frame', src:'/img/frames/neo/samurai/l.png', masks:masks},
	{name:'Colorless Frame', src:'/img/frames/neo/samurai/c.png', masks:masks},
	{name:'Artifact Overlay', src:'/img/frames/neo/samurai/a.png', masks:masks},
	{name:'White Legend Crown', src:'/img/frames/neo/samurai/crown/w.png', bounds:crownBounds},
	{name:'Blue Legend Crown', src:'/img/frames/neo/samurai/crown/u.png', bounds:crownBounds},
	{name:'Black Legend Crown', src:'/img/frames/neo/samurai/crown/b.png', bounds:crownBounds},
	{name:'Red Legend Crown', src:'/img/frames/neo/samurai/crown/r.png', bounds:crownBounds},
	{name:'Green Legend Crown', src:'/img/frames/neo/samurai/crown/g.png', bounds:crownBounds},
	{name:'Multicolored Legend Crown', src:'/img/frames/neo/samurai/crown/m.png', bounds:crownBounds},
	{name:'Artifact Legend Crown', src:'/img/frames/neo/samurai/crown/a.png', bounds:crownBounds},
	{name:'Land Legend Crown', src:'/img/frames/neo/samurai/crown/l.png', bounds:crownBounds},
	{name:'Colorless Legend Crown', src:'/img/frames/neo/samurai/crown/c.png', bounds:crownBounds}
];
//disables/enables the "Load Frame Version" button
document.querySelector('#loadFrameVersion').disabled = false;
//defines process for loading this version, if applicable
document.querySelector('#loadFrameVersion').onclick = async function() {
	//resets things so that every frame doesn't have to
	await resetCardIrregularities();
	//sets card version
	card.version = 'stationNeoSamurai';
	card.onload = '/js/frames/versionStation.js';
	const existingStation = card.station || {};
	await loadScript('/js/frames/versionStation.js');
	await initializeStationFrame('neoSamurai', existingStation);
	//art bounds
	card.artBounds = {x:0.04, y:0.1253, width:0.92, height:0.4410};
	autoFitArt();
	//set symbol bounds
	card.setSymbolBounds = {x:0.916, y:0.5910, width:0.12, height:0.0410, vertical:'center', horizontal: 'right'};
	resetSetSymbol();
	//watermark bounds
	card.watermarkBounds = {x:0.5, y:0.7762, width:0.75, height:0.2305};
	resetWatermark();
	//text
	loadTextOptions({
		mana: {name:'Mana Cost', text:'', y:0.0777, width:0.9292, height:71/2100, oneLine:true, size:71/1638, align:'right', shadowX:-0.001, shadowY:0.0029, manaCost:true, manaSpacing:0},
		title: {name:'Title', text:'', x:0.0854, y:0.0686, width:0.8292, height:0.0543, oneLine:true, font:'belerenb', size:0.0381, color:'white'},
		type: {name:'Type', text:'', x:0.0854, y:0.5664, width:0.765, height:0.0543, oneLine:true, font:'belerenb', size:0.0324, color:'white'},
		ability0: {name:'Ability 1', text:'', x:178/2010, y:1775/2814, width:1654/2010, height:280/2814, size:0.0295, color:'white'},
		ability1: {name:'Ability 2', text:'', x:175/2010, y:0.7, width:0.7467, height:0.0972, size:0.0295, color:'white'},
		ability2: {name:'Ability 3', text:'', x:0.18, y:0.83, width:0.7467, height:0.0972, size:0.0295, color:'white'},
		pt: {name:'Power/Toughness', text:'', x:0.7928, y:2, width:0.1367, height:0.0372, size:0.0372, font:'belerenbsc', oneLine:true, align:'center'}
	});
}
//loads available frames
loadFramePack();
