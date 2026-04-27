import { useEffect, useRef } from "react";

export default function CyberCursor() {
  const outerRef = useRef(null);
  const innerRef = useRef(null);
  const mouse = useRef({ x: 0, y: 0 });
  const outer = useRef({ x: 0, y: 0 });
  const raf = useRef(null);

  useEffect(() => {
    const onMove = (e) => {
      mouse.current.x = e.clientX;
      mouse.current.y = e.clientY;
      if (innerRef.current) {
        innerRef.current.style.left = e.clientX + "px";
        innerRef.current.style.top = e.clientY + "px";
      }
    };

    const animate = () => {
      outer.current.x += (mouse.current.x - outer.current.x) * 0.14;
      outer.current.y += (mouse.current.y - outer.current.y) * 0.14;
      if (outerRef.current) {
        outerRef.current.style.left = outer.current.x + "px";
        outerRef.current.style.top = outer.current.y + "px";
      }
      raf.current = requestAnimationFrame(animate);
    };

    document.addEventListener("mousemove", onMove);
    raf.current = requestAnimationFrame(animate);

    return () => {
      document.removeEventListener("mousemove", onMove);
      cancelAnimationFrame(raf.current);
    };
  }, []);

  return (
    <>
      <div id="cursor-outer" ref={outerRef} />
      <div id="cursor-inner" ref={innerRef} />
    </>
  );
}
