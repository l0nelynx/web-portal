import { useEffect, useRef } from "react";
import { useMediaQuery } from "../hooks/useMediaQuery";

export default function PortalGlobe({ className }: { className: string }) {
  const desktop = useMediaQuery("(min-width: 741px)");
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!desktop || !canvas) return;

    let active = true;
    let dispose: (() => void) | undefined;
    void import("./portal-globe/rotation.js").then(({ mountGlobe }) => {
      if (active) dispose = mountGlobe(canvas);
    }).catch((error: unknown) => {
      console.warn("Could not render the decorative globe", error);
    });

    return () => {
      active = false;
      dispose?.();
    };
  }, [desktop]);

  if (!desktop) return null;
  return (
    <div className={className} aria-hidden="true">
      <canvas ref={canvasRef} width={1000} height={1000} />
    </div>
  );
}
