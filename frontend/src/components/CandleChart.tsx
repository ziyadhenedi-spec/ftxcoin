// @ts-nocheck
/**
 * RECONSTRUCTED FILE - NOT THE ORIGINAL SOURCE.
 * Rebuilt from the minified production bundle published at ftxcoin.pages.dev (Cloudflare Pages,
 * entry-2640dac0aa4987594aba1476c1668c40.js, April 2026), module id 841 (src/components/CandleChart.tsx).
 * No source maps existed: names of local variables/functions were re-derived mechanically,
 * comments and type annotations are lost. Logic, JSX structure, styles and strings come from the bundle.
 */
import React from 'react';
import { Text, View } from 'react-native';

export default function CandleChart({ data: t, width: h = 350, height: i = 160 }) {
  if (!t || 0 === t.length) return null;
  const s = t.flatMap((t) => [t.high, t.low]),
    u = Math.min(...s),
    d = Math.max(...s) - u || 1,
    f = h - 45 - 10,
    c = i - 15,
    p = Math.max(4, Math.floor(f / t.length) - 3),
    M = Math.floor(f / t.length),
    handler1 = (t) => Math.max(0, Math.min(c, c - ((t - u) / d) * c)),
    y = Array.from({ length: 5 }, (t, e) => {
      const o = u + (d * e) / 4;
      return { price: o, y: handler1(o) };
    });
  return (
    <View style={{ width: h, height: i, backgroundColor: 'transparent' }}>
      {y.map((t, h) => (
        <React.Fragment key={`y-${h}`}>
          <Text
            style={{
              position: 'absolute',
              left: 2,
              top: t.y + 10 - 5,
              color: '#555',
              fontSize: 8,
              width: 41,
              textAlign: 'right',
            }}
          >
            {t.price.toFixed(2)}
          </Text>
          <View
            style={{
              position: 'absolute',
              left: 45,
              top: t.y + 10,
              width: f,
              height: 1,
              backgroundColor: '#1a2332',
            }}
          />
        </React.Fragment>
      ))}
      {t.map((t, l) => {
        const h = t.close >= t.open,
          i = h ? '#26a69a' : '#ef5350',
          s = h ? '#26a69a' : '#ef5350',
          u = 45 + l * M + Math.floor((M - p) / 2),
          d = handler1(t.high),
          f = handler1(t.low),
          c = handler1(Math.max(t.open, t.close)),
          y = handler1(Math.min(t.open, t.close)),
          b = Math.max(1, y - c),
          j = Math.max(1, f - d);
        return (
          <React.Fragment key={`candle-${l}`}>
            <View
              style={{
                position: 'absolute',
                left: u + Math.floor(p / 2) - 0.5,
                top: d + 10,
                width: 1,
                height: j,
                backgroundColor: s,
              }}
            />
            <View
              style={{
                position: 'absolute',
                left: u,
                top: c + 10,
                width: p,
                height: b,
                backgroundColor: i,
              }}
            />
          </React.Fragment>
        );
      })}
    </View>
  );
}
