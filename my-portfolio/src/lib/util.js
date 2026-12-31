import { clsx } from 'clsx';
import { twMerge } from "tailwind-merge"
import * as THREE from "three";

export const cn = (...inputs) => {
    return twMerge(clsx(inputs));
};

/** Linear interpolation that is frame-rate independent. */
export const damp = (current, target, lambda, delta) =>
    current + (target - current) * (1 - Math.exp(-lambda * delta));

/** Reads the CSS custom property triplet ("r, g, b") into a THREE.Color. */
export const cssRgbToColor = (token) => {
    const value = getComputedStyle(document.documentElement)
        .getPropertyValue(token)
        .trim();
    if (!value) return new THREE.Color("#6e5dc7");
    const channels = value.split(",").map((channel) => parseFloat(channel.trim()));
    const normalized = channels.map((channel) => (channel > 1 ? channel / 255 : channel));
    return new THREE.Color(normalized[0] ?? 0.43, normalized[1] ?? 0.36, normalized[2] ?? 0.78);
};
