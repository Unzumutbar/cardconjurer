// Saved cards are kept in the browser's IndexedDB, which can use a good part of the free disk space.
// They used to be in localStorage (about 5MB for everything); cards found there are moved over.
const cardStorage = (() => {
	const storeName = 'cards';
	let database = null; //stays null if the browser doesn't offer IndexedDB; localStorage is used then
	let persistRequested = false;

	const oldKeys = () => {
		try {
			return JSON.parse(localStorage.getItem('cardKeys')) || [];
		} catch (error) {
			return [];
		}
	};
	const setOldKeys = keys => localStorage.setItem('cardKeys', JSON.stringify(keys.sort()));

	// When the cards were saved, for sorting them. Cards from before this was remembered have no date.
	const savedDates = () => {
		try {
			return JSON.parse(localStorage.getItem('cardDates')) || {};
		} catch (error) {
			return {};
		}
	};
	function changeSavedDates(keys, date) {
		try {
			const dates = savedDates();
			keys.forEach(key => {
				if (date) {dates[key] = date;} else {delete dates[key];}
			});
			localStorage.setItem('cardDates', JSON.stringify(dates));
		} catch (error) {
			console.error('Could not remember when the card was saved:', error); //the card itself is saved
		}
	}

	function open() {
		return new Promise((resolve, reject) => {
			const request = indexedDB.open('cardconjurer', 1);
			request.onupgradeneeded = () => request.result.createObjectStore(storeName);
			request.onsuccess = () => resolve(request.result);
			request.onerror = () => reject(request.error);
		});
	}
	// Runs `action(store)` in one transaction; resolves once everything has been written.
	function run(mode, action, options) {
		return new Promise((resolve, reject) => {
			const transaction = database.transaction(storeName, mode, options);
			const request = action(transaction.objectStore(storeName));
			transaction.oncomplete = () => resolve(request ? request.result : undefined);
			transaction.onabort = () => reject(transaction.error);
		});
	}
	const read = key => run('readonly', store => store.get(key));

	function freeKey(key, keys) {
		let number = 1;
		while (keys.includes(key + ' (' + number + ')')) {number ++;}
		return key + ' (' + number + ')';
	}

	// Moves the cards from localStorage. A card is only removed there after its copy was read back.
	async function moveOldCards() {
		const remaining = [];
		for (const key of oldKeys()) {
			const data = localStorage.getItem(key);
			if (data === null) {continue;}
			try {
				if (!JSON.parse(data)?.frames) {throw new Error('not a card');}
				let newKey = key;
				const existing = await read(key);
				if (existing !== undefined && existing !== data) {
					newKey = freeKey(key, await run('readonly', store => store.getAllKeys()));
				}
				if (existing !== data) {
					await run('readwrite', store => {store.put(data, newKey);}, {durability:'strict'});
				}
				if (await read(newKey) !== data) {throw new Error('the copy differs');}
				localStorage.removeItem(key);
			} catch (error) {
				console.error('Could not move the saved card "' + key + '":', error);
				remaining.push(key);
			}
		}
		if (remaining.length) {
			setOldKeys(remaining);
			notify(remaining.length + ' saved card(s) could not be moved to the new storage. They are still in the old one, and moving them is tried again the next time.', 10);
		} else {
			localStorage.removeItem('cardKeys');
		}
	}

	const ready = (async () => {
		try {
			database = await open();
		} catch (error) {
			console.error('IndexedDB is not available, saved cards stay in localStorage:', error);
			return;
		}
		//one tab at a time, so that two tabs never move the same cards
		await (navigator.locks ? navigator.locks.request('cardconjurer-move-cards', moveOldCards) : moveOldCards());
	})();

	return {
		async keys() {
			await ready;
			return database ? (await run('readonly', store => store.getAllKeys())).sort() : oldKeys();
		},
		savedDates,
		// Resolves to null if there is no such card
		async get(key) {
			await ready;
			const data = database ? await read(key) : localStorage.getItem(key);
			return data ? JSON.parse(data) : null;
		},
		async set(key, card) {
			await ready;
			const data = JSON.stringify(card);
			if (!database) {
				localStorage.setItem(key, data);
				if (!oldKeys().includes(key)) {setOldKeys([...oldKeys(), key]);}
				changeSavedDates([key], Date.now());
				return;
			}
			await run('readwrite', store => {store.put(data, key);}, {durability:'strict'});
			changeSavedDates([key], Date.now());
			if (!persistRequested) {
				//ask the browser not to clear the cards when the disk gets full
				persistRequested = true;
				navigator.storage?.persist?.().catch(() => {});
			}
		},
		async delete(keys) {
			await ready;
			if (!database) {
				keys.forEach(key => localStorage.removeItem(key));
				setOldKeys(oldKeys().filter(key => !keys.includes(key)));
				changeSavedDates(keys);
				return;
			}
			await run('readwrite', store => {keys.forEach(key => store.delete(key));});
			changeSavedDates(keys);
		}
	};
})();
