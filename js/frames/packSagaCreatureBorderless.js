//Borderless (Alt) frame for Sagas that are also creatures
var masks = [{src:'/img/frames/saga/creature/borderless/maskPinline.png', name:'Pinline'}, {src:'/img/frames/m15/regular/m15MaskTitle.png', name:'Title'}, {src:'/img/frames/saga/creature/borderless/maskType.png', name:'Type'}, {src:'/img/frames/saga/creature/borderless/maskRules.png', name:'Rules'}];
var bounds = {x:1146/1500, y:1861/2100, width:274/1500, height:140/2100};
//defines available frames
availableFrames = [
	{name:'White Frame', src:'/img/frames/saga/creature/borderless/w.png', masks:masks},
	{name:'Blue Frame', src:'/img/frames/saga/creature/borderless/u.png', masks:masks},
	{name:'Black Frame', src:'/img/frames/saga/creature/borderless/b.png', masks:masks},
	{name:'Red Frame', src:'/img/frames/saga/creature/borderless/r.png', masks:masks},
	{name:'Green Frame', src:'/img/frames/saga/creature/borderless/g.png', masks:masks},
	{name:'Multicolored Frame', src:'/img/frames/saga/creature/borderless/m.png', masks:masks},
	{name:'Artifact Frame', src:'/img/frames/saga/creature/borderless/a.png', masks:masks},
	{name:'Land Frame', src:'/img/frames/saga/creature/borderless/l.png', masks:masks},
	{name:'Colorless Frame', src:'/img/frames/saga/creature/borderless/c.png', masks:masks},
	{name:'White Power/Toughness', src:'/img/frames/m15/borderless/pt/w.png', bounds:bounds},
	{name:'Blue Power/Toughness', src:'/img/frames/m15/borderless/pt/u.png', bounds:bounds},
	{name:'Black Power/Toughness', src:'/img/frames/m15/borderless/pt/b.png', bounds:bounds},
	{name:'Red Power/Toughness', src:'/img/frames/m15/borderless/pt/r.png', bounds:bounds},
	{name:'Green Power/Toughness', src:'/img/frames/m15/borderless/pt/g.png', bounds:bounds},
	{name:'Multicolored Power/Toughness', src:'/img/frames/m15/borderless/pt/m.png', bounds:bounds},
	{name:'Artifact Power/Toughness', src:'/img/frames/m15/borderless/pt/a.png', bounds:bounds},
	{name:'Land Power/Toughness', src:'/img/frames/m15/borderless/pt/l.png', bounds:bounds},
	{name:'Colorless Power/Toughness', src:'/img/frames/m15/borderless/pt/c.png', bounds:bounds},
	{name:'Vehicle Power/Toughness', src:'/img/frames/m15/borderless/pt/v.png', bounds:bounds}
];
//disables/enables the "Load Frame Version" button
document.querySelector('#loadFrameVersion').disabled = false;
//defines process for loading this version, if applicable
document.querySelector('#loadFrameVersion').onclick = async function() {
	//resets things so that every frame doesn't have to
	await resetCardIrregularities();
	//sets card version
	card.version = 'sagaCreatureBorderless';
	card.onload = '/js/frames/versionSaga.js';
	//art bounds
	card.artBounds = {x:0, y:0, width:1, height:0.9224};
	autoFitArt();
	//set symbol bounds
	card.setSymbolBounds = {x:0.9213, y:1655/2100, width:0.12, height:0.0381, vertical:'center', horizontal: 'right'};
	resetSetSymbol();
	//watermark bounds
	card.watermarkBounds = {x:0.3027, y:0.4333, width:0.3547, height:0.6};
	resetWatermark();
	//text
	loadTextOptions({
		mana: {name:'Mana Cost', text:'', y:0.0613, width:0.9292, height:71/2100, oneLine:true, size:71/1638, align:'right', shadowX:-0.001, shadowY:0.0029, manaCost:true, manaSpacing:0},
		title: {name:'Title', text:'', x:0.0854, y:0.0522, width:0.8292, height:0.0543, oneLine:true, font:'belerenb', size:0.0381, color:'white'},
		type: {name:'Type', text:'', x:0.0854, y:1605/2100, width:0.8292, height:0.0543, oneLine:true, font:'belerenb', size:0.0324, color:'white'},
		ability0: {name:'Ability 1', text:'', x:0.1334, y:460/2100, width:0.35, height:0.1786, size:0.0305, color:'white'},
		ability1: {name:'Ability 2', text:'', x:0.1334, y:0, width:0.35, height:0.1786, size:0.0305, color:'white'},
		ability2: {name:'Ability 3', text:'', x:0.1334, y:0, width:0.35, height:0.1786, size:0.0305, color:'white'},
		ability3: {name:'Ability 4', text:'', x:0.1334, y:0, width:0.35, height:0, size:0.0305, color:'white'},
		rules2: {name:'Rules Text', text:'', x:0.086, y:1742/2100, width:1010/1500, height:186/2100, size:0.0324, color:'white'},
		reminder: {name:'Reminder Text', text:'{i}(As this Saga enters and after your draw step, add a lore counter. Sacrifice after III.){/i}', x:0.111, y:245/2100, width:0.375, height:205/2100, size:0.0286, color:'white'},
		pt: {name:'Power/Toughness', text:'', x:0.7928, y:0.902, width:0.1367, height:0.0372, size:0.0372, font:'belerenbsc', oneLine:true, align:'center', color:'white'}
	});
	//after the text boxes exist: it lays out the chapters
	await loadScript('/js/frames/versionSaga.js');
}
//loads available frames
loadFramePack();
