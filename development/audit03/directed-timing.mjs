import assert from 'node:assert/strict';

export function replaceOnce(source, anchor, replacement) {
  assert.equal(source.split(anchor).length, 2, anchor);
  return source.replace(anchor, () => replacement);
}

export function addDirectedTiming(source) {
  source = replaceOnce(source, '    this.stop = d.next;',
    '    const audit03FromId = this.stops[this.stop].id;\n    this.stop = d.next;');
  return replaceOnce(source, '    const flightDuration = this.timing.travel(stop);',
    `    const audit03Timing = this.timing as ReachTiming & { travelDirected?: (from: string, to: string) => number };
    const flightDuration = audit03Timing.travelDirected?.(audit03FromId, stop.id) ?? this.timing.travel(stop);`);
}
