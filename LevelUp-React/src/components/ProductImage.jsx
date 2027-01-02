// LU_PRODUCT_IMAGES_V1
import React, { useState } from 'react';
import '../styles/product-image.css';

// La entidad Producto conserva el String imagenUrl (255 caracteres por defecto).
// No se guardan archivos locales, base64, credenciales ni URLs inseguras.
export const MAX_PRODUCT_IMAGE_URL = 255;

export function getProductImageUrl(value) {
    if (typeof value !== 'string') return '';
    const url = value.trim();
    if (!/^https:\/\//i.test(url) || url.length > MAX_PRODUCT_IMAGE_URL || /\s/.test(url)) return '';

    try {
        const parsed = new URL(url);
        return parsed.protocol === 'https:' && parsed.hostname &&
            !parsed.username && !parsed.password ? url : '';
    } catch {
        return '';
    }
}

function ImageWithFallback({ src, alt, children }) {
    const [failed, setFailed] = useState(false);
    if (failed) return <>{children}</>;

    return (
        <img
            className="lu-product-image"
            src={src}
            alt={alt}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            onError={() => setFailed(true)}
        />
    );
}

export default function ProductImage({ src, alt = '', children }) {
    const url = getProductImageUrl(src);
    if (!url) return <>{children}</>;

    return (
        <ImageWithFallback key={url} src={url} alt={alt}>
            {children}
        </ImageWithFallback>
    );
}
