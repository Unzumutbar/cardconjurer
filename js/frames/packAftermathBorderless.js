//Borderless (Alt) frame for aftermath cards
var masks = [{src:'/img/frames/m15/aftermath/borderless/maskPinline.png', name:'Pinline'}, {src:'/img/frames/m15/aftermath/borderless/maskHalf1.png', name:'First Half'}, {src:'/img/frames/m15/aftermath/borderless/maskHalf2.png', name:'Second Half'}, {src:'/img/frames/m15/aftermath/borderless/maskRightParts.png', name:'Right Parts'}, {src:'/img/frames/m15/aftermath/borderless/maskTitle.png', name:'Title'}, {src:'/img/frames/m15/aftermath/borderless/maskType.png', name:'Type'}, {src:'/img/frames/m15/aftermath/borderless/maskRules.png', name:'Rules'}];
//defines available frames
availableFrames = [
	{name:'White Frame', src:'/img/frames/m15/aftermath/borderless/w.png', masks:masks},
	{name:'Blue Frame', src:'/img/frames/m15/aftermath/borderless/u.png', masks:masks},
	{name:'Black Frame', src:'/img/frames/m15/aftermath/borderless/b.png', masks:masks},
	{name:'Red Frame', src:'/img/frames/m15/aftermath/borderless/r.png', masks:masks},
	{name:'Green Frame', src:'/img/frames/m15/aftermath/borderless/g.png', masks:masks},
	{name:'Multicolored Frame', src:'/img/frames/m15/aftermath/borderless/m.png', masks:masks},
	{name:'Artifact Frame', src:'/img/frames/m15/aftermath/borderless/a.png', masks:masks},
	{name:'Land Frame', src:'/img/frames/m15/aftermath/borderless/l.png', masks:masks},
	{name:'Colorless Frame', src:'/img/frames/m15/aftermath/borderless/c.png', masks:masks}
];
//disables/enables the "Load Frame Version" button
document.querySelector('#loadFrameVersion').disabled = false;
//defines process for loading this version, if applicable
document.querySelector('#loadFrameVersion').onclick = async function() {
	//resets things so that every frame doesn't have to
	await resetCardIrregularities();
	//sets card version
	card.version = 'aftermathBorderless';
	//art bounds
	card.artBounds = {x:0, y:0, width:1, height:0.9224};
	autoFitArt();
	//set symbol bounds
	card.setSymbolBounds = {x:0.9213, y:778/2100, width:0.12, height:0.0410, vertical:'center', horizontal: 'right'};
	resetSetSymbol();
	//watermark bounds
	card.watermarkBounds = {x:0.5, y:0.7762, width:0.75, height:0.2305};
	resetWatermark();
	//text
	loadTextOptions({
		mana: {name:'Mana Cost', text:'', y:0.0613, width:0.9292, height:71/2100, oneLine:true, size:71/1638, align:'right', shadowX:-0.001, shadowY:0.0029, manaCost:true, manaSpacing:0},
		title: {name:'Title 1', text:'', x:0.0854, y:0.0522, width:0.8292, height:0.0543, oneLine:true, font:'belerenb', size:0.0381, color:'white'},
		type: {name:'Type 1', text:'', x:0.0854, y:728/2100, width:0.8292, height:0.0543, oneLine:true, font:'belerenb', size:0.0324, color:'white'},
		rules: {name:'Rules Text 1', text:'', x:0.086, y:862/2100, width:0.828, height:262/2100, size:0.0362, color:'white'},
		mana2: {name:'Mana Cost 2', text:'', x:1360/1500, y:1219/2100, width:681/1500, height:71/2100, oneLine:true, size:71/1638, align:'right', shadowX:-0.001, shadowY:0.0029, manaCost:true, manaSpacing:0, rotation:90},
		title2: {name:'Title 2', text:'', x:1379/1500, y:1219/2100, width:659/1500, height:0.0543, oneLine:true, font:'belerenb', size:0.0381, color:'white', rotation:90},
		type2: {name:'Type 2', text:'', x:890/1500, y:1219/2100, width:659/1500, height:0.0286, oneLine:true, font:'belerenb', size:0.0286, color:'white', rotation:90},
		rules2: {name:'Rules Text 2', text:'', x:788/1500, y:1214/2100, width:669/1500, height:664/2100, size:0.0362, color:'white', rotation:90}
	});
}
//loads available frames
loadFramePack();
