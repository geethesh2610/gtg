document.addEventListener("DOMContentLoaded", () => {
	initSubscriptionAccordion();
	initCollectionAccordion();
	initMobileMenu();
	initAddToCart();
	initStatsCounter();
});

// Subscription accordion
function initSubscriptionAccordion() {
	const radios = document.querySelectorAll(".product-details__subscription-radio");

	if (!radios.length) return;

	const closeAllSubscriptions = () => {
		document.querySelectorAll(".product-details__subscription-item").forEach((item) => {
			const content = item.querySelector(".product-details__subscription-content");

			item.classList.remove("active");

			if (content) {
				content.style.height = "0px";
				content.style.opacity = "0";
			}
		});
	};

	const openSubscription = (radio) => {
		const item = radio.closest(".product-details__subscription-item");
		const content = item?.querySelector(".product-details__subscription-content");

		if (!content) return;

		item.classList.add("active");
		content.style.height = "auto";

		const height = content.scrollHeight;
		content.style.height = "0px";

		requestAnimationFrame(() => {
			content.style.height = `${height}px`;
			content.style.opacity = "1";
		});
	};

	radios.forEach((radio) => {
		radio.addEventListener("change", () => {
			closeAllSubscriptions();
			openSubscription(radio);
		});
	});

	document.querySelector(".product-details__subscription-radio:checked")?.dispatchEvent(new Event("change"));
}

// Collection accordion
function initCollectionAccordion() {
	const accordions = document.querySelectorAll(".collection__accordion details");

	accordions.forEach((detail) => {
		detail.addEventListener("toggle", () => {
			if (!detail.open) return;

			accordions.forEach((other) => {
				if (other !== detail) {
					other.removeAttribute("open");
				}
			});
		});
	});
}

// Mobile menu
function initMobileMenu() {
	const openBtn = document.querySelector(".header__mobile-toggle");
	const closeBtn = document.querySelector(".mobile-menu__close");
	const menu = document.getElementById("mobileMenu");

	if (!openBtn || !closeBtn || !menu) return;

	openBtn.addEventListener("click", () => menu.classList.add("is-open"));
	closeBtn.addEventListener("click", () => menu.classList.remove("is-open"));
}

// Add to cart dynamic link
function initAddToCart() {
	const addToCartBtn = document.getElementById("addToCart");
	if (!addToCartBtn) return;

	const getCheckedValue = (name) => {
		const el = document.querySelector(`input[name="${name}"]:checked`);
		return el ? el.id.split("-").pop() : null;
	};

	const buildCartUrl = () => {
		const isDouble = document.querySelector('input[name="subscription"]:checked')?.id === "subscription-double";

		const params = [];
		params.push(`subscription=${isDouble ? "double" : "single"}`);

		if (!isDouble) {
			const fragrance = getCheckedValue("single-fragrance");
			if (fragrance) params.push(`f1=${fragrance}`);
		} else {
			const f1 = getCheckedValue("fragrance-1");
			const f2 = getCheckedValue("fragrance-2");
			if (f1) params.push(`f1=${f1}`);
			if (f2) params.push(`f2=${f2}`);
		}

		return `https://gtgperfumes.com/cart?${params.join("&")}`;
	};

	const updateAddToCartLink = () => {
		addToCartBtn.href = buildCartUrl();
		console.log("Dynamic URL:", addToCartBtn.href);
	};

	document.querySelectorAll('.product-details input[type="radio"]').forEach((radio) => {
		radio.addEventListener("change", updateAddToCartLink);
	});

	updateAddToCartLink();
}

// Stat animation
function initStatsCounter() {
	const container = document.querySelector(".stats__container");
	if (!container) return;

	const values = container.querySelectorAll(".stats__value");
	let hasAnimated = false;

	const animateValue = (el, target) => {
		let current = 0;
		const duration = 1200;
		const startTime = performance.now();

		const update = (now) => {
			const progress = Math.min((now - startTime) / duration, 1);
			current = Math.floor(progress * target);
			el.textContent = `${current}%`;

			if (progress < 1) {
				requestAnimationFrame(update);
			} else {
				el.textContent = `${target}%`;
			}
		};

		requestAnimationFrame(update);
	};

	const observer = new IntersectionObserver(
		(entries) => {
			if (entries[0].isIntersecting && !hasAnimated) {
				hasAnimated = true;

				values.forEach((el) => {
					const target = parseInt(el.textContent, 10);
					el.textContent = "0%";
					animateValue(el, target);
				});

				observer.disconnect();
			}
		},
		{ threshold: 0.4 }
	);

	observer.observe(container);
}
