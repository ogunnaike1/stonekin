/** The three easings of the design (document D, section 2), for the Web Animations API. */
export const SETTLE = "cubic-bezier(.16,.84,.28,1)";
export const SHEAR = "cubic-bezier(.72,0,.16,1)";
export const PRESS = "cubic-bezier(.3,0,.2,1)";

export const isCalm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
