//Front side of a double-faced Borderless (Alt) saga: with a circle for the transform icon and a notch for the reverse P/T.
//Its back side is 'Borderless Alt (Back/Right)'.
var masks = [{src:'/img/frames/saga/borderlessDFC/maskPinline.png', name:'Pinline'}, {src:'/img/frames/m15/transform/borderlessAlt/masks/maskTitleFront.png', name:'Title'}, {src:'/img/frames/saga/sagaMaskType.png', name:'Type'}, {src:'/img/frames/saga/dfc/banner.svg', name:'Banner'}, {src:'/img/frames/saga/dfc/rules.svg', name:'Text'}, {src:'/img/frames/saga/prideBorderless/maskNoBorder.png', name:'No Border'}, {src:'/img/frames/saga/prideBorderless/maskBorder.png', name:'Border'}];
//defines available frames
availableFrames = [
	{name:'White Frame', src:'/img/frames/saga/borderlessDFC/w.png', masks:masks},
	{name:'Blue Frame', src:'/img/frames/saga/borderlessDFC/u.png', masks:masks},
	{name:'Black Frame', src:'/img/frames/saga/borderlessDFC/b.png', masks:masks},
	{name:'Red Frame', src:'/img/frames/saga/borderlessDFC/r.png', masks:masks},
	{name:'Green Frame', src:'/img/frames/saga/borderlessDFC/g.png', masks:masks},
	{name:'Multicolored Frame', src:'/img/frames/saga/borderlessDFC/m.png', masks:masks},
	{name:'Artifact Frame', src:'/img/frames/saga/borderlessDFC/a.png', masks:masks},
	{name:'Land Frame', src:'/img/frames/saga/borderlessDFC/l.png', masks:masks},
	{name:'Colorless Frame', src:'/img/frames/saga/borderlessDFC/c.png', masks:masks},
	{name:'Transform Icon (Front)', src:'/img/frames/m15/transform/icons/default.png', bounds:{x:0.0594, y:0.0505, width:0.0734, height:0.0524}}
];
//disables/enables the "Load Frame Version" button
document.querySelector('#loadFrameVersion').disabled = false;
//defines process for loading this version, if applicable
document.querySelector('#loadFrameVersion').onclick = async function() {
	//resets things so that every frame doesn't have to
	await resetCardIrregularities();
	//sets card version
	card.version = 'sagaBorderlessDFC';
	card.onload = '/js/frames/versionSaga.js';
	//art bounds (borderless: the art fills the card, also behind the text box)
	card.artBounds = {x:0, y:0, width:1, height:0.9224};
	autoFitArt();
	//set symbol bounds
	card.setSymbolBounds = {x:0.9213, y:0.8739, width:0.12, height:0.0381, vertical:'center', horizontal: 'right'};
	resetSetSymbol();
	//watermark bounds
	card.watermarkBounds = {x:0.3027, y:0.4748, width:0.3547, height:0.6767};
	resetWatermark();
	//text
	loadTextOptions({
		mana: {name:'Mana Cost', text:'', y:0.0613, width:0.9292, height:71/2100, oneLine:true, size:71/1638, align:'right', shadowX:-0.001, shadowY:0.0029, manaCost:true, manaSpacing:0},
		title: {name:'Title', text:'', x:0.16, y:0.0522, width:0.7547, height:0.0543, oneLine:true, font:'belerenb', size:0.0381, color:'white'},
		type: {name:'Type', text:'', x:0.0854, y:0.8481, width:0.8292, height:0.0543, oneLine:true, font:'belerenb', size:0.0324, color:'white'},
		ability0: {name:'Ability 1', text:'', x:0.1334, y:0.2896, width:0.35, height:0.1786, size:0.0305, color:'white'},
		ability1: {name:'Ability 2', text:'', x:0.1334, y:0, width:0.35, height:0.1786, size:0.0305, color:'white'},
		ability2: {name:'Ability 3', text:'', x:0.1334, y:0, width:0.35, height:0.1786, size:0.0305, color:'white'},
		ability3: {name:'Ability 4', text:'', x:0.1334, y:0, width:0.35, height:0, size:0.0305, color:'white'},
		pt2: {name:'Reverse PT', text:'', x:0.0687, y:0.7929, width:0.35, height:0.0362, size:0.0291, oneLine:true, color:'#aaa', font:'belerenbsc'},
		reminder: {name:'Reminder Text', text:'{i}(As this Saga enters and after your draw step, add a lore counter. Sacrifice after III.)', x:0.0867, y:0.1129, width:0.4, height:0.1772, size:0.03, color:'white'}
	});
	//after the text boxes exist: it lays out the chapters
	await loadScript('/js/frames/versionSaga.js');
}
//loads available frames
loadFramePack();
