// Ember block: the Turn Study's box geometry, filled with the app icon's palette.
(function () {
	var canvas = document.getElementById('hero-cube');
	var fallback = document.getElementById('hero-cube-fallback');
	var control = document.getElementById('hero-cube-toggle');
	var context = canvas.getContext('2d');
	if (!context) return;
	var SIZE = 480,
		REST = Math.PI / 4,
		REVOLUTION = 16000;
	var SP = 0.5625,
		CP = Math.sqrt(1 - SP * SP);
	var K = 8 / Math.SQRT1_2,
		H = 9 / (K * CP) / 2;
	var vertices = [];
	[-0.5, 0.5].forEach(function (x) {
		[-H, H].forEach(function (y) {
			[-0.5, 0.5].forEach(function (z) {
				vertices.push([x, y, z]);
			});
		});
	});
	function idx(x, y, z) {
		return (x > 0 ? 4 : 0) + (y > 0 ? 2 : 0) + (z > 0 ? 1 : 0);
	}
	var faces = [
		{ n: [0, 1, 0], v: [idx(-1, 1, -1), idx(1, 1, -1), idx(1, 1, 1), idx(-1, 1, 1)] },
		{ n: [0, -1, 0], v: [idx(-1, -1, -1), idx(1, -1, -1), idx(1, -1, 1), idx(-1, -1, 1)] },
		{ n: [1, 0, 0], v: [idx(1, -1, -1), idx(1, 1, -1), idx(1, 1, 1), idx(1, -1, 1)] },
		{ n: [-1, 0, 0], v: [idx(-1, -1, -1), idx(-1, 1, -1), idx(-1, 1, 1), idx(-1, -1, 1)] },
		{ n: [0, 0, 1], v: [idx(-1, -1, 1), idx(1, -1, 1), idx(1, 1, 1), idx(-1, 1, 1)] },
		{ n: [0, 0, -1], v: [idx(-1, -1, -1), idx(1, -1, -1), idx(1, 1, -1), idx(-1, 1, -1)] }
	];
	function project(p, yaw) {
		var c = Math.cos(yaw),
			s = Math.sin(yaw);
		var x = p[0] * c + p[2] * s,
			z = -p[0] * s + p[2] * c;
		return { x: x, y: p[1] * CP - z * SP, z: p[1] * SP + z * CP };
	}
	function mix(a, b, amount) {
		return (
			'rgb(' +
			a
				.map(function (v, i) {
					return Math.round(v + (b[i] - v) * amount);
				})
				.join(',') +
			')'
		);
	}
	function draw(yaw) {
		var dpr = Math.min(window.devicePixelRatio || 1, 2);
		var pixels = Math.round(SIZE * dpr);
		if (canvas.width !== pixels || canvas.height !== pixels) {
			canvas.width = pixels;
			canvas.height = pixels;
		}
		context.setTransform(dpr, 0, 0, dpr, 0, 0);
		context.clearRect(0, 0, SIZE, SIZE);
		var dark = getComputedStyle(document.documentElement).colorScheme === 'dark';
		context.save();
		context.filter = 'blur(12px)';
		context.fillStyle = dark ? 'rgba(0,0,0,0.55)' : 'rgba(122,74,26,0.2)';
		context.beginPath();
		context.ellipse(240, 428, 142, 22, 0, 0, Math.PI * 2);
		context.fill();
		context.restore();
		var projected = vertices.map(function (v) {
			return project(v, yaw);
		});
		var visible = faces
			.map(function (face) {
				return { face: face, normal: project(face.n, yaw) };
			})
			.filter(function (f) {
				return f.normal.z > 1e-6;
			});
		visible.sort(function (a, b) {
			return a.normal.z - b.normal.z;
		});
		var silhouette = new Path2D();
		visible.forEach(function (item) {
			var points = item.face.v.map(function (i) {
				return { x: (12 + projected[i].x * K) * 20, y: (12 - projected[i].y * K) * 20 };
			});
			var top = Math.min.apply(
				null,
				points.map(function (p) {
					return p.y;
				})
			);
			var bottom = Math.max.apply(
				null,
				points.map(function (p) {
					return p.y;
				})
			);
			var gradient;
			if (item.face.n[1] > 0) {
				gradient = context.createLinearGradient(80, top, 400, bottom);
				gradient.addColorStop(0, '#ffc896');
				gradient.addColorStop(1, '#ffaa5e');
			} else {
				var shade = Math.max(0, Math.min(1, (item.normal.x / Math.SQRT1_2 + 1) / 2));
				gradient = context.createLinearGradient(240, top, 240, bottom);
				gradient.addColorStop(0, mix([243, 130, 29], [176, 83, 10], shade));
				gradient.addColorStop(1, mix([223, 108, 12], [138, 64, 6], shade));
			}
			var facePath = new Path2D();
			points.forEach(function (p, i) {
				if (i) facePath.lineTo(p.x, p.y);
				else facePath.moveTo(p.x, p.y);
			});
			facePath.closePath();
			silhouette.addPath(facePath);
			context.fillStyle = gradient;
			context.fill(facePath);
		});
		// Only shared, visible edges catch the cream highlight; no wireframe outline.
		var edges = {};
		visible.forEach(function (item) {
			item.face.v.forEach(function (a, i) {
				var b = item.face.v[(i + 1) % 4],
					key = Math.min(a, b) + '-' + Math.max(a, b);
				if (edges[key]) edges[key].count++;
				else edges[key] = { a: a, b: b, count: 1 };
			});
		});
		// Keep the round highlight caps inside the projected block at every angle.
		context.save();
		context.clip(silhouette);
		context.strokeStyle = 'rgba(255,241,227,0.55)';
		context.lineWidth = 2;
		context.lineCap = 'round';
		Object.keys(edges).forEach(function (key) {
			var edge = edges[key];
			if (edge.count < 2) return;
			var a = projected[edge.a],
				b = projected[edge.b];
			context.beginPath();
			context.moveTo((12 + a.x * K) * 20, (12 - a.y * K) * 20);
			context.lineTo((12 + b.x * K) * 20, (12 - b.y * K) * 20);
			context.stroke();
		});
		context.restore();
	}
	var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
	var paused = false,
		visible = false,
		elapsed = 0,
		previous = null,
		frameId = null;
	function canRun() {
		return (
			visible && !document.hidden && !canvas.closest('[hidden]') && !reduce.matches && !paused
		);
	}
	function frame(now) {
		frameId = null;
		if (!canRun()) {
			previous = null;
			return;
		}
		if (previous !== null) elapsed += Math.min(now - previous, 64);
		previous = now;
		draw(REST + (elapsed / REVOLUTION) * Math.PI * 2);
		frameId = requestAnimationFrame(frame);
	}
	function sync() {
		if (frameId !== null) {
			cancelAnimationFrame(frameId);
			frameId = null;
		}
		previous = null;
		control.disabled = reduce.matches;
		var action = reduce.matches
			? 'Cube animation disabled by reduced motion preference'
			: paused
				? 'Play cube animation'
				: 'Pause cube animation';
		control.setAttribute('aria-label', action);
		control.title = action;
		draw(reduce.matches ? REST : REST + (elapsed / REVOLUTION) * Math.PI * 2);
		if (canRun()) frameId = requestAnimationFrame(frame);
	}
	control.addEventListener('click', function () {
		paused = !paused;
		sync();
	});
	if ('IntersectionObserver' in window) {
		new IntersectionObserver(function (entries) {
			visible = entries[0].isIntersecting;
			sync();
		}).observe(canvas);
	} else {
		visible = true;
	}
	document.addEventListener('visibilitychange', sync);
	window.addEventListener('hashchange', sync);
	window.addEventListener('resize', sync);
	reduce.addEventListener('change', sync);
	window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', sync);
	new MutationObserver(sync).observe(document.documentElement, {
		attributes: true,
		attributeFilter: ['data-theme']
	});
	draw(REST);
	canvas.hidden = false;
	fallback.hidden = true;
	sync();
})();
