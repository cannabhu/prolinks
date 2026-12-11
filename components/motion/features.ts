import { domMax } from "motion/react";

// domMax is needed for layout animations (the work filter reflow, spec 13). The lightbox (spec 15) does not use shared layout.
export default domMax;
