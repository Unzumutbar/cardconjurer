//BATCH IMPORT
//Imports a list of cards one after another. The art of each one can be adjusted before it is downloaded and saved.
//The list only loses a card once that is done, so that a batch that was stopped can be continued.
var batch = null; //{lines, skipped, saved, total}

function getBatchLines() {
	return document.querySelector('#batch-list').value.split('\n').map(line => line.trim()).filter(Boolean);
}
function setBatchList(lines) {
	document.querySelector('#batch-list').value = lines.join('\n');
	rememberBatchList();
}
function rememberBatchList() {
	localStorage.setItem('batchList', document.querySelector('#batch-list').value);
}
function showBatchStatus(text, canSave, canSkip) {
	document.querySelector('#batch-status').textContent = `Card ${batch.total - batch.lines.length + 1} of ${batch.total}: ${text}`;
	document.querySelector('#batch-next').disabled = !canSave;
	document.querySelector('#batch-skip').disabled = !canSkip;
}
function showBatchBar(visible) {
	document.querySelector('#batch-bar').classList.toggle('hidden', !visible);
	document.querySelectorAll('.download-footer > .download').forEach(element => element.classList.toggle('hidden', visible));
	['#batch-list', '#batch-frame', '#batch-margin', '#batch-start'].forEach(id => {document.querySelector(id).disabled = visible;});
}
function openCreatorTab(name) {
	Array.from(document.querySelectorAll('#creator-menu-tabs > h3')).find(tab => tab.getAttribute('onclick').includes(`"${name}"`)).click();
}

function startBatch() {
	const lines = getBatchLines();
	if (batch) {return;}
	if (!lines.length) {
		notify('Enter at least one card, each on its own line.', 5);
		return;
	}
	const margin = document.querySelector('#batch-margin').checked;
	document.querySelector('#autoFrameMargin').checked = margin;
	localStorage.setItem('autoFrameMargin', margin);
	const frame = document.querySelector('#batch-frame').value;
	if (document.querySelector('#autoFrame').value != frame) {
		document.querySelector('#autoFrame').value = frame;
		localStorage.setItem('autoFrame', frame);
	}
	if (frame != 'false') {
		document.querySelector('#autoLoadFrameVersion').checked = true;
		localStorage.setItem('autoLoadFrameVersion', 'true');
	}
	batch = {lines:lines, skipped:[], saved:0, total:lines.length};
	setBatchList(lines);
	showBatchBar(true);
	openCreatorTab('art');
	document.querySelector('.creator-grid').scrollIntoView();
	importBatchCard();
}
function endBatch() {
	const {saved, total, skipped, lines} = batch;
	batch = null;
	setBatchList([...skipped, ...lines]);
	showBatchBar(false);
	notify(`${saved} of ${total} cards downloaded and saved.` + (skipped.length + lines.length ? ' The others are still in the list on the Import/Save tab.' : ''), 10);
}
function stopBatch() {
	importTextCount ++; //cancels an import that is still running
	endBatch();
}
function nextBatchCard() {
	batch.lines.shift();
	setBatchList([...batch.skipped, ...batch.lines]);
	if (batch.lines.length) {
		importBatchCard();
	} else {
		endBatch();
	}
}
function skipBatchCard() {
	batch.skipped.push(batch.lines[0]);
	nextBatchCard();
}

async function importBatchCard() {
	const current = batch, line = batch.lines[0];
	const isCurrent = () => batch == current && batch.lines[0] == line && batch.lines.length == remaining;
	const remaining = batch.lines.length;
	showBatchStatus(line + ' (loading…)', false, true);
	//nothing that was changed for the art of the previous card should affect this one
	setArtBrushActive(false);
	card.artBrush = null;
	card.artBrushLock = true;
	card.artBrushShadow = 0;
	resetArtBrush();
	resetArtColors();
	document.querySelector('#import-name').value = line;
	var imported = false;
	try {
		imported = await importCardByText(line);
	} catch (error) {
		console.error('The card could not be imported:', line, error);
	}
	if (!isCurrent()) {return;}
	if (!imported) {
		showBatchStatus(line + ' was not found. Skip it to go on.', false, true);
		return;
	}
	const complete = await waitForBatchCard(isCurrent);
	if (isCurrent()) {
		resetArtTools(); //undo only goes back to here
		showBatchStatus(line + (complete ? '' : ' (something is still loading, please check the card)'), true, true);
	}
}
//The frame, art and set symbol of an import load independently of each other. It is done when all images are loaded and nothing
//changed for a while. Resolves to false if that takes too long
async function waitForBatchCard(isCurrent) {
	const end = Date.now() + 30000;
	var last = '', since = Date.now();
	while (Date.now() < end && isCurrent()) {
		await new Promise(resolve => setTimeout(resolve, 200));
		const images = [art, setSymbol, ...card.frames.flatMap(frame => [frame.image, ...(frame.masks || []).map(mask => mask.image)])].filter(Boolean);
		const state = JSON.stringify([card.version, card.marginX, card.text, card.artSource, card.artX, card.artY, card.artZoom, images.map(image => image.src)]);
		if (state != last || !importedArtFound || !images.every(image => image.complete)) {
			last = state;
			since = Date.now();
		} else if (Date.now() - since > 1500) {
			await document.fonts.ready;
			return true;
		}
	}
	return false;
}

async function saveBatchCard() {
	if (isArtistMissing()) {
		notify('You must credit an artist before downloading!', 5);
		return;
	}
	const current = batch;
	showBatchStatus(batch.lines[0] + ' (saving…)', false, false);
	setArtBrushActive(false);
	await drawText(); //in case a text was changed just now
	const data = JSON.parse(JSON.stringify(card));
	data.frames.forEach(frame => {
		delete frame.image;
		frame.masks.forEach(mask => delete mask.image);
	});
	const name = await saveCard({key:getDownloadName(true), data:data});
	if (batch != current) {return;}
	if (!name) {
		showBatchStatus(batch.lines[0] + ' could not be saved.', true, true);
		return;
	}
	downloadCard(false, false, name);
	batch.saved ++;
	nextBatchCard();
}

document.querySelector('#batch-frame').innerHTML = document.querySelector('#autoFrame').innerHTML;
document.querySelector('#batch-frame').value = document.querySelector('#autoFrame').value;
document.querySelector('#batch-margin').checked = document.querySelector('#autoFrameMargin').checked;
document.querySelector('#batch-list').value = localStorage.getItem('batchList') || '';
