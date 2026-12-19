export const MAX_PROFILE_IMAGE_BYTES = 5 * 1024 * 1024;

const ACCEPTED_IMAGE_TYPES = new Set(["image/png", "image/jpeg", "image/jpg"]);

export type CropPan = {
    x: number;
    y: number;
};

export type CropMetrics = {
    baseScale: number;
    scale: number;
    renderedWidth: number;
    renderedHeight: number;
    maxPanX: number;
    maxPanY: number;
};

export function validateProfileImageFile(file: File): string | null {
    const type = file.type.toLowerCase();
    const hasAcceptedExtension = /\.(png|jpe?g)$/i.test(file.name);
    const hasAcceptedType =
        ACCEPTED_IMAGE_TYPES.has(type) || (type === "" && hasAcceptedExtension);

    if (!hasAcceptedType) {
        return "Unsupported file format. Please upload a PNG or JPG image.";
    }

    if (file.size > MAX_PROFILE_IMAGE_BYTES) {
        return "This file is too large. Please use a PNG or JPG under 5MB.";
    }

    return null;
}

export function loadProfileImage(url: string): Promise<HTMLImageElement> {
    return new Promise((resolve, reject) => {
        const image = new Image();
        image.decoding = "async";
        image.onload = () => resolve(image);
        image.onerror = () => reject(new Error("Unable to load image."));
        image.src = url;
    });
}

export function getCropMetrics(
    imageWidth: number,
    imageHeight: number,
    containerSize: number,
    zoom: number
): CropMetrics {
    const safeContainer = Math.max(containerSize, 1);
    const safeWidth = Math.max(imageWidth, 1);
    const safeHeight = Math.max(imageHeight, 1);
    const safeZoom = Math.max(zoom, 1);
    const baseScale = Math.max(safeContainer / safeWidth, safeContainer / safeHeight);
    const scale = baseScale * safeZoom;
    const renderedWidth = safeWidth * scale;
    const renderedHeight = safeHeight * scale;

    return {
        baseScale,
        scale,
        renderedWidth,
        renderedHeight,
        maxPanX: Math.max(0, (renderedWidth - safeContainer) / 2),
        maxPanY: Math.max(0, (renderedHeight - safeContainer) / 2),
    };
}

export function clampCropPan(pan: CropPan, metrics: CropMetrics): CropPan {
    return {
        x: Math.min(Math.max(pan.x, -metrics.maxPanX), metrics.maxPanX),
        y: Math.min(Math.max(pan.y, -metrics.maxPanY), metrics.maxPanY),
    };
}

export function cropImageToDataUrl(
    image: HTMLImageElement,
    containerSize: number,
    zoom: number,
    pan: CropPan,
    outputSize = 400
): string {
    const imageWidth = image.naturalWidth;
    const imageHeight = image.naturalHeight;

    if (!imageWidth || !imageHeight) {
        throw new Error("Image has no dimensions.");
    }

    const safeContainer = Math.max(containerSize, 1);
    const metrics = getCropMetrics(imageWidth, imageHeight, safeContainer, zoom);
    const safePan = clampCropPan(pan, metrics);
    const scale = metrics.scale;
    const renderedLeft = (safeContainer - metrics.renderedWidth) / 2 + safePan.x;
    const renderedTop = (safeContainer - metrics.renderedHeight) / 2 + safePan.y;
    const sourceSize = safeContainer / scale;
    const rawSourceX = -renderedLeft / scale;
    const rawSourceY = -renderedTop / scale;
    const sourceX = Math.min(
        Math.max(rawSourceX, 0),
        Math.max(imageWidth - sourceSize, 0)
    );
    const sourceY = Math.min(
        Math.max(rawSourceY, 0),
        Math.max(imageHeight - sourceSize, 0)
    );

    const canvas = document.createElement("canvas");
    canvas.width = outputSize;
    canvas.height = outputSize;

    const context = canvas.getContext("2d");

    if (!context) {
        throw new Error("Canvas is not available.");
    }

    context.fillStyle = "#f5f5f5";
    context.fillRect(0, 0, outputSize, outputSize);
    context.drawImage(
        image,
        sourceX,
        sourceY,
        sourceSize,
        sourceSize,
        0,
        0,
        outputSize,
        outputSize
    );

    return canvas.toDataURL("image/png");
}
