const API_URL = 'https://jsonplaceholder.typicode.com/posts';
let currentPage = 1; 
const itemsPerPage = 10; 

// Referències als elements del DOM
const apiSelector = document.getElementById('apiSelector');
const searchInput = document.getElementById('searchInput');
const fetchButton = document.getElementById('fetchButton');
const loadingElement = document.getElementById('loading');
const errorElement = document.getElementById('error');
const resultsContainer = document.getElementById('results');
const paginationContainer = document.getElementById('pagination');

// Event listener del botó
fetchButton.addEventListener('click', () => {
	currentPage = 1;
	fetchData();
});

// Enter al camp de cerca
searchInput.addEventListener('keydown', (event) => {
	if (event.key === 'Enter') {
		currentPage = 1;
		fetchData();
	}
});

//aquestes funcions son mes de feedback (a l'espera de las dades)
function showLoading() {
  	loadingElement.classList.remove('hidden');
}

function hideLoading() {
  	loadingElement.classList.add('hidden');
}

//gestio dels errors
function showError(message) {
	errorElement.textContent = message;
	errorElement.classList.remove('hidden');
}

function hideError() {
	errorElement.textContent = '';
	errorElement.classList.add('hidden');
}

async function fetchData() {
	
	const searchTerm = searchInput.value.trim();
	const useAxios = apiSelector.value === 'axios';

	showLoading();
	hideError();

	resultsContainer.innerHTML = '';
	paginationContainer.innerHTML = '';

	try {
		if (useAxios) {
		await fetchDataWithAxios(searchTerm);
		} else {
		await fetchDataWithFetch(searchTerm);
		}
	} catch (error) {
		showError(error.message || "S'ha produït un error inesperat.");
	} finally {
		hideLoading();
	}
}

function displayResults(items, totalItems) {
	resultsContainer.innerHTML = '';

	if (!items || items.length === 0) {
		resultsContainer.innerHTML = `
		<div class="no-results">
			No s'han trobat resultats.
		</div>
		`;
		paginationContainer.innerHTML = '';
		return;
	}

	items.forEach((item) => {

		const card = document.createElement('div');
		card.className = 'card';

		card.innerHTML = `
		<div class="meta">Post ID: ${item.id} · User ID: ${item.userId}</div>
		<h2>${item.title}</h2>
		<p>${item.body}</p>
		`;

		resultsContainer.appendChild(card);
	});

	setupPagination(totalItems);
}

function setupPagination(totalItems) {
	paginationContainer.innerHTML = '';

	const totalPages = Math.ceil(totalItems / itemsPerPage);

	if (totalPages <= 1) {
		return;
	}

	for (let page = 1; page <= totalPages; page++) {
		const button = document.createElement('button');
		button.textContent = page;
		button.disabled = page === currentPage;

		button.addEventListener('click', () => {
			currentPage = page;
			fetchData();
		});

		paginationContainer.appendChild(button);
	}
}

async function fetchDataWithFetch(searchTerm) {
	const params = new URLSearchParams({
		_page: currentPage,
		_limit: itemsPerPage
	});

	if (searchTerm) {
		params.append('q', searchTerm);
	}
	const url = `${API_URL}?${params.toString()}`;
	
	const response = await fetch(url);

	if (!response.ok) {
		throw new Error(`Error HTTP: ${response.status} ${response.statusText}`);
	}

	const data = await response.json();

	const totalItems = Number(response.headers.get('X-Total-Count')) || data.length;

	displayResults(data, totalItems);
}

async function fetchDataWithAxios(searchTerm) {
	try {
		const response = await axios.get(API_URL, {
		params: {
			_page: currentPage,
			_limit: itemsPerPage,
			...(searchTerm ? { q: searchTerm } : {})
		}
		});

		const totalItems = Number(response.headers['x-total-count']) || response.data.length;
		displayResults(response.data, totalItems);

	} catch (error) {

		if (error.response) {
			throw new Error(
				`Error HTTP: ${error.response.status} ${error.response.statusText}`
		);
		} else if (error.request) {
			throw new Error("No s'ha rebut resposta del servidor.");
		} else {
			throw new Error(error.message || "Error desconegut amb Axios.");
		}
  }
}

fetchData();