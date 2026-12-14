// three r185's Inspector tab `Settings.js` has no declaration in @types/three. The hero bench imports it FIRST, for its
// side effect only, to break the Inspector's import cycle under Turbopack (`components/hero/hero-bench.tsx`, the
// Inspector's comment; D-101, 14 December 2026; Carl: "yes, proceed"). Nothing is read from it. Remove when @types/three
// ships a declaration for it, or when the bench no longer needs the side-effect import.
declare module "three/examples/jsm/inspector/tabs/Settings.js";
