// One agent run, drawn as a track map. The orchestrator works like a project manager: it plans,
// hands tasks to its agents, reasons over what comes back and sums it up. The stops are plain HTML;
// this file measures them, lays the tracks between them and plays the run.
function createAgentRun(root, { animate }) {
  const SVG = "http://www.w3.org/2000/svg";
  const AGENTS = ["graph", "rag", "chart"];
  // Seconds. Each leg is [from, to, start, end]; each state is [stop, state, at].
  const LEGS = [
    ["ask", "lead", 0.4, 1.1],
    ["lead", "graph", 2.2, 3],
    ["lead", "rag", 2.4, 3.2],
    ["graph", "lead", 4.2, 5],
    ["rag", "lead", 5, 5.8],
    ["lead", "chart", 7.3, 8.1],
    ["chart", "lead", 9.5, 10.3],
    ["lead", "done", 11.7, 12.5],
  ];
  const STATES = [
    ["ask", "done", 0], ["lead", "working", 1.1], ["lead", "done", 2.2],
    ["graph", "working", 3], ["graph", "done", 4.2], ["rag", "working", 3.2], ["rag", "done", 5],
    ["lead", "working", 5.8], ["lead", "done", 7.3], ["chart", "working", 8.1], ["chart", "done", 9.5],
    ["lead", "working", 10.3], ["lead", "done", 11.7], ["done", "done", 12.5],
  ];
  // What the orchestrator is doing, each as [duty, at].
  const DUTIES = [["plan", 1.1], ["delegate", 2.2], ["reason", 5.8], ["delegate", 7.3], ["sum", 10.3], ["", 11.7]];
  const END = 13;
  const REST = 5;
  const ease = (value) => (value < 0.5 ? 2 * value * value : 1 - (-2 * value + 2) ** 2 / 2);

  const svg = document.createElementNS(SVG, "svg");
  svg.setAttribute("class", "run-tracks");
  svg.setAttribute("aria-hidden", "true");
  const stops = Object.fromEntries([...root.querySelectorAll("[data-stop]")].map((stop) => [stop.dataset.stop, stop]));
  const duties = [...root.querySelectorAll("[data-duty]")];
  const legs = LEGS.map(([from, to, start, end]) => {
    const agent = [from, to].find((name) => AGENTS.includes(name));
    const isTask = to === agent;
    const make = (name) => {
      const path = document.createElementNS(SVG, "path");
      path.setAttribute("class", `${name} lane-${agent ?? "trunk"}${isTask ? " is-task" : ""}`);
      return path;
    };
    return { from, to, start, end, agent, isTask, base: make("track"), line: make("track-lit"), signal: make("track-signal"), length: 0 };
  });
  ["base", "line", "signal"].forEach((layer) => legs.forEach((leg) => svg.append(leg[layer])));
  root.prepend(svg);

  // Each agent has two tracks, side by side: one out, one back.
  const trackDown = (leg, at) => {
    const [x1, y1] = at(leg.from);
    const [x2, y2] = at(leg.to);
    if (!leg.agent) return `M${x1} ${y1} V${y2}`;
    if (leg.isTask) return `M${x1} ${y1} C${x1} ${y1 + 26} ${x2 + 4} ${y1 + 14} ${x2 + 4} ${y1 + 44} V${y2}`;
    return `M${x1 - 3} ${y1} V${y2 + 44} C${x1 - 3} ${y2 + 14} ${x2} ${y2 + 26} ${x2} ${y2}`;
  };
  const trackAcross = (leg, at) => {
    const [hubX, hubY] = at("lead");
    const [x, y] = at(leg.from === "lead" ? leg.to : leg.from);
    const side = Math.sign(x - hubX);
    // Leave the hub in a straight line past its label, then switch lanes.
    const near = hubX + side * 70;
    const far = side > 0 ? Math.min(near + 150, x - 40) : Math.max(near - 150, x + 190);
    const lane = leg.agent ? AGENTS.indexOf(leg.agent) * 16 - 16 + (leg.isTask ? -4 : 4) : Math.sign(y - hubY) * 10;
    const hub = hubY + lane;
    const stop = y + (leg.agent ? (leg.isTask ? -4 : 4) : 0);
    const middle = (near + far) / 2;
    return leg.from === "lead"
      ? `M${hubX} ${hub} H${near} C${middle} ${hub} ${middle} ${stop} ${far} ${stop} H${x}`
      : `M${x} ${stop} H${far} C${middle} ${stop} ${middle} ${hub} ${near} ${hub} H${hubX}`;
  };

  const layTracks = () => {
    const box = root.getBoundingClientRect();
    if (!box.width) return;
    const track = getComputedStyle(root).getPropertyValue("--flow").trim() === "down" ? trackDown : trackAcross;
    const at = (name) => {
      const dot = stops[name].querySelector(".stop-dot").getBoundingClientRect();
      return [dot.left + dot.width / 2 - box.left, dot.top + dot.height / 2 - box.top];
    };
    svg.setAttribute("viewBox", `0 0 ${box.width} ${box.height}`);
    legs.forEach((leg) => {
      const shape = track(leg, at);
      [leg.base, leg.line, leg.signal].forEach((path) => path.setAttribute("d", shape));
      leg.length = leg.line.getTotalLength();
      leg.line.style.strokeDasharray = `${leg.length} ${leg.length}`;
    });
  };

  const show = (time) => {
    legs.forEach((leg) => {
      const progress = Math.min(1, Math.max(0, (time - leg.start) / (leg.end - leg.start)));
      leg.line.style.strokeDashoffset = leg.length * (1 - ease(progress));
      leg.line.style.visibility = progress > 0 ? "visible" : "hidden";
      const moving = progress > 0 && progress < 1;
      leg.signal.style.visibility = moving ? "visible" : "hidden";
      if (!moving) return;
      const tail = 34;
      leg.signal.style.strokeDasharray = `${tail} ${leg.length + tail}`;
      leg.signal.style.strokeDashoffset = tail - ease(progress) * (leg.length + tail);
    });
    const now = {};
    STATES.forEach(([stop, state, at]) => {
      if (time >= at) now[stop] = state;
    });
    Object.entries(stops).forEach(([name, stop]) => {
      const state = now[name] ?? "waiting";
      if (stop.dataset.state !== state) stop.dataset.state = state;
    });
    const duty = DUTIES.filter(([, at]) => time >= at).pop()?.[0];
    duties.forEach((item) => item.classList.toggle("is-now", item.dataset.duty === duty));
  };

  let time = animate ? 0 : END;
  let frame = 0;
  let previous = 0;
  const tick = (now) => {
    time += Math.min(Math.max(now - previous, 0) / 1000, 1 / 20);
    previous = now;
    if (time > END + REST) time = 0;
    show(Math.min(time, END));
    frame = window.requestAnimationFrame(tick);
  };

  const refresh = () => {
    layTracks();
    show(Math.min(time, END));
  };
  new ResizeObserver(refresh).observe(root);
  document.fonts?.ready.then(refresh);
  refresh();

  if (animate) {
    new IntersectionObserver(
      ([entry]) => {
        window.cancelAnimationFrame(frame);
        if (!entry.isIntersecting) return;
        previous = performance.now();
        frame = window.requestAnimationFrame(tick);
      },
      { threshold: 0.3 },
    ).observe(root);
  }
}
