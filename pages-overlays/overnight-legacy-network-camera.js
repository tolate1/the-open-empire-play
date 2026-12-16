const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const mids = (a, b) => ({ x: (a.x + b.x) * .5, y: (a.y + b.y) * .5 });
const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const centers = new WeakMap();
export function focusLegacyNetwork(body, id) { centers.get(body)?.(id); }
const cameraLayouts = new WeakMap();
export function measureLegacyNetwork(body) { cameraLayouts.get(body)?.(); }
export function bindLegacyNetwork(body, state) {
    const viewport = body.querySelector('.legacy-radial-viewport'), world = viewport?.querySelector('.legacy-network-world');
    const tools = body.querySelector('.legacy-zoom-tools');
    if (!viewport || !world || !tools)
        return () => { };
    const vw = viewport, plane = world;
    const boardW = Number(plane.dataset.worldWidth), boardH = Number(plane.dataset.worldHeight);
    const primaryW = Number(plane.dataset.primaryWidth ?? boardW), primaryH = Number(plane.dataset.primaryHeight ?? 0);
    const home = { x: Number(plane.dataset.homeX ?? boardW / 2), y: Number(plane.dataset.homeY ?? (primaryH ? primaryH / 2 : Math.min(boardH / 2, 300))) };
    const output = tools.querySelector('output');
    const plus = tools.querySelector('[data-legacy-zoom=in]');
    const minus = tools.querySelector('[data-legacy-zoom=out]');
    const fit = tools.querySelector('[data-legacy-zoom=fit]');
    const stop = new AbortController(), signal = stop.signal;
    let w = 0, h = 0, base = 0, minimum = .1, moved = false, blockClick = 0, paintFrame = 0;
    let viewLeft = 0, viewTop = 0;
    const chapterWidth = Number(plane.dataset.networkChapterWidth) || 0;
    const chapterIds = [...plane.querySelectorAll('[data-campaign-chapter]')].map(e => e.dataset.campaignChapter);
    const classicRegions = [...plane.querySelectorAll('.legacy-classic-region')].map(el => ({
        el, x: parseFloat(el.style.getPropertyValue('--classic-left')), y: parseFloat(el.style.getPropertyValue('--classic-top')),
    }));
    const touches = new Map();
    const classic = plane.dataset.networkFloor === '1';
    let campaignTop = 0;
    // The optical field is edge-to-edge. Controls float over it and never
    // contribute asymmetric padding to camera coordinates or zoom anchors.
    function frame(size, world, focus, k, overview, vertical = false) {
        const extent = world * k, mid = (size - extent) / 2;
        if (overview)
            return { start: mid, low: mid, high: mid };
        if (!vertical) {
            // At 100% a fitting map still has room to drag. At zoom the
            // entire tree is accessible without forcing a pinch first.
            const slack=Math.max(Math.min(64,size*.15),-mid+Math.min(20,size*.045));
            return {start:clamp(size*.5-focus*k,mid-slack,mid+slack),low:mid-slack,high:mid+slack};
        }
        const inset = vertical ? campaignTop : 0;
        if (extent <= size - inset)
            return { start: mid + inset / 2, low: mid + inset / 2, high: mid + inset / 2 };
        const room = Math.min(20, size * .045);
        const low = size - extent - room, high = room + inset;
        const desired = vertical && classic ? Math.min(size * .5 - focus * k, room) : (size + inset) * .5 - focus * k;
        return { start: clamp(desired, low, high), low, high };
    }
    const cameraFrame = (scale = state.scale) => {
        const k = base * scale;
        const overview = scale <= minimum + .0001;
        return { x: frame(w, boardW, home.x, k, overview), y: frame(h, boardH, home.y, k, overview, true) };
    };
    const origin = (scale = state.scale) => { const f = cameraFrame(scale); return { x: f.x.start, y: f.y.start }; };
    function paint() {
        const k = base * state.scale, f = cameraFrame(), o = { x: f.x.start, y: f.y.start };
        const x = clamp(state.x + o.x, f.x.low, f.x.high), y = clamp(state.y + o.y, f.y.low, f.y.high);
        state.x = x - o.x;
        state.y = y - o.y;
        const transform = 'translate3d(' + Number(x.toFixed(2)) + 'px,' + Number(y.toFixed(2)) + 'px,0) scale(' + k.toFixed(5) + ')';
        if (plane.style.transform !== transform)
            plane.style.transform = transform;
        if (chapterWidth && k > 0) {
            const first = Math.max(0, Math.floor((-x - 18) / (k * chapterWidth)));
            const last = Math.min(chapterIds.length - 1, Math.floor((w - x + 18) / (k * chapterWidth)));
            const visible = chapterIds.slice(first, last + 1).join(' ');
            if (plane.dataset.networkVisible !== visible)
                plane.dataset.networkVisible = visible;
        }
        for (const part of classicRegions) {
            const hidden = x + part.x * k > w + 36 || x + (part.x + 384) * k < -36 || y + part.y * k > h + 36 || y + (part.y + 365) * k < -36;
            const inert = hidden ? 'outside' : k < .42 ? 'overview' : 'near';
            if (part.el.dataset.legacyLod !== inert)
                part.el.dataset.legacyLod = inert;
        }
        const level = String(Number(state.scale.toFixed(3)));
        const offset = Math.round(state.x) + ',' + Math.round(state.y);
        if (vw.dataset.networkScale !== level)
            vw.dataset.networkScale = level;
        if (vw.dataset.networkPan !== offset)
            vw.dataset.networkPan = offset;
        const overview = state.scale <= minimum + .0001;
        if (fit && vw.hasAttribute('data-overview') !== overview) {
            vw.toggleAttribute('data-overview', overview);
            fit.title = overview ? 'Вернуться к началу' : 'Показать всё дерево';
            fit.setAttribute('aria-label', fit.title);
        }
        const percent = Math.round(state.scale * 100) + '%';
        if (output && output.value !== percent)
            output.value = percent;
        if (plus && plus.disabled !== (state.scale >= 4.5))
            plus.disabled = state.scale >= 4.5;
        if (minus && minus.disabled !== overview)
            minus.disabled = overview;
    }
    function requestPaint() { if (!paintFrame)
        paintFrame = requestAnimationFrame(() => { paintFrame = 0; paint(); }); }
    function flushPaint() { if (paintFrame) {
        cancelAnimationFrame(paintFrame);
        paintFrame = 0;
        paint();
    } }
    function measureOrigin() { const r = vw.getBoundingClientRect(); viewLeft = r.left; viewTop = r.top; }
    function layout() {
        const nextW = vw.clientWidth, nextH = vw.clientHeight;
        if ((w && nextW < 156 && innerWidth >= 300) || !nextW || !nextH || (w === nextW && h === nextH))
            return;
        const old = base, prior = old ? origin() : null;
        const wasOverview = old && state.scale <= minimum + .0001;
        const pristine = !state.x && !state.y && state.scale === 1;
        const anchor = prior && !pristine ? {
            x: (w * .5 - prior.x - state.x) / (old * state.scale),
            y: (h * .5 - prior.y - state.y) / (old * state.scale),
        } : null;
        w = nextW;
        h = nextH;
        campaignTop = !classic && matchMedia('(orientation:portrait),(min-height:541px)').matches ? 53 : 0;
        // Never shrink controls to microscopic size in a short webview.
        // Narrow landscapes scroll the rest of the tree, not the document.
        const reading = classic ? .63 : .48;
        base = Math.max(.15, Math.min(1.13, (w - 14) / primaryW, primaryH ? Math.max(reading, (h - campaignTop - 12) / primaryH) : Infinity));
        minimum = Math.min(.92, Math.max(.025, Math.min((w - 20) / boardW, (h - 20) / boardH) / base));
        state.scale = wasOverview ? minimum : clamp(state.scale, minimum, 4.5);
        if (wasOverview)
            state.x = state.y = 0;
        else if (anchor) {
            const to = origin();
            state.x = w * .5 - to.x - anchor.x * base * state.scale;
            state.y = h * .5 - to.y - anchor.y * base * state.scale;
        }
        measureOrigin();
        paint();
    }
    // WebKit can deliver the new window width before reevaluating landscape
    // media rules. A transitional 86 px map (portrait width minus the outgoing
    // dock) must not be used to calculate the next anchor. Re-read boundedly
    // after style resolution, never on a continuous animation loop.
    let resizeFrame = 0;
    function onViewportChange() {
        if (resizeFrame)
            cancelAnimationFrame(resizeFrame);
        resizeFrame = requestAnimationFrame(() => {
            resizeFrame = 0;
            layout();
            resizeFrame = requestAnimationFrame(() => { resizeFrame = 0; layout(); });
        });
    }
    const observer = new ResizeObserver(layout);
    window.visualViewport?.addEventListener('resize', onViewportChange, { signal, passive: true });
    window.addEventListener('resize', onViewportChange, { signal, passive: true });
    const orientation = matchMedia('(orientation:landscape)');
    orientation.addEventListener?.('change', onViewportChange, { signal });
    observer.observe(vw);
    cameraLayouts.set(body, layout);
    layout();
    const local = (x, y) => ({ x: x - viewLeft, y: y - viewTop });
    function zoom(next, anchor, destination = anchor, defer = false) {
        const before = state.scale, current = clamp(next, minimum, 4.5), ratio = current / before;
        const a = origin(before), b = origin(current);
        state.x = destination.x - b.x - (anchor.x - a.x - state.x) * ratio;
        state.y = destination.y - b.y - (anchor.y - a.y - state.y) * ratio;
        state.scale = current;
        if (defer)
            requestPaint();
        else
            paint();
    }
    const center = () => ({ x: w * .5, y: h * .5 });
    function pan(dx, dy, defer = false) { state.x += dx; state.y += dy; if (defer)
        requestPaint();
    else
        paint(); }
    function action(name) {
        if (name === 'in')
            zoom(state.scale * 1.27, center());
        else if (name === 'out')
            zoom(state.scale / 1.27, center());
        else if (name === 'fit') {
            // An overview and the readable start position share the same control.
            state.scale = state.scale <= minimum + .0001 ? 1 : minimum;
            state.x = 0;
            state.y = 0;
            paint();
        }
    }
    function centerNode(id) {
        const cell = plane.querySelector('[data-legacy-node="' + CSS.escape(id) + '"]');
        const point = (cell?.dataset.networkFocusPoint ?? cell?.dataset.networkPoint)?.split(',').map(Number);
        if (!cell || !point || point.length !== 2)
            return;
        if (!w || !h)
            layout();
        // Keyboard focus must not leave the browser's own overflow scroll offset
        // on a reused viewport. The camera transform is the one source of position.
        if (vw.scrollLeft)
            vw.scrollLeft = 0;
        if (vw.scrollTop)
            vw.scrollTop = 0;
        state.scale = Math.max(1, state.scale);
        const k = base * state.scale, o = origin();
        state.x = w * .5 - point[0] * k - o.x;
        state.y = h * .46 - point[1] * k - o.y;
        paint();
    }
    centers.set(body, centerNode);
    tools.addEventListener('click', e => {
        const ctrl = e.target instanceof Element ? e.target.closest('[data-legacy-zoom]') : null;
        if (ctrl && !ctrl.disabled)
            action(ctrl.dataset.legacyZoom ?? '');
    }, { signal });
    vw.addEventListener('wheel', e => {
        if (!e.cancelable)
            return;
        e.preventDefault();
        const factor = e.deltaMode === 1 ? 17 : e.deltaMode === 2 ? h : 1;
        if (e.ctrlKey || e.metaKey) {
            measureOrigin();
            const at = local(e.clientX, e.clientY);
            zoom(state.scale * Math.exp(-clamp(e.deltaY * factor, -230, 230) * .0034), at, at, true);
        }
        else if (e.shiftKey)
            pan(-e.deltaY * factor, 0, true);
        else
            pan(-e.deltaX * factor, -e.deltaY * factor, true);
    }, { signal, passive: false });
    vw.addEventListener('pointerdown', e => {
        if (e.pointerType === 'mouse' && e.button !== 0)
            return;
        if (!touches.size) {
            measureOrigin();
            moved = false;
            blockClick = 0;
        }
        const at = local(e.clientX, e.clientY);
        touches.set(e.pointerId, { at, start: at });
        if (touches.size >= 2) {
            moved = true;
            vw.dataset.dragging = 'true';
            touches.forEach((_, id) => { try {
                vw.setPointerCapture(id);
            }
            catch { /* stale pointer */ } });
        }
    }, { signal });
    vw.addEventListener('pointermove', e => {
        const p = touches.get(e.pointerId);
        if (!p)
            return;
        const next = local(e.clientX, e.clientY), previous = p.at;
        if (touches.size >= 2) {
            const other = [...touches].find(([id]) => id !== e.pointerId)?.[1]?.at;
            if (other)
                zoom(state.scale * Math.max(8, distance(next, other)) / Math.max(8, distance(previous, other)), mids(previous, other), mids(next, other), true);
        }
        else if (moved || distance(p.start, next) > 6) {
            if (!moved) {
                moved = true;
                vw.dataset.dragging = 'true';
                try {
                    vw.setPointerCapture(e.pointerId);
                }
                catch { /* stale pointer */ }
            }
            pan(next.x - previous.x, next.y - previous.y, true);
        }
        else
            return;
        p.at = next;
    }, { signal });
    const end = (e) => {
        if (!touches.delete(e.pointerId))
            return;
        if (moved)
            blockClick = performance.now() + 520;
        if (!touches.size) {
            flushPaint();
            delete vw.dataset.dragging;
        }
    };
    vw.addEventListener('pointerup', end, { signal });
    vw.addEventListener('pointercancel', end, { signal });
    vw.addEventListener('lostpointercapture', end, { signal });
    vw.addEventListener('click', e => {
        if (e.detail && blockClick > performance.now()) {
            e.preventDefault();
            e.stopImmediatePropagation();
            blockClick = 0;
            return;
        }
        if (state.scale <= minimum + .0001 && e.target instanceof Element) {
            const at = e.target.closest('[data-legacy-node]')?.dataset.legacyNode;
            if (at)
                centerNode(at);
        }
    }, { capture: true, signal });
    vw.addEventListener('keydown', e => {
        if (e.altKey || e.metaKey || e.ctrlKey)
            return;
        if (e.key === '+' || e.key === '=')
            action('in');
        else if (e.key === '-' || e.key === '−')
            action('out');
        else if (e.key === '0')
            action('fit');
        else if (e.key === 'Home') {
            state.scale = 1;
            state.y = 0;
            state.x = 0;
            paint();
        }
        else if (e.key === 'End') {
            state.scale = minimum;
            state.y = 0;
            state.x = 0;
            paint();
        }
        else if (e.key === 'ArrowLeft')
            pan(50, 0);
        else if (e.key === 'ArrowRight')
            pan(-50, 0);
        else if (e.key === 'ArrowUp')
            pan(0, 68);
        else if (e.key === 'ArrowDown')
            pan(0, -68);
        else if (e.key === 'PageUp')
            pan(0, h * .79);
        else if (e.key === 'PageDown')
            pan(0, -h * .79);
        else
            return;
        e.preventDefault();
    }, { signal });
    vw.addEventListener('focusin', e => {
        if (!(e.target instanceof HTMLElement) || !e.target.matches('[data-legacy-node]:focus-visible'))
            return;
        const rect = e.target.getBoundingClientRect(), clip = vw.getBoundingClientRect();
        if (rect.bottom > clip.bottom - 2 || rect.top < clip.top + 2 || rect.left < clip.left + 2 || rect.right > clip.right - 2) {
            const id = e.target.dataset.legacyNode;
            if (id)
                centerNode(id);
        }
    }, { signal });
    return () => { if (paintFrame)
        cancelAnimationFrame(paintFrame); if (resizeFrame)
        cancelAnimationFrame(resizeFrame); stop.abort(); observer.disconnect(); centers.delete(body); cameraLayouts.delete(body); };
}
