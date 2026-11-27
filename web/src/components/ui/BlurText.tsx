"use client";

import { Entrance } from "./entrance";

// React Bits word reveal with the pitch's shared Motion timing.
export default function BlurText({
  text,
  startIndex = 0,
  accent,
}: {
  text: string;
  startIndex?: number;
  accent?: string;
}) {
  return (
    <span className="pp-line">
      {text.split(" ").map((word, index) => (
        <Entrance
          as="span"
          word
          blur
          className="pp-word"
          key={index}
          delay={(startIndex + index) * 0.055}
          duration={1.15}
        >
          {word === accent ? <em>{word}</em> : word}{" "}
        </Entrance>
      ))}
    </span>
  );
}
