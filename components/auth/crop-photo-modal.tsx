"use client";

/* eslint-disable @next/next/no-img-element -- Local previews use blob/data URLs. */

import {
    useEffect,
    useRef,
    useState,
    type PointerEvent as ReactPointerEvent,
} from "react";
import {
    clampCropPan,
    cropImageToDataUrl,
    getCropMetrics,
    type CropPan,
} from "@/lib/profile-image";

type CropPhotoModalProps = {
    image: HTMLImageElement;
    previewUrl: string;
    onCancel: () => void;
    onSave: (croppedDataUrl: string) => void;
    onPreviewUploadError?: () => void;
};

type DragState = {
    pointerId: number;
    startX: number;
    startY: number;
    startPanX: number;
    startPanY: number;
};

export function CropPhotoModal({
    image,
    previewUrl,
    onCancel,
    onSave,
    onPreviewUploadError,
}: CropPhotoModalProps) {
    const [zoom, setZoom] = useState(1);
    const [pan, setPan] = useState<CropPan>({ x: 0, y: 0 });
    const [previewSize, setPreviewSize] = useState(256);
    const [saveError, setSaveError] = useState<string | null>(null);
    const [isDragging, setIsDragging] = useState(false);
    const previewRef = useRef<HTMLDivElement>(null);
    const dialogRef = useRef<HTMLDivElement>(null);
    const dragRef = useRef<DragState | null>(null);

    useEffect(() => {
        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";

        return () => {
            document.body.style.overflow = previousOverflow;
        };
    }, []);

    useEffect(() => {
        dialogRef.current?.focus();
    }, []);

    useEffect(() => {
        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") onCancel();
        };

        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [onCancel]);

    useEffect(() => {
        const element = previewRef.current;
        if (!element) return;

        const updateSize = () => {
            setPreviewSize(element.clientWidth || 256);
        };

        updateSize();
        const observer = new ResizeObserver(updateSize);
        observer.observe(element);

        return () => observer.disconnect();
    }, []);

    const handleZoomChange = (nextZoom: number) => {
        const metrics = getCropMetrics(
            image.naturalWidth,
            image.naturalHeight,
            previewSize,
            nextZoom
        );

        setZoom(nextZoom);
        setPan((current) => clampCropPan(current, metrics));
    };

    const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
        if (event.pointerType === "mouse" && event.button !== 0) return;

        event.currentTarget.setPointerCapture(event.pointerId);
        dragRef.current = {
            pointerId: event.pointerId,
            startX: event.clientX,
            startY: event.clientY,
            startPanX: pan.x,
            startPanY: pan.y,
        };
        setIsDragging(true);
    };

    const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
        const drag = dragRef.current;
        if (!drag || drag.pointerId !== event.pointerId) return;

        const metrics = getCropMetrics(
            image.naturalWidth,
            image.naturalHeight,
            previewSize,
            zoom
        );

        setPan(
            clampCropPan(
                {
                    x: drag.startPanX + event.clientX - drag.startX,
                    y: drag.startPanY + event.clientY - drag.startY,
                },
                metrics
            )
        );
    };

    const endDrag = (event: ReactPointerEvent<HTMLDivElement>) => {
        if (dragRef.current?.pointerId !== event.pointerId) return;

        dragRef.current = null;
        setIsDragging(false);

        if (event.currentTarget.hasPointerCapture(event.pointerId)) {
            event.currentTarget.releasePointerCapture(event.pointerId);
        }
    };

    const handleSave = () => {
        try {
            const croppedDataUrl = cropImageToDataUrl(
                image,
                previewSize,
                zoom,
                pan
            );
            onSave(croppedDataUrl);
        } catch {
            setSaveError(
                "We couldn't crop that image. Please try another PNG or JPG file."
            );
        }
    };

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
            onMouseDown={(event) => {
                if (event.target === event.currentTarget) onCancel();
            }}
        >
            <div
                ref={dialogRef}
                role="dialog"
                aria-modal="true"
                aria-labelledby="crop-photo-title"
                aria-describedby="crop-photo-description"
                tabIndex={-1}
                className="max-h-[calc(100dvh-2rem)] w-full max-w-[360px] overflow-y-auto rounded-[16px] border border-[#e8e8e8] bg-white p-5 shadow-[0_10px_30px_rgba(0,0,0,0.20)] outline-none sm:p-6"
            >
                <h2
                    id="crop-photo-title"
                    className="text-[18px] font-semibold leading-6 text-[#33333b]"
                >
                    Crop your photo
                </h2>

                <p
                    id="crop-photo-description"
                    className="mt-1.5 text-[13px] leading-5 text-[#77777d]"
                >
                    For best results, use a PNG or JPG image at least 300 × 300px.
                </p>

                <div className="mt-4 flex justify-center">
                    <div
                        ref={previewRef}
                        onPointerDown={handlePointerDown}
                        onPointerMove={handlePointerMove}
                        onPointerUp={endDrag}
                        onPointerCancel={endDrag}
                        className={`relative aspect-square w-full max-w-[256px] touch-none select-none overflow-hidden rounded-[12px] bg-[#f5f5f5] ${
                            isDragging ? "cursor-grabbing" : "cursor-grab"
                        }`}
                    >
                        <img
                            src={previewUrl}
                            alt="Selected profile photo preview"
                            draggable={false}
                            className="pointer-events-none absolute inset-0 h-full w-full max-w-none select-none object-cover"
                            style={{
                                transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
                            }}
                        />

                        <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-[1px] rounded-full border-2 border-white shadow-[0_0_0_9999px_rgba(0,0,0,0.45)]"
                        />
                    </div>
                </div>

                <div className="mt-4">
                    <label
                        htmlFor="crop-zoom"
                        className="block text-xs font-medium text-[#55555c]"
                    >
                        Zoom
                    </label>

                    <input
                        id="crop-zoom"
                        type="range"
                        min={1}
                        max={3}
                        step={0.01}
                        value={zoom}
                        onChange={(event) =>
                            handleZoomChange(Number(event.target.value))
                        }
                        className="mt-2 h-1.5 w-full cursor-pointer accent-[#333]"
                    />
                </div>

                {saveError ? (
                    <p
                        role="alert"
                        className="mt-2 text-xs leading-4 text-red-600"
                    >
                        {saveError}
                    </p>
                ) : null}

                <div className="mt-5 grid grid-cols-2 gap-2">
                    <button
                        type="button"
                        onClick={onCancel}
                        className="h-9 rounded-[8px] border border-[#dedede] bg-white text-[13px] font-medium text-[#33333b] transition hover:bg-[#f8f8f8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c9c9c9]"
                    >
                        Cancel
                    </button>

                    <button
                        type="button"
                        onClick={handleSave}
                        className="h-9 rounded-[8px] bg-[#333] text-[13px] font-medium text-white transition hover:bg-[#222] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#999] focus-visible:ring-offset-2"
                    >
                        Save Photo
                    </button>
                </div>

                {onPreviewUploadError ? (
                    <div className="mt-3 text-center">
                        <button
                            type="button"
                            onClick={onPreviewUploadError}
                            className="rounded-sm text-[11px] leading-4 text-[#77777d] underline underline-offset-2 transition hover:text-[#33333b] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c9c9c9]"
                        >
                            Preview upload error (demo)
                        </button>
                    </div>
                ) : null}
            </div>
        </div>
    );
}
