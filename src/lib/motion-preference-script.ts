/** Runs before paint. Visitor's choice wins; otherwise the system setting. */
export const motionScript = `(function(){var c;try{c=localStorage.getItem("ht-motion")}catch(e){}document.documentElement.dataset.motion=c||(matchMedia("(prefers-reduced-motion: reduce)").matches?"off":"on")})()`;
