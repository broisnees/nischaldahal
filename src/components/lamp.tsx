import { useState } from "react";
import { Bulb } from "./bulb";

/** The bulb hanging beside my character on the home page. Pressing it is the switch. */
export function Lamp() {
  const [on, setOn] = useState(true);
  return (
    <div className="lamp" data-on={on}>
      <span aria-hidden className="lamp-light" />
      <button
        type="button"
        aria-label="Light"
        aria-pressed={on}
        onClick={() => setOn(!on)}
        className="lamp-switch"
      >
        <span aria-hidden className="lamp-cord" />
        <Bulb className="lamp-bulb" />
      </button>
    </div>
  );
}
