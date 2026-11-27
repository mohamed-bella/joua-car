"use client";

import { useState } from "react";
import { Expand } from "lucide-react";
import Lightbox from "yet-another-react-lightbox";
import Zoom from "yet-another-react-lightbox/plugins/zoom";
import Thumbnails from "yet-another-react-lightbox/plugins/thumbnails";

type GalleryImage = { src: string; alt: string };

export function CarGallery({ images, title }: { images: GalleryImage[]; title: string }) {
  const [index, setIndex] = useState(-1);
  const slides = images.map((image) => ({ src: image.src, alt: image.alt }));

  return (
    <>
      <div className="rent-gallery" aria-label={"Photos de " + title}>
        {images.map((image, imageIndex) => (
          <button className="rent-gallery-trigger" type="button" key={image.src} onClick={() => setIndex(imageIndex)} aria-label={"Ouvrir la photo " + (imageIndex + 1) + " de " + title}>
            <img src={image.src} alt={image.alt} />
            {imageIndex === 0 && <span className="gallery-zoom-hint"><Expand size={15} /> Voir les photos</span>}
          </button>
        ))}
      </div>
      <Lightbox
        open={index >= 0}
        index={index}
        close={() => setIndex(-1)}
        slides={slides}
        plugins={[Zoom, Thumbnails]}
        zoom={{ maxZoomPixelRatio: 3, zoomInMultiplier: 2, doubleTapDelay: 300 }}
        thumbnails={{ position: "bottom", width: 110, height: 72, border: 0, borderRadius: 8, padding: 0, gap: 8 }}
      />
    </>
  );
}
