let enginePromise;

export default function createModule(options = {}) {
	const Module = {
		...options,
	};

	if (!Module.locateFile) {
		Module.locateFile = (path) => `/wasm/${path}`;
	}

	const userOnRuntimeInitialized = Module.onRuntimeInitialized;
	let resolveReady;
	let rejectReady;
	const ready = new Promise((resolve, reject) => {
		resolveReady = resolve;
		rejectReady = reject;
	});

	Module.ready = ready;
	Module.onRuntimeInitialized = () => {
		userOnRuntimeInitialized?.();
		resolveReady(Module);
	};

	globalThis.Module = Module;

	if (!enginePromise) {
		enginePromise = new Promise((resolve, reject) => {
			const script = document.createElement("script");
			script.src = "/js/tic80-engine.js";
			script.onload = () => resolve();
			script.onerror = () => reject(new Error("Failed to load TIC-80 engine"));
			document.head.appendChild(script);
		});
	}

	enginePromise.catch(rejectReady);

	return ready;
}
