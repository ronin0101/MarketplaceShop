document.addEventListener('DOMContentLoaded', () => {
	const cart = document.querySelector('[data-cart]');
	const grid = document.querySelector('[data-products]');
	const cards = [...document.querySelectorAll('.product-card')];
	const basket = [];
	const countLabels = document.querySelectorAll('[data-cart-count]');
	const cartItems = cart.querySelector('[data-cart-items]');
	const totalLabel = cart.querySelector('[data-cart-total]');

	const updateCart = () => {
		const count = basket.reduce((total, item) => total + item.quantity, 0);
		const total = basket.reduce((sum, item) => sum + item.price * item.quantity, 0);
		countLabels.forEach(label => label.textContent = count);
		totalLabel.textContent = `${total.toLocaleString('uk-UA')} ₴`;
		cartItems.innerHTML = basket.length ? basket.map(item => `<div class="cart-item"><div class="cart-item__color"></div><div><strong>${item.name}</strong><p>${item.price.toLocaleString('uk-UA')} ₴ · ${item.quantity} шт.</p></div><button type="button" data-remove="${item.name}" aria-label="Удалить товар">×</button></div>`).join('') : '<p class="cart-empty">Добавьте товары, чтобы начать.</p>';
	};

	document.querySelectorAll('[data-open-cart]').forEach(button => button.addEventListener('click', () => { cart.classList.add('is-open'); cart.setAttribute('aria-hidden', 'false'); }));
	document.querySelectorAll('[data-close-cart]').forEach(button => button.addEventListener('click', () => { cart.classList.remove('is-open'); cart.setAttribute('aria-hidden', 'true'); }));
	document.querySelectorAll('.add-to-cart').forEach(button => button.addEventListener('click', () => {
		const card = button.closest('.product-card');
		const existing = basket.find(item => item.name === card.dataset.name);
		if (existing) existing.quantity += 1;
		else basket.push({ name: card.dataset.name, price: Number(card.dataset.price), quantity: 1 });
		button.classList.add('is-added'); button.innerHTML = 'Добавлено <span>✓</span>';
		setTimeout(() => { button.classList.remove('is-added'); button.innerHTML = 'В корзину <span>+</span>'; }, 1000);
		updateCart();
	}));
	document.addEventListener('click', event => {
		const remove = event.target.closest('[data-remove]');
		if (!remove) return;
		const item = basket.find(entry => entry.name === remove.dataset.remove);
		if (item.quantity > 1) item.quantity -= 1; else basket.splice(basket.indexOf(item), 1);
		updateCart();
	});

	const filterProducts = () => {
		const query = document.querySelector('[data-search]').value.toLowerCase();
		const activeCategory = document.querySelector('.category--active').dataset.categoryLink || 'all';
		let visible = 0;
		cards.forEach(card => {
			const matchesText = card.dataset.name.toLowerCase().includes(query);
			const matchesCategory = activeCategory === 'all' || card.dataset.category === activeCategory;
			card.hidden = !(matchesText && matchesCategory);
			if (!card.hidden) visible += 1;
		});
		document.querySelector('[data-no-results]').classList.toggle('is-visible', visible === 0);
	};
	document.querySelector('[data-search]').addEventListener('input', filterProducts);
	document.querySelectorAll('[data-category-link]').forEach(link => link.addEventListener('click', event => {
		event.preventDefault();
		document.querySelector('.category--active').classList.remove('category--active');
		link.classList.add('category--active');
		filterProducts();
	}));
	document.querySelector('.category--active').dataset.categoryLink = 'all';
	document.querySelector('[data-sort]').addEventListener('change', event => {
		const sorted = [...cards].sort((a, b) => event.target.value === 'cheap' ? Number(a.dataset.price) - Number(b.dataset.price) : event.target.value === 'expensive' ? Number(b.dataset.price) - Number(a.dataset.price) : Number(a.dataset.popular) - Number(b.dataset.popular));
		sorted.forEach(card => grid.appendChild(card));
	});
	document.querySelectorAll('.heart').forEach(button => button.addEventListener('click', () => { button.classList.toggle('is-favorite'); button.textContent = button.classList.contains('is-favorite') ? '♥' : '♡'; }));
	updateCart();
});
