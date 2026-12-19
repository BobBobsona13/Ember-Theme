(function () {
	'use strict';
	var doc = document;
	var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

	function ready(fn) { if (doc.readyState !== 'loading') { fn(); } else { doc.addEventListener('DOMContentLoaded', fn); } }

	ready(function () {
		var header = doc.getElementById('page-header');
		var top = doc.getElementById('em-top');
		var bar = doc.getElementById('em-progress');

		/* sticky header shadow + back to top */
		function onScroll() {
			var y = window.pageYOffset || doc.documentElement.scrollTop;
			if (header) { header.classList.toggle('is-stuck', y > 8); }
			if (top) { top.classList.toggle('on', y > 600); }
		}
		window.addEventListener('scroll', onScroll, { passive: true });
		onScroll();
		if (top) { top.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); }); }

		/* loading bar on navigation, spinner on submit */
		/* The bar and the button spinner only show for real page loads: AJAX actions
		   (they call preventDefault or carry data-ajax), downloads and new tabs are
		   skipped, and both clear themselves after 12s or when the page is shown again. */
		var barTimer = null, loadingBtn = null;
		function stopBar() {
			clearTimeout(barTimer);
			if (bar) { bar.classList.remove('on'); }
			if (loadingBtn) { loadingBtn.classList.remove('is-loading'); loadingBtn = null; }
		}
		function startBar() {
			if (bar) { bar.classList.add('on'); }
			clearTimeout(barTimer);
			barTimer = setTimeout(stopBar, 12000);
		}
		window.addEventListener('pageshow', stopBar);
		doc.addEventListener('click', function (e) {
			var a = e.target.closest && e.target.closest('a[href]');
			if (!a || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target === '_blank' || a.hasAttribute('download')) { return; }
			var h = a.getAttribute('href');
			if (!h || h.charAt(0) === '#' || h.indexOf('javascript:') === 0 || h.indexOf('mailto:') === 0 || a.hasAttribute('data-ajax') || a.classList.contains('dropdown-trigger')) { return; }
			if (a.host && a.host !== location.host) { return; }
			if (/(^|\/)(download\/file|feed)\.php|[?&]mode=(download|attach)/.test(h)) { return; }
			if (a.pathname === location.pathname && a.search === location.search && a.hash) { return; }
			setTimeout(function () { if (!e.defaultPrevented) { startBar(); } }, 0);
		});
		doc.addEventListener('submit', function (e) {
			var form = e.target;
			if (form.hasAttribute('data-ajax') || form.target === '_blank') { return; }
			var b = e.submitter;
			setTimeout(function () {
				if (e.defaultPrevented) { return; }
				startBar();
				if (b && b.tagName === 'BUTTON' && b.classList.contains('button')) { b.classList.add('is-loading'); loadingBtn = b; }
			}, 0);
		});

		/* category filter on the index: "all" plus one toggle button per category.
		   Arrow keys, Home and End move between the buttons; the choice is kept for the visit. */
		var tabs = doc.getElementById('em-tabs');
		var cats = doc.querySelectorAll('#page-body > .forabg');
		if (tabs && cats.length > 1) {
			var buttons = [];
			var addButton = function (label, index) {
				var b = doc.createElement('button');
				b.type = 'button';
				b.textContent = label;
				b.addEventListener('click', function () { show(index); });
				tabs.appendChild(b);
				buttons.push(b);
			};
			var show = function (i) {
				/* buttons[0] is "all" (i = -1); buttons[n + 1] is category n */
				buttons.forEach(function (b, n) {
					var on = n === i + 1;
					b.classList.toggle('is-active', on);
					b.setAttribute('aria-pressed', on ? 'true' : 'false');
				});
				Array.prototype.forEach.call(cats, function (c, n) {
					var on = i === -1 || n === i;
					c.classList.toggle('em-hide', !on);
					if (on) { c.classList.remove('em-in'); void c.offsetWidth; c.classList.add('em-in'); }
				});
				try { sessionStorage.setItem('em-tab', String(i)); } catch (err) {}
			};
			addButton(tabs.getAttribute('data-all') || '\u2630', -1);
			Array.prototype.forEach.call(cats, function (c, n) {
				var t = c.querySelector('li.header dt a, li.header dt');
				addButton(t ? t.textContent.trim() : String(n + 1), n);
			});
			tabs.addEventListener('keydown', function (e) {
				var at = buttons.indexOf(doc.activeElement);
				if (at < 0) { return; }
				var to = { ArrowRight: at + 1, ArrowLeft: at - 1, Home: 0, End: buttons.length - 1 }[e.key];
				if (to === undefined) { return; }
				e.preventDefault();
				buttons[(to + buttons.length) % buttons.length].focus();
			});
			tabs.hidden = false;
			var saved = -1;
			try { var v = sessionStorage.getItem('em-tab'); if (v !== null) { saved = parseInt(v, 10); } } catch (err) {}
			if (isNaN(saved) || saved < -1 || saved >= cats.length) { saved = -1; }
			show(saved);
		} else if (tabs) { tabs.remove(); }

		/* scroll reveal for lists */
		if ('IntersectionObserver' in window && !reduce) {
			var io = new IntersectionObserver(function (entries) {
				entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } });
			}, { rootMargin: '0px 0px -40px 0px' });
			doc.querySelectorAll('ul.topiclist.topics li.row, .stat-block, .post:nth-of-type(n+4)').forEach(function (el) {
				el.classList.add('em-reveal'); io.observe(el);
			});
		}

		/* hero light beam */
		var cv = doc.getElementById('em-canvas');
		if (cv) { tubes(cv); }

		navMenu();
		fixColours(doc);

		/* spotlight on forum rows: the CSS glow follows the pointer */
		if (!reduce && window.matchMedia && matchMedia('(hover: hover)').matches) {
			doc.addEventListener('pointermove', function (e) {
				var row = e.target.closest && e.target.closest('ul.topiclist.forums li.row');
				if (!row) { return; }
				var r = row.getBoundingClientRect();
				row.style.setProperty('--mx', (e.clientX - r.left) + 'px');
				row.style.setProperty('--my', (e.clientY - r.top) + 'px');
			}, { passive: true });
		}
		doc.documentElement.classList.add('em-js');
	});

	/* ---- readable colours ----
	   [color=black] text, dark group colours and the like vanish on Ember's dark panels.
	   Any inline colour under 4.5:1 contrast is mixed towards white until it passes. */
	function parseColour(s) {
		var m = /rgba?\(\s*(\d+)[,\s]+(\d+)[,\s]+(\d+)/.exec(s || '');
		return m ? [+m[1], +m[2], +m[3]] : null;
	}
	function lum(c) {
		var a = c.map(function (v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
		return 0.2126 * a[0] + 0.7152 * a[1] + 0.0722 * a[2];
	}
	function contrast(a, b) { var x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }
	function fixColours(scope) {
		var bg = [28, 28, 28];
		var els = scope.querySelectorAll('.content [style*="color"], .signature [style*="color"], .username-coloured, a[style*="color"]');
		Array.prototype.forEach.call(els, function (el) {
			var c = parseColour(getComputedStyle(el).color);
			if (!c || contrast(c, bg) >= 4.5) { return; }
			var k = 0, out = c;
			while (k < 1 && contrast(out, bg) < 4.5) {
				k += 0.08;
				out = c.map(function (v) { return Math.round(v + (255 - v) * k); });
			}
			el.style.setProperty('color', 'rgb(' + out.join(',') + ')', 'important');
		});
	}

	function hero(cv) {
		var ctx = cv.getContext('2d');
		var w = 0, h = 0, dpr = Math.min(window.devicePixelRatio || 1, 2), dots = [], t0 = Date.now(), running = true;

		function size() {
			var r = cv.getBoundingClientRect();
			w = r.width; h = r.height;
			cv.width = w * dpr; cv.height = h * dpr;
			ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
			dots = [];
			var n = Math.round(w * h / 70);
			for (var i = 0; i < n; i++) {
				var u = Math.random();            /* along the beam */
				var v = (Math.random() + Math.random() - 1); /* across the beam, centred */
				dots.push({ u: u, v: v, s: Math.random() * 1.4 + .3, p: Math.random() * 6.28, sp: .4 + Math.random() * 1.2 });
			}
		}

		function frame() {
			if (!running) { return; }
			var t = (Date.now() - t0) / 1000;
			ctx.clearRect(0, 0, w, h);
			var ang = -0.34;                      /* beam angle */
			var cx = w * 0.04, cy = h * 0.5;
			var len = w * 1.05, spread = h * 0.17;
			var g = ctx.createLinearGradient(cx, cy, cx + Math.cos(ang) * len, cy + Math.sin(ang) * len);
			g.addColorStop(0, 'rgba(255,90,70,0.55)');
			g.addColorStop(.5, 'rgba(255,54,54,0.22)');
			g.addColorStop(1, 'rgba(255,54,54,0)');
			ctx.save();
			ctx.translate(cx, cy); ctx.rotate(ang);
			ctx.fillStyle = g;
			ctx.beginPath();
			ctx.moveTo(0, -spread * .25); ctx.lineTo(len, -spread * 1.2); ctx.lineTo(len, spread * 1.2); ctx.lineTo(0, spread * .25); ctx.closePath();
			ctx.globalAlpha = .55 + Math.sin(t * .9) * .08;
			ctx.fill();
			ctx.globalAlpha = 1;
			for (var i = 0; i < dots.length; i++) {
				var d = dots[i];
				var x = d.u * len;
				var half = spread * (0.25 + d.u * 0.95);
				var y = d.v * half;
				var tw = .45 + .55 * Math.sin(t * d.sp + d.p);
				var fall = 1 - d.u * .85;
				ctx.fillStyle = 'rgba(255,' + Math.round(150 + 80 * tw) + ',' + Math.round(120 + 60 * tw) + ',' + (tw * fall * .9).toFixed(3) + ')';
				ctx.fillRect(x + Math.sin(t * .3 + d.p) * 2, y, d.s * 1.8, d.s);
			}
			/* hot streaks */
			for (var k = 0; k < 14; k++) {
				var yy = (k / 14 - .5) * spread * 1.5;
				var a = .08 + .10 * Math.sin(t * 1.3 + k);
				var sg = ctx.createLinearGradient(0, 0, len * .8, 0);
				sg.addColorStop(0, 'rgba(255,230,220,' + a + ')');
				sg.addColorStop(1, 'rgba(255,230,220,0)');
				ctx.fillStyle = sg;
				ctx.fillRect(0, yy * (0.4 + .6), len * .8, 1);
			}
			ctx.restore();
			/* faint stars */
			ctx.fillStyle = 'rgba(255,255,255,.5)';
			for (var s = 0; s < 18; s++) {
				var sx = (s * 97.3 % 1) * w + (s * 53 % w), sy = (s * 41.7 % h);
				ctx.globalAlpha = .15 + .35 * Math.abs(Math.sin(t * .6 + s));
				ctx.fillRect(sx % w, sy, 1.2, 1.2);
			}
			ctx.globalAlpha = 1;
			requestAnimationFrame(frame);
		}

		size();
		window.addEventListener('resize', size);
		if (reduce) { frame(); running = false; return; }
		var onScreen = true;
		function setRunning() {
			var next = onScreen && !doc.hidden;
			if (next && !running) { running = true; requestAnimationFrame(frame); } else { running = next; }
		}
		doc.addEventListener('visibilitychange', setRunning);
		if ('IntersectionObserver' in window) {
			new IntersectionObserver(function (en) { onScreen = en[0].isIntersecting; setRunning(); }).observe(cv);
		}
		frame();
	}

	/* ---- Tubes cursor (three.js build, served from the theme folder) ---- */
	function ember(n) {
		var out = [];
		for (var i = 0; i < n; i++) {
			var h = Math.round((Math.random() * 60 + 345) % 360);
			out.push('hsl(' + h + ',' + Math.round(80 + Math.random() * 20) + '%,' + Math.round(48 + Math.random() * 14) + '%)');
		}
		return out;
	}
	function hsl2hex(c) {
		var t = doc.createElement('canvas').getContext('2d'); t.fillStyle = c; return t.fillStyle;
	}
	function tubes(cv) {
		var url = cv.getAttribute('data-tubes');
		if (url) { try { url = new URL(url, doc.baseURI).href; } catch (e) {} }
		var ok = false;
		var fine = window.matchMedia && matchMedia('(hover: hover) and (pointer: fine) and (min-width: 701px)').matches;
		var saveData = navigator.connection && navigator.connection.saveData;
		try { ok = fine && !saveData && !!(window.WebGLRenderingContext && doc.createElement('canvas').getContext('webgl2')) && !!url && !reduce; } catch (e) { ok = false; }
		if (!ok) { if (cv.getContext) { hero(cv); } return; }
		import(url).then(function (mod) {
			var app = mod.default(cv, {
				tubes: {
					colors: ['#ff3636', '#ff8a3d', '#b3121f'],
					lights: { intensity: 200, colors: ['#ff3636', '#ff7a18', '#ff0055', '#ffb199'] }
				}
			});
			var host = doc.getElementById('em-hero') || cv.parentNode;
			host.addEventListener('click', function (e) {
				if (e.target.closest('a, button')) { return; }
				try {
					app.tubes.setColors(ember(3).map(hsl2hex));
					app.tubes.setLightsColors(ember(4).map(hsl2hex));
				} catch (err) {}
			});
			host.classList.add('has-tubes');
		}).catch(function () {
			var c2 = cv.cloneNode(false);
			cv.parentNode.replaceChild(c2, cv);
			if (c2.getContext) { hero(c2); }
		});
	}

	/* ---- dropdown navigation (after HextaUI Navigation menu, MIT, Preet Suthar) ---- */
	function navMenu() {
		var ul = doc.getElementById('em-nav');
		if (!ul) { return; }
		var items = Array.prototype.slice.call(ul.querySelectorAll(':scope > li.em-item'));
		var hl = doc.createElement('span'); hl.className = 'em-hl'; hl.setAttribute('aria-hidden', 'true');
		ul.insertBefore(hl, ul.firstChild);
		var open = null, closeT = null, openT = null;

		function place(li) {
			var t = li.querySelector('.em-trigger'), a = ul.getBoundingClientRect(), b = t.getBoundingClientRect();
			hl.style.width = b.width + 'px'; hl.style.height = b.height + 'px';
			hl.style.transform = 'translate(' + (b.left - a.left) + 'px,' + (b.top - a.top) + 'px)';
			hl.classList.add('on');
		}
		function fit(li) {
			var pop = li.querySelector('.em-pop'); if (!pop || window.innerWidth <= 700) { if (pop) { pop.style.left = ''; } return; }
			pop.style.left = '0px';
			var r = pop.getBoundingClientRect(), over = r.right - (window.innerWidth - 12);
			if (over > 0) { pop.style.left = (-over) + 'px'; }
		}
		function show(li) {
			clearTimeout(closeT);
			if (open === li) { return; }
			var dir = 0;
			if (open) { dir = items.indexOf(li) > items.indexOf(open) ? 1 : -1; hide(open, -dir); }
			var pop = li.querySelector('.em-pop');
			if (pop) { pop.style.setProperty('--sx', (dir * 36) + 'px'); }
			fit(li);
			// force the starting state to apply before opening
			void li.offsetWidth;
			li.classList.add('is-open');
			li.querySelector('.em-trigger').setAttribute('aria-expanded', 'true');
			if (!open) { hl.classList.add('instant'); place(li); void hl.offsetWidth; hl.classList.remove('instant'); } else { place(li); }
			open = li;
		}
		function hide(li, dir) {
			var pop = li.querySelector('.em-pop');
			if (pop) { pop.style.setProperty('--sx', ((dir || 0) * 36) + 'px'); }
			li.classList.remove('is-open');
			li.querySelector('.em-trigger').setAttribute('aria-expanded', 'false');
			if (open === li) { open = null; }
		}
		function closeAll() { if (open) { hide(open, 0); } hl.classList.remove('on'); }
		function later() { clearTimeout(closeT); closeT = setTimeout(closeAll, 160); }

		items.forEach(function (li) {
			var t = li.querySelector('.em-trigger'), pop = li.querySelector('.em-pop');
			if (!pop) {
				t.addEventListener('mouseenter', function () { place(li); hl.classList.add('on'); });
				t.addEventListener('focus', function () { place(li); hl.classList.add('on'); });
				return;
			}
			li.addEventListener('mouseenter', function (e) {
				clearTimeout(closeT); clearTimeout(openT);
				openT = setTimeout(function () { show(li); }, open ? 0 : 60);
			});
			li.addEventListener('mouseleave', function () { clearTimeout(openT); later(); });
			t.addEventListener('click', function (e) {
				e.preventDefault();
				if (open === li) { closeAll(); } else { show(li); }
			});
			t.addEventListener('keydown', function (e) {
				if (e.key === 'ArrowDown') { e.preventDefault(); show(li); var f = pop.querySelector('a'); if (f) { f.focus(); } }
			});
			buildLinkHighlight(pop);
		});
		ul.addEventListener('mouseleave', function () { if (!open) { hl.classList.remove('on'); } });
		ul.addEventListener('keydown', function (e) {
			var t = e.target;
			if (e.key === 'Escape') { if (open) { var tr = open.querySelector('.em-trigger'); closeAll(); tr.focus(); } return; }
			if ((e.key === 'ArrowRight' || e.key === 'ArrowLeft') && t.classList.contains('em-trigger')) {
				var i = items.indexOf(t.parentNode) + (e.key === 'ArrowRight' ? 1 : -1);
				if (items[i]) { e.preventDefault(); var n = items[i].querySelector('.em-trigger'); n.focus(); if (open && items[i].querySelector('.em-pop')) { show(items[i]); } }
			}
		});
		doc.addEventListener('click', function (e) { if (open && !open.contains(e.target)) { closeAll(); } });
		window.addEventListener('resize', function () { if (open) { fit(open); place(open); } });
	}

	function buildLinkHighlight(pop) {
		var list = pop.querySelector('.em-links'); if (!list) { return; }
		var h = doc.createElement('span'); h.className = 'em-lhl'; h.setAttribute('aria-hidden', 'true');
		list.insertBefore(h, list.firstChild);
		var links = Array.prototype.slice.call(list.querySelectorAll('a.em-link'));
		function move(a) {
			var l = list.getBoundingClientRect(), r = a.getBoundingClientRect();
			h.style.width = r.width + 'px'; h.style.height = r.height + 'px';
			h.style.transform = 'translate(' + (r.left - l.left) + 'px,' + (r.top - l.top) + 'px)';
			h.classList.add('on');
		}
		links.forEach(function (a) {
			a.addEventListener('mouseenter', function () { move(a); });
			a.addEventListener('focus', function () { move(a); });
		});
		list.addEventListener('mouseleave', function () { h.classList.remove('on'); });
		list.addEventListener('keydown', function (e) {
			if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') { return; }
			var i = links.indexOf(doc.activeElement); if (i < 0) { return; }
			var n = links[i + (e.key === 'ArrowDown' ? 1 : -1)];
			e.preventDefault();
			if (n) { n.focus(); } else if (e.key === 'ArrowUp') { var tr = pop.parentNode.querySelector('.em-trigger'); if (tr) { tr.focus(); } }
		});
	}
}());
